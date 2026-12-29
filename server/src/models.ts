import mongoose, { Schema, type InferSchemaType } from "mongoose";

export const ROLES = ["student", "teacher", "parent", "hod", "principal", "office"] as const;
export type RoleId = (typeof ROLES)[number];

const storedFileSubSchema = new Schema(
  {
    id: { type: String, required: true },
    gridFsId: { type: String, required: true },
    name: { type: String, required: true },
    size: { type: Number, required: true },
    type: { type: String, required: true, default: "application/octet-stream" },
    addedAt: { type: Number, required: true },
  },
  { _id: false },
);

/* ---------- Users & Auth ---------- */
const userSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ROLES, required: true },
    name: { type: String, required: true },
    initials: { type: String, required: true },
    email: { type: String, default: "" },
    studentId: { type: String, default: "" },
    department: { type: String, default: "Electronics and Computer Engineering" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, collection: "users" },
);

/* ---------- Students ---------- */
const studentSchema = new Schema(
  {
    studentId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true },
    branch: { type: String, required: true },
    programme: { type: String, default: "Electronics and Computer Engineering" },
    sem: { type: Number, required: true },
    academicYear: { type: String, default: "2026–27" },
    status: { type: String, default: "Enrolled" },
    attendancePct: { type: Number, default: 0 },
    classesPresent: { type: Number, default: 0 },
    classesAbsent: { type: Number, default: 0 },
    classesHeld: { type: Number, default: 0 },
    gpa: { type: Number, default: 0 },
    gpaDelta: { type: Number, default: 0 },
    feeStatus: { type: String, default: "Paid" },
    nextPaymentDue: { type: String, default: "01 Aug 2025" },
    gpaTrend: {
      type: [{ _id: false, m: String, v: Number }],
      default: [],
    },
  },
  { timestamps: true, collection: "students" },
);

/* ---------- Faculty ---------- */
const facultySchema = new Schema(
  {
    employeeId: { type: String, required: true, unique: true, trim: true },
    initials: { type: String, required: true },
    name: { type: String, required: true },
    subject: { type: String, required: true },
    department: { type: String, default: "Electronics and Computer Engineering" },
    classesCount: { type: Number, default: 0 },
    loadPct: { type: Number, default: 0 },
    activeToday: { type: Boolean, default: true },
  },
  { timestamps: true, collection: "faculty" },
);

/* ---------- Subjects / Classes ---------- */
const subjectSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    code: { type: String, required: true },
    title: { type: String, required: true },
    faculty: { type: String, required: true },
    venue: { type: String, required: true },
    dept: { type: String, required: true },
    sem: { type: Number, default: 4 },
    studentsCount: { type: Number, default: 0 },
    classesCount: { type: Number, default: 3 },
    scheduleMeta: { type: String, default: "" },
    progress: { type: Number, default: 0 },
    avgScore: { type: Number, default: 0 },
    gpa: { type: String, default: "3.7" },
    tone: {
      type: String,
      enum: ["peach", "mint", "sky", "green", "orange", "blue", "violet"],
      default: "peach",
    },
    attendancePresent: { type: Number, default: 0 },
    attendanceHeld: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "subjects" },
);

/* ---------- Schedule ---------- */
const scheduleSlotSchema = new Schema(
  {
    audience: { type: String, enum: ROLES, required: true },
    order: { type: Number, default: 0 },
    time: { type: String, required: true },
    meridian: { type: String, enum: ["AM", "PM"], required: true },
    title: { type: String, required: true },
    detail: { type: String, default: "" },
    status: { type: String, default: "" },
    color: { type: String, default: "bg-emerald-500" },
  },
  { timestamps: true, collection: "schedule_slots" },
);

/* ---------- Notices ---------- */
const noticeSchema = new Schema(
  {
    tag: { type: String, required: true, uppercase: true, trim: true },
    tagColor: { type: String, default: "text-emerald-600" },
    title: { type: String, required: true, trim: true },
    body: { type: String, default: "" },
    audience: { type: [String], default: [] }, // empty = all portals
    createdBy: { type: String, default: "Administration" },
    whenLabel: { type: String, default: "" },
  },
  { timestamps: true, collection: "notices" },
);

