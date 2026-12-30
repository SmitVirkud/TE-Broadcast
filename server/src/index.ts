import "dotenv/config";
import bcrypt from "bcryptjs";
import cors from "cors";
import crypto from "node:crypto";
import express, { type Request, type Response } from "express";
import mongoose from "mongoose";
import multer from "multer";
import { requireAuth, requireAuthWithQuery, requireRoles, signToken } from "./auth.js";
import { connectDb, deleteFromGridFS, getBucket, saveBufferToGridFS } from "./db.js";
import { seedDatabase } from "./seed.js";
import {
  Appointment,
  Assignment,
  AttendanceRecord,
  ChecklistItem,
  ClassFile,
  Faculty,
  FeeRecord,
  FeeTrend,
  Notice,
  ParentMessage,
  PortalMetric,
  Program,
  ReviewItem,
  ROLES,
  ScheduleSlot,
  ServiceRequest,
  Student,
  Subject,
  Submission,
  User,
  type RoleId,
} from "./models.js";
import {
  addSseClient,
  broadcastChange,
  getConnectedClientCount,
  startChangeStreamWatcher,
} from "./realtime.js";

const PORT = Number(process.env.PORT || 4000);
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/te_broadcast";
const ALLOWED_ORIGINS = (process.env.CORS_ORIGIN || "http://localhost:5173,https://smitvirkud.github.io")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES, files: 10 },
});

const fid = () => crypto.randomBytes(8).toString("hex");
const asId = (v: unknown) => String(v);
const isValidObjectId = (v: string) => mongoose.Types.ObjectId.isValid(v);

function serializeDoc<T extends Record<string, unknown>>(doc: T): Omit<T, "_id" | "__v"> & { id: string } {
  const { _id, __v: _ignored, ...rest } = doc;
  const existingId = typeof rest.id === "string" ? rest.id : undefined;
  return { ...(rest as Omit<T, "_id" | "__v">), id: existingId ?? String(_id) };
}

function serializeWithDbId<T extends Record<string, unknown>>(doc: T): Omit<T, "_id" | "__v"> & { id: string } {
  const { _id, __v: _ignored, ...rest } = doc;
  return { ...(rest as Omit<T, "_id" | "__v">), id: String(_id) };
}

function formatWhenLabel(createdAt: Date | string | undefined, fallback?: string): string {
  if (!createdAt) return fallback || "Today";
  const d = new Date(createdAt);
  const diffDays = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

const app = express();

app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true);
      if (ALLOWED_ORIGINS.includes("*") || ALLOWED_ORIGINS.includes(origin)) {
        return cb(null, true);
      }
      return cb(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "2mb" }));

/* ---------- Health ---------- */
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    dbState: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    sseClients: getConnectedClientCount(),
    timestamp: Date.now(),
  });
});