/* ---------- Attendance Records ---------- */
const attendanceRecordSchema = new Schema(
  {
    classId: { type: String, required: true },
    className: { type: String, required: true },
    sub: { type: String, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    presentCount: { type: Number, required: true },
    totalCount: { type: Number, required: true },
    pct: { type: Number, required: true },
    markedBy: { type: String, default: "" },
    entries: {
      type: [
        {
          _id: false,
          studentId: String,
          name: String,
          present: Boolean,
        },
      ],
      default: [],
    },
  },
  { timestamps: true, collection: "attendance_records" },
);

/* ---------- Fee Records ---------- */
const feeRecordSchema = new Schema(
  {
    studentId: { type: String, required: true },
    item: { type: String, required: true },
    amount: { type: Number, required: true },
    due: { type: String, default: "—" },
    status: { type: String, enum: ["Paid", "Pending", "Overdue"], default: "Pending" },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "fee_records" },
);

/* ---------- Fee Trend ---------- */
const feeTrendSchema = new Schema(
  {
    order: { type: Number, default: 0 },
    m: { type: String, required: true },
    v: { type: Number, required: true },
  },
  { collection: "fee_trends" },
);

/* ---------- Class Files (metadata + GridFS pointer) ---------- */
const classFileSchema = new Schema(
  {
    gridFsId: { type: String, required: true },
    classId: { type: String, required: true },
    name: { type: String, required: true },
    size: { type: Number, required: true },
    type: { type: String, default: "application/octet-stream" },
    by: { type: String, required: true },
    byRole: { type: String, enum: ROLES, default: "teacher" },
    uploadedByUserId: { type: String, default: "" },
    addedAt: { type: Number, required: true },
  },
  { timestamps: true, collection: "class_files" },
);

/* ---------- Assignments ---------- */
const assignmentSchema = new Schema(
  {
    classId: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    instructions: { type: String, default: "" },
    dueAt: { type: Number, required: true },
    createdAtMs: { type: Number, required: true },
    by: { type: String, required: true },
    attachments: { type: [storedFileSubSchema], default: [] },
  },
  { timestamps: true, collection: "assignments" },
);

/* ---------- Submissions ---------- */
const submissionSchema = new Schema(
  {
    assignmentId: { type: String, required: true },
    studentId: { type: String, default: "" },
    student: { type: String, required: true },
    files: { type: [storedFileSubSchema], default: [] },
    submittedAt: { type: Number, required: true },
  },
  { timestamps: true, collection: "submissions" },
);
submissionSchema.index({ assignmentId: 1, student: 1 }, { unique: true });

/* ---------- Service Requests ---------- */
const serviceRequestSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    who: { type: String, required: true, trim: true },
    studentId: { type: String, default: "" },
    submitted: { type: String, default: "Today" },
    priority: { type: String, enum: ["High", "Normal", "Low"], default: "Normal" },
    status: { type: String, enum: ["New", "In progress", "Completed"], default: "New" },
  },
  { timestamps: true, collection: "service_requests" },
);

/* ---------- Office Checklist ---------- */
const checklistItemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    detail: { type: String, default: "" },
    due: { type: String, default: "Due today" },
    done: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "checklist_items" },
);

/* ---------- HOD Reviews & Principal Approvals ---------- */
const reviewItemSchema = new Schema(
  {
    kind: { type: String, enum: ["hod_review", "principal_approval"], required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    count: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "review_items" },
);

/* ---------- Appointments ---------- */
const appointmentSchema = new Schema(
  {
    time: { type: String, required: true },
    name: { type: String, required: true },
    detail: { type: String, default: "" },
    tag: { type: String, default: "Student" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "appointments" },
);

/* ---------- Institution Programs ---------- */
const programSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    students: { type: Number, required: true },
    result: { type: Number, required: true },
    tone: { type: String, enum: ["green", "orange", "blue", "violet"], default: "green" },
  },
  { timestamps: true, collection: "programs" },
);

/* ---------- Parent Messages ---------- */
const parentMessageSchema = new Schema(
  {
    studentId: { type: String, default: "" },
    senderName: { type: String, required: true },
    topic: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["open", "replied"], default: "open" },
  },
  { timestamps: true, collection: "parent_messages" },
);

/* ---------- Portal Metrics (summary stats) ---------- */
const portalMetricSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    data: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, collection: "portal_metrics" },
);

export const User = mongoose.models.User || mongoose.model("User", userSchema);
export const Student = mongoose.models.Student || mongoose.model("Student", studentSchema);
export const Faculty = mongoose.models.Faculty || mongoose.model("Faculty", facultySchema);
export const Subject = mongoose.models.Subject || mongoose.model("Subject", subjectSchema);
export const ScheduleSlot = mongoose.models.ScheduleSlot || mongoose.model("ScheduleSlot", scheduleSlotSchema);
export const Notice = mongoose.models.Notice || mongoose.model("Notice", noticeSchema);
export const AttendanceRecord =
  mongoose.models.AttendanceRecord || mongoose.model("AttendanceRecord", attendanceRecordSchema);
export const FeeRecord = mongoose.models.FeeRecord || mongoose.model("FeeRecord", feeRecordSchema);
export const FeeTrend = mongoose.models.FeeTrend || mongoose.model("FeeTrend", feeTrendSchema);
export const ClassFile = mongoose.models.ClassFile || mongoose.model("ClassFile", classFileSchema);
export const Assignment = mongoose.models.Assignment || mongoose.model("Assignment", assignmentSchema);
export const Submission = mongoose.models.Submission || mongoose.model("Submission", submissionSchema);
export const ServiceRequest =
  mongoose.models.ServiceRequest || mongoose.model("ServiceRequest", serviceRequestSchema);
export const ChecklistItem =
  mongoose.models.ChecklistItem || mongoose.model("ChecklistItem", checklistItemSchema);
export const ReviewItem = mongoose.models.ReviewItem || mongoose.model("ReviewItem", reviewItemSchema);
export const Appointment = mongoose.models.Appointment || mongoose.model("Appointment", appointmentSchema);
export const Program = mongoose.models.Program || mongoose.model("Program", programSchema);
export const ParentMessage =
  mongoose.models.ParentMessage || mongoose.model("ParentMessage", parentMessageSchema);
export const PortalMetric = mongoose.models.PortalMetric || mongoose.model("PortalMetric", portalMetricSchema);

export type UserDoc = InferSchemaType<typeof userSchema>;