/* ---------- Auth ---------- */
app.post("/api/auth/login", async (req: Request, res: Response) => {
  try {
    const userId = String(req.body?.userId ?? "").trim();
    const password = String(req.body?.password ?? "");
    const role = String(req.body?.role ?? "") as RoleId;

    if (!userId || !password) {
      res.status(400).json({ error: "Enter both your ID and password." });
      return;
    }
    if (!ROLES.includes(role)) {
      res.status(400).json({ error: "Invalid portal role." });
      return;
    }

    const user = await User.findOne({ userId, active: true }).lean<{
      userId: string;
      passwordHash: string;
      role: RoleId;
      name: string;
      initials: string;
      studentId?: string;
      department?: string;
    }>();

    if (!user || user.role !== role) {
      res.status(401).json({ error: "Invalid ID, password, or portal role." });
      return;
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      res.status(401).json({ error: "Invalid ID, password, or portal role." });
      return;
    }

    const authUser = {
      userId: user.userId,
      role: user.role,
      name: user.name,
      initials: user.initials,
      studentId: user.studentId || "",
      department: user.department || "",
    };
    const token = signToken(authUser);
    res.json({ token, user: authUser });
  } catch (err) {
    console.error("[auth/login]", err);
    res.status(500).json({ error: "Login failed due to a server error." });
  }
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

/* ---------- Real-time SSE Stream ---------- */
app.get("/api/events", requireAuthWithQuery, (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  const remove = addSseClient(res, req.user!.role);
  req.on("close", remove);
});

/* ---------- Bootstrap all portal data ---------- */
app.get("/api/bootstrap", requireAuth, async (req, res) => {
  try {
    const [
      students,
      faculty,
      subjects,
      scheduleSlots,
      notices,
      attendance,
      fees,
      feeTrend,
      classFiles,
      assignments,
      submissions,
      requests,
      checklist,
      reviews,
      appointments,
      programs,
      messages,
      metricsDoc,
    ] = await Promise.all([
      Student.find().sort({ studentId: 1 }).lean(),
      Faculty.find().sort({ employeeId: 1 }).lean(),
      Subject.find().sort({ id: 1 }).lean(),
      ScheduleSlot.find().sort({ order: 1 }).lean(),
      Notice.find().sort({ createdAt: -1 }).lean(),
      AttendanceRecord.find().sort({ date: -1, createdAt: -1 }).lean(),
      FeeRecord.find().sort({ createdAt: -1 }).lean(),
      FeeTrend.find().sort({ order: 1 }).lean(),
      ClassFile.find().sort({ addedAt: -1 }).lean(),
      Assignment.find().sort({ createdAtMs: -1 }).lean(),
      Submission.find().sort({ submittedAt: -1 }).lean(),
      ServiceRequest.find().sort({ createdAt: -1 }).lean(),
      ChecklistItem.find().sort({ order: 1, createdAt: 1 }).lean(),
      ReviewItem.find().sort({ createdAt: 1 }).lean(),
      Appointment.find().sort({ order: 1 }).lean(),
      Program.find().sort({ code: 1 }).lean(),
      ParentMessage.find().sort({ createdAt: -1 }).lean(),
      PortalMetric.findOne({ key: "campus" }).lean<{ data?: Record<string, unknown> }>(),
    ]);

    res.json({
      user: req.user,
      students: students.map((d) => {
        const doc = d as unknown as Record<string, unknown>;
        return {
          ...serializeDoc(doc),
          id: String(doc.studentId ?? ""),
        };
      }),
      faculty: faculty.map((d) => serializeWithDbId(d as unknown as Record<string, unknown>)),
      subjects: subjects.map((d) => serializeDoc(d as unknown as Record<string, unknown>)),
      scheduleSlots: scheduleSlots.map((d) => serializeWithDbId(d as unknown as Record<string, unknown>)),
      notices: notices.map((d) => {
        const doc = d as unknown as Record<string, unknown> & { createdAt?: Date; whenLabel?: string };
        return {
          ...serializeWithDbId(doc),
          when: doc.whenLabel || formatWhenLabel(doc.createdAt),
        };
      }),
      attendance: attendance.map((d) => serializeWithDbId(d as unknown as Record<string, unknown>)),
      fees: fees.map((d) => serializeWithDbId(d as unknown as Record<string, unknown>)),
      feeTrend: feeTrend.map((d) => {
        const doc = d as unknown as Record<string, unknown>;
        return { m: String(doc.m ?? ""), v: Number(doc.v ?? 0) };
      }),
      classFiles: classFiles.map((d) => serializeWithDbId(d as unknown as Record<string, unknown>)),
      assignments: assignments.map((d) => {
        const doc = d as unknown as Record<string, unknown> & { createdAtMs?: number };
        return {
          ...serializeWithDbId(doc),
          createdAt: doc.createdAtMs ?? Date.now(),
        };
      }),
      submissions: submissions.map((d) => serializeWithDbId(d as unknown as Record<string, unknown>)),
      requests: requests.map((d) => serializeWithDbId(d as unknown as Record<string, unknown>)),
      checklist: checklist.map((d) => serializeWithDbId(d as unknown as Record<string, unknown>)),
      reviews: reviews.map((d) => serializeWithDbId(d as unknown as Record<string, unknown>)),
      appointments: appointments.map((d) => serializeWithDbId(d as unknown as Record<string, unknown>)),
      programs: programs.map((d) => serializeWithDbId(d as unknown as Record<string, unknown>)),
      messages: messages.map((d) => serializeWithDbId(d as unknown as Record<string, unknown>)),
      metrics: metricsDoc?.data ?? {},
    });
  } catch (err) {
    console.error("[bootstrap]", err);
    res.status(500).json({ error: "Failed to load portal data from MongoDB." });
  }
});

/* ---------- Notices ---------- */
app.get("/api/notices", requireAuth, async (_req, res) => {
  const rows = await Notice.find().sort({ createdAt: -1 }).lean();
  res.json(
    rows.map((d) => {
      const doc = d as unknown as Record<string, unknown> & { createdAt?: Date; whenLabel?: string };
      return { ...serializeWithDbId(doc), when: doc.whenLabel || formatWhenLabel(doc.createdAt) };
    }),
  );
});

const TAG_COLORS: Record<string, string> = {
  EXAM: "text-orange-500",
  CAMPUS: "text-emerald-600",
  FACULTY: "text-sky-600",
  BOARD: "text-violet-600",
  OFFICE: "text-emerald-600",
  URGENT: "text-rose-600",
};

app.post(
  "/api/notices",
  requireAuth,
  requireRoles("teacher", "hod", "principal", "office"),
  async (req, res) => {
    try {
      const tag = String(req.body?.tag || "CAMPUS").trim().toUpperCase();
      const title = String(req.body?.title || "").trim();
      const body = String(req.body?.body || "").trim();
      const audience = Array.isArray(req.body?.audience)
        ? req.body.audience.filter((r: unknown): r is string => typeof r === "string" && ROLES.includes(r as RoleId))
        : [];
      if (!title) {
        res.status(400).json({ error: "Notice title is required." });
        return;
      }
      const created = await Notice.create({
        tag,
        tagColor: TAG_COLORS[tag] || "text-emerald-600",
        title,
        body,
        audience,
        createdBy: req.user!.name,
        whenLabel: "Today",
      });
      broadcastChange(["notices"], "create");
      res.status(201).json({ ...serializeWithDbId(created.toObject()), when: "Today" });
    } catch (err) {
      console.error("[notices:post]", err);
      res.status(500).json({ error: "Failed to publish notice." });
    }
  },
);

app.delete(
  "/api/notices/:id",
  requireAuth,
  requireRoles("teacher", "hod", "principal", "office"),
  async (req, res) => {
    const id = asId(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid notice ID." });
      return;
    }
    const deleted = await Notice.findByIdAndDelete(id);
    if (!deleted) {
      res.status(404).json({ error: "Notice not found." });
      return;
    }
    broadcastChange(["notices"], "delete");
    res.json({ ok: true });
  },
);

/* ---------- Attendance ---------- */
app.post(
  "/api/attendance",
  requireAuth,
  requireRoles("teacher", "hod", "principal"),
  async (req, res) => {
    try {
      const classId = String(req.body?.classId || "").trim();
      const date = String(req.body?.date || new Date().toISOString().slice(0, 10)).trim();
      const entries = Array.isArray(req.body?.entries) ? req.body.entries : [];

      if (!classId || entries.length === 0) {
        res.status(400).json({ error: "Choose a class and include student attendance entries." });
        return;
      }

      const subject = await Subject.findOne({ id: classId }).lean<{
        id: string;
        title: string;
        sem: number;
      }>();
      if (!subject) {
        res.status(404).json({ error: "Subject not found." });
        return;
      }

      const cleanEntries = entries.map((e: { studentId?: unknown; name?: unknown; present?: unknown }) => ({
        studentId: String(e.studentId || ""),
        name: String(e.name || ""),
        present: Boolean(e.present),
      }));

      const presentCount = cleanEntries.filter((e: { present: boolean }) => e.present).length;
      const totalCount = cleanEntries.length;
      const pct = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

      const record = await AttendanceRecord.create({
        classId,
        className: subject.title,
        sub: `${subject.id} · Sem ${subject.sem}`,
        date,
        presentCount,
        totalCount,
        pct,
        markedBy: req.user!.name,
        entries: cleanEntries,
      });

      // Increment aggregate attendance on Subject & each Student in MongoDB
      await Subject.updateOne(
        { id: classId },
        { $inc: { attendancePresent: presentCount, attendanceHeld: totalCount } },
      );

      for (const entry of cleanEntries) {
        if (!entry.studentId) continue;
        const st = await Student.findOne({ studentId: entry.studentId });
        if (st) {
          st.classesHeld = (st.classesHeld || 0) + 1;
          if (entry.present) st.classesPresent = (st.classesPresent || 0) + 1;
          else st.classesAbsent = (st.classesAbsent || 0) + 1;
          st.attendancePct =
            st.classesHeld > 0 ? Math.round((st.classesPresent / st.classesHeld) * 100) : 0;
          await st.save();
        }
      }

      broadcastChange(["attendance_records", "subjects", "students"], "create");
      res.status(201).json(serializeWithDbId(record.toObject()));
    } catch (err) {
      console.error("[attendance:post]", err);
      res.status(500).json({ error: "Failed to save attendance record." });
    }
  },
);

/* ---------- Fees ---------- */
app.patch(
  "/api/fees/:id",
  requireAuth,
  requireRoles("office", "principal"),
  async (req, res) => {
    const id = asId(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid fee record ID." });
      return;
    }
    const status = String(req.body?.status || "");
    if (!["Paid", "Pending", "Overdue"].includes(status)) {
      res.status(400).json({ error: "Invalid fee status." });
      return;
    }
    const updated = await FeeRecord.findByIdAndUpdate(
      id,
      { status, paidAt: status === "Paid" ? new Date() : null },
      { new: true },
    ).lean<{ studentId: string }>();
    if (!updated) {
      res.status(404).json({ error: "Fee record not found." });
      return;
    }
    const pendingCount = await FeeRecord.countDocuments({
      studentId: updated.studentId,
      status: { $ne: "Paid" },
    });
    await Student.updateOne(
      { studentId: updated.studentId },
      { feeStatus: pendingCount > 0 ? "Pending" : "Paid" },
    );
    broadcastChange(["fee_records", "students"], "update");
    res.json(serializeWithDbId(updated as unknown as Record<string, unknown>));
  },
);

/* ---------- Files (GridFS download + class files CRUD) ---------- */
app.get("/api/files/:gridFsId/download", requireAuthWithQuery, async (req, res) => {
  try {
    const gridFsId = asId(req.params.gridFsId);
    if (!isValidObjectId(gridFsId)) {
      res.status(400).json({ error: "Invalid file ID." });
      return;
    }
    const objectId = new mongoose.Types.ObjectId(gridFsId);
    const bucket = getBucket();
    const files = await bucket.find({ _id: objectId }).toArray();
    if (files.length === 0) {
      res.status(404).json({ error: "File not found." });
      return;
    }
    const file = files[0];
    res.setHeader("Content-Type", file.contentType || "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(file.filename || "download")}"`,
    );
    bucket.openDownloadStream(objectId).pipe(res);
  } catch (err) {
    console.error("[files:download]", err);
    res.status(500).json({ error: "Failed to download file." });
  }
});

app.post(
  "/api/files",
  requireAuth,
  requireRoles("student", "teacher", "hod", "principal"),
  upload.array("files", 10),
  async (req, res) => {
    try {
      const classId = String(req.body?.classId || "").trim();
      const files = (req.files as Express.Multer.File[]) || [];
      if (!classId || files.length === 0) {
        res.status(400).json({ error: "Select a class and at least one file." });
        return;
      }
      const created = [];
      for (const f of files) {
        const stored = await saveBufferToGridFS(f.buffer, f.originalname, f.mimetype);
        const doc = await ClassFile.create({
          gridFsId: stored.gridFsId,
          classId,
          name: stored.name,
          size: stored.size,
          type: stored.type,
          by: req.user!.name,
          byRole: req.user!.role,
          uploadedByUserId: req.user!.userId,
          addedAt: stored.addedAt,
        });
        created.push(serializeWithDbId(doc.toObject()));
      }
      broadcastChange(["class_files"], "create");
      res.status(201).json(created);
    } catch (err) {
      console.error("[files:post]", err);
      res.status(500).json({ error: "Failed to upload class files." });
    }
  },
);

app.delete(
  "/api/files/:id",
  requireAuth,
  requireRoles("student", "teacher", "hod", "principal"),
  async (req, res) => {
    const id = asId(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid file record ID." });
      return;
    }
    const existing = await ClassFile.findById(id).lean<{ gridFsId: string; uploadedByUserId?: string }>();
    if (!existing) {
      res.status(404).json({ error: "File not found." });
      return;
    }
    if (req.user!.role === "student" && existing.uploadedByUserId !== req.user!.userId) {
      res.status(403).json({ error: "You can only delete files that you uploaded." });
      return;
    }
    await ClassFile.findByIdAndDelete(id);
    await deleteFromGridFS(existing.gridFsId);
    broadcastChange(["class_files"], "delete");
    res.json({ ok: true });
  },
);

/* ---------- Assignments & Submissions ---------- */
app.post(
  "/api/assignments",
  requireAuth,
  requireRoles("teacher", "hod", "principal"),
  upload.array("attachments", 10),
  async (req, res) => {
    try {
      const classId = String(req.body?.classId || "").trim();
      const title = String(req.body?.title || "").trim();
      const instructions = String(req.body?.instructions || "").trim();
      const dueAt = Number(req.body?.dueAt);
      if (!classId || !title || Number.isNaN(dueAt)) {
        res.status(400).json({ error: "Class, title, and valid due date are required." });
        return;
      }
      const files = (req.files as Express.Multer.File[]) || [];
      const attachments = [];
      for (const f of files) {
        const stored = await saveBufferToGridFS(f.buffer, f.originalname, f.mimetype);
        attachments.push({ id: fid(), ...stored });
      }
      const created = await Assignment.create({
        classId,
        title,
        instructions,
        dueAt,
        createdAtMs: Date.now(),
        by: req.user!.name,
        attachments,
      });
      broadcastChange(["assignments"], "create");
      const obj = created.toObject();
      res.status(201).json({ ...serializeWithDbId(obj), createdAt: obj.createdAtMs });
    } catch (err) {
      console.error("[assignments:post]", err);
      res.status(500).json({ error: "Failed to create assignment." });
    }
  },
);

app.delete(
  "/api/assignments/:id",
  requireAuth,
  requireRoles("teacher", "hod", "principal"),
  async (req, res) => {
    const id = asId(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid assignment ID." });
      return;
    }
    const deleted = await Assignment.findByIdAndDelete(id).lean<{
      attachments?: { gridFsId: string }[];
    }>();
    if (!deleted) {
      res.status(404).json({ error: "Assignment not found." });
      return;
    }
    for (const att of deleted.attachments || []) {
      await deleteFromGridFS(att.gridFsId);
    }
    const subs = await Submission.find({ assignmentId: id }).lean<{
      files?: { gridFsId: string }[];
    }[]>();
    for (const s of subs) {
      for (const f of s.files || []) {
        await deleteFromGridFS(f.gridFsId);
      }
    }
    await Submission.deleteMany({ assignmentId: id });
    broadcastChange(["assignments", "submissions"], "delete");
    res.json({ ok: true });
  },
);

app.post(
  "/api/assignments/:id/submissions",
  requireAuth,
  upload.array("files", 10),
  async (req, res) => {
    try {
      const assignmentId = asId(req.params.id);
      if (!isValidObjectId(assignmentId)) {
        res.status(400).json({ error: "Invalid assignment ID." });
        return;
      }
      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length === 0) {
        res.status(400).json({ error: "Attach at least one file to hand in." });
        return;
      }

      const studentName = String(req.body?.student || req.user!.name).trim();
      const studentId = req.user!.studentId || req.user!.userId;

      const existing = await Submission.findOne({ assignmentId, student: studentName }).lean<{
        files?: { gridFsId: string }[];
      }>();
      if (existing) {
        for (const f of existing.files || []) {
          await deleteFromGridFS(f.gridFsId);
        }
      }

      const storedFiles = [];
      for (const f of files) {
        const stored = await saveBufferToGridFS(f.buffer, f.originalname, f.mimetype);
        storedFiles.push({ id: fid(), ...stored });
      }

      const sub = await Submission.findOneAndUpdate(
        { assignmentId, student: studentName },
        {
          assignmentId,
          studentId,
          student: studentName,
          files: storedFiles,
          submittedAt: Date.now(),
        },
        { upsert: true, new: true },
      ).lean();

      broadcastChange(["submissions"], "update");
      res.status(201).json(serializeWithDbId(sub as unknown as Record<string, unknown>));
    } catch (err) {
      console.error("[submissions:post]", err);
      res.status(500).json({ error: "Failed to hand in assignment." });
    }
  },
);

app.delete("/api/assignments/:id/submissions", requireAuth, async (req, res) => {
  const assignmentId = asId(req.params.id);
  const studentName = String(req.query.student || req.user!.name).trim();
  const existing = await Submission.findOneAndDelete({ assignmentId, student: studentName }).lean<{
    files?: { gridFsId: string }[];
  }>();
  if (existing) {
    for (const f of existing.files || []) {
      await deleteFromGridFS(f.gridFsId);
    }
  }
  broadcastChange(["submissions"], "delete");
  res.json({ ok: true });
});

/* ---------- Service Requests ---------- */
app.post("/api/requests", requireAuth, async (req, res) => {
  try {
    const title = String(req.body?.title || "").trim();
    const who = String(req.body?.who || `${req.user!.name} · ${req.user!.userId}`).trim();
    const priority = ["High", "Normal", "Low"].includes(req.body?.priority)
      ? req.body.priority
      : "Normal";
    if (!title) {
      res.status(400).json({ error: "Request title is required." });
      return;
    }
    const created = await ServiceRequest.create({
      title,
      who,
      studentId: req.user!.studentId || "",
      submitted: "Today",
      priority,
      status: "New",
    });
    broadcastChange(["service_requests"], "create");
    res.status(201).json(serializeWithDbId(created.toObject()));
  } catch (err) {
    console.error("[requests:post]", err);
    res.status(500).json({ error: "Failed to create service request." });
  }
});

app.patch(
  "/api/requests/:id",
  requireAuth,
  requireRoles("office", "hod", "principal"),
  async (req, res) => {
    const id = asId(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid request ID." });
      return;
    }
    const status = String(req.body?.status || "");
    if (!["New", "In progress", "Completed"].includes(status)) {
      res.status(400).json({ error: "Invalid status." });
      return;
    }
    const updated = await ServiceRequest.findByIdAndUpdate(id, { status }, { new: true }).lean();
    if (!updated) {
      res.status(404).json({ error: "Request not found." });
      return;
    }
    broadcastChange(["service_requests"], "update");
    res.json(serializeWithDbId(updated as unknown as Record<string, unknown>));
  },
);

app.delete(
  "/api/requests/:id",
  requireAuth,
  requireRoles("office", "principal"),
  async (req, res) => {
    const id = asId(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid request ID." });
      return;
    }
    await ServiceRequest.findByIdAndDelete(id);
    broadcastChange(["service_requests"], "delete");
    res.json({ ok: true });
  },
);

/* ---------- Office Checklist ---------- */
app.post(
  "/api/checklist",
  requireAuth,
  requireRoles("office", "principal"),
  async (req, res) => {
    const title = String(req.body?.title || "").trim();
    const detail = String(req.body?.detail || "").trim();
    const due = String(req.body?.due || "Due today").trim();
    if (!title) {
      res.status(400).json({ error: "Checklist title is required." });
      return;
    }
    const count = await ChecklistItem.countDocuments();
    const created = await ChecklistItem.create({ title, detail, due, done: false, order: count + 1 });
    broadcastChange(["checklist_items"], "create");
    res.status(201).json(serializeWithDbId(created.toObject()));
  },
);

app.patch(
  "/api/checklist/:id",
  requireAuth,
  requireRoles("office", "principal"),
  async (req, res) => {
    const id = asId(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid checklist ID." });
      return;
    }
    const existing = await ChecklistItem.findById(id);
    if (!existing) {
      res.status(404).json({ error: "Checklist item not found." });
      return;
    }
    if (typeof req.body?.done === "boolean") {
      existing.done = req.body.done;
    }
    await existing.save();
    broadcastChange(["checklist_items"], "update");
    res.json(serializeWithDbId(existing.toObject()));
  },
);

/* ---------- Reviews & Approvals ---------- */
app.patch(
  "/api/reviews/:id",
  requireAuth,
  requireRoles("hod", "principal"),
  async (req, res) => {
    const id = asId(req.params.id);
    if (!isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid review ID." });
      return;
    }
    const status = String(req.body?.status || "");
    if (!["pending", "approved", "rejected"].includes(status)) {
      res.status(400).json({ error: "Invalid review status." });
      return;
    }
    const updated = await ReviewItem.findByIdAndUpdate(id, { status }, { new: true }).lean();
    if (!updated) {
      res.status(404).json({ error: "Review item not found." });
      return;
    }
    broadcastChange(["review_items"], "update");
    res.json(serializeWithDbId(updated as unknown as Record<string, unknown>));
  },
);

/* ---------- Parent Messages ---------- */
app.post("/api/messages", requireAuth, async (req, res) => {
  const topic = String(req.body?.topic || "General").trim();
  const message = String(req.body?.message || "").trim();
  if (!message) {
    res.status(400).json({ error: "Message text is required." });
    return;
  }
  const created = await ParentMessage.create({
    studentId: req.user!.studentId || "",
    senderName: req.user!.name,
    topic,
    message,
    status: "open",
  });
  broadcastChange(["parent_messages"], "create");
  res.status(201).json(serializeWithDbId(created.toObject()));
});

/* ---------- Appointments ---------- */
app.post(
  "/api/appointments",
  requireAuth,
  requireRoles("office", "principal"),
  async (req, res) => {
    const time = String(req.body?.time || "").trim();
    const name = String(req.body?.name || "").trim();
    const detail = String(req.body?.detail || "").trim();
    const tag = String(req.body?.tag || "Student").trim();
    if (!time || !name) {
      res.status(400).json({ error: "Time and visitor name are required." });
      return;
    }
    const count = await Appointment.countDocuments();
    const created = await Appointment.create({ time, name, detail, tag, order: count + 1 });
    broadcastChange(["appointments"], "create");
    res.status(201).json(serializeWithDbId(created.toObject()));
  },
);

/* ---------- Start ---------- */
async function start() {
  try {
    await connectDb(MONGODB_URI);
    console.log("[server] Connected to MongoDB.");
    if (process.env.AUTO_SEED !== "false") {
      await seedDatabase();
    }
    if (process.env.ENABLE_CHANGE_STREAMS !== "false") {
      startChangeStreamWatcher();
    }
    app.listen(PORT, () => {
      console.log(`[server] TE-Broadcast API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("[server] Failed to start:", err);
    process.exit(1);
  }
}

start();
