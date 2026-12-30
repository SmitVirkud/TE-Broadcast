import "dotenv/config";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";
import mongoose from "mongoose";
import { connectDb, saveBufferToGridFS } from "./db.js";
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
  PortalMetric,
  Program,
  ReviewItem,
  ScheduleSlot,
  ServiceRequest,
  Student,
  Subject,
  Submission,
  User,
} from "./models.js";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/te_broadcast";
const RESET = process.argv.includes("--reset");

const fid = () => crypto.randomBytes(8).toString("hex");

async function uploadTextFile(name: string, body: string, addedAt: number) {
  const stored = await saveBufferToGridFS(Buffer.from(body, "utf-8"), name, "text/plain");
  return { id: fid(), ...stored, addedAt };
}

export async function seedDatabase(options: { reset?: boolean } = {}) {
  const reset = Boolean(options.reset);

  if (reset) {
    console.log("[seed] --reset flag detected, clearing existing collections...");
    const db = mongoose.connection.db!;
    const collections = await db.listCollections().toArray();
    for (const c of collections) {
      await db.collection(c.name).deleteMany({});
    }
  }

  /* 1. Users (bcrypt-hashed passwords) */
  if ((await User.countDocuments()) === 0) {
    const hash = (pw: string) => bcrypt.hash(pw, 10);
    await User.insertMany([
      {
        userId: "VP-240184",
        passwordHash: await hash("student123"),
        role: "student",
        name: "Jay Student",
        initials: "JS",
        email: "jay.student@vp.edu.in",
        studentId: "VP-240184",
        department: "Electronics and Computer Engineering",
      },
      {
        userId: "VP-230097",
        passwordHash: await hash("student123"),
        role: "student",
        name: "Riya Kulkarni",
        initials: "RK",
        email: "riya.kulkarni@vp.edu.in",
        studentId: "VP-230097",
        department: "Computer Engineering",
      },
      {
        userId: "VP-240231",
        passwordHash: await hash("student123"),
        role: "student",
        name: "Arjun Patil",
        initials: "AP",
        email: "arjun.patil@vp.edu.in",
        studentId: "VP-240231",
        department: "Information Technology",
      },
      {
        userId: "VP-220068",
        passwordHash: await hash("student123"),
        role: "student",
        name: "Sara Shaikh",
        initials: "SS",
        email: "sara.shaikh@vp.edu.in",
        studentId: "VP-220068",
        department: "Electronics Engineering",
      },
      {
        userId: "VP-240112",
        passwordHash: await hash("student123"),
        role: "student",
        name: "Meera Joshi",
        initials: "MJ",
        email: "meera.joshi@vp.edu.in",
        studentId: "VP-240112",
        department: "Computer Engineering",
      },
      {
        userId: "FAC-101",
        passwordHash: await hash("teacher123"),
        role: "teacher",
        name: "Prof. Priya Shah",
        initials: "PS",
        email: "priya.shah@vp.edu.in",
        department: "Computer Engineering",
      },
      {
        userId: "PAR-240184",
        passwordHash: await hash("parent123"),
        role: "parent",
        name: "Jay's Parent",
        initials: "JP",
        email: "jay.parent@example.com",
        studentId: "VP-240184",
        department: "Electronics and Computer Engineering",
      },
      {
        userId: "HOD-101",
        passwordHash: await hash("hod12345"),
        role: "hod",
        name: "Department Head",
        initials: "DH",
        email: "hod.ec@vp.edu.in",
        department: "Electronics and Computer Engineering",
      },
      {
        userId: "PRN-101",
        passwordHash: await hash("principal123"),
        role: "principal",
        name: "Principal",
        initials: "PR",
        email: "principal@vp.edu.in",
        department: "Administration",
      },
      {
        userId: "OFF-101",
        passwordHash: await hash("office123"),
        role: "office",
        name: "Office Staff",
        initials: "OS",
        email: "office@vp.edu.in",
        department: "Administration",
      },
    ]);
    console.log("[seed] Seeded users (10 accounts)");
  }

  /* 2. Students */
  const defaultGpaTrend = [
    { m: "Jul", v: 3.2 },
    { m: "Aug", v: 3.28 },
    { m: "Sep", v: 3.35 },
    { m: "Oct", v: 3.5 },
    { m: "Nov", v: 3.62 },
    { m: "Dec", v: 3.74 },
  ];
  if ((await Student.countDocuments()) === 0) {
    await Student.insertMany([
      {
        studentId: "VP-240184",
        name: "Jay Student",
        branch: "Computer Engineering",
        programme: "Electronics and Computer Engineering",
        sem: 4,
        academicYear: "2026–27",
        status: "Enrolled",
        attendancePct: 86,
        classesPresent: 112,
        classesAbsent: 18,
        classesHeld: 130,
        gpa: 3.74,
        gpaDelta: 0.18,
        feeStatus: "Paid",
        nextPaymentDue: "01 Aug 2025",
        gpaTrend: defaultGpaTrend,
      },
      {
        studentId: "VP-230097",
        name: "Riya Kulkarni",
        branch: "Computer Engineering",
        programme: "Computer Engineering",
        sem: 4,
        academicYear: "2026–27",
        status: "Enrolled",
        attendancePct: 91,
        classesPresent: 118,
        classesAbsent: 12,
        classesHeld: 130,
        gpa: 3.82,
        gpaDelta: 0.14,
        feeStatus: "Paid",
        nextPaymentDue: "01 Aug 2025",
        gpaTrend: defaultGpaTrend,
      },
      {
        studentId: "VP-240231",
        name: "Arjun Patil",
        branch: "Information Technology",
        programme: "Information Technology",
        sem: 4,
        academicYear: "2026–27",
        status: "Enrolled",
        attendancePct: 78,
        classesPresent: 101,
        classesAbsent: 29,
        classesHeld: 130,
        gpa: 3.41,
        gpaDelta: 0.08,
        feeStatus: "Pending",
        nextPaymentDue: "15 Jan 2027",
        gpaTrend: defaultGpaTrend,
      },
      {
        studentId: "VP-220068",
        name: "Sara Shaikh",
        branch: "Electronics Engineering",
        programme: "Electronics Engineering",
        sem: 6,
        academicYear: "2026–27",
        status: "Enrolled",
        attendancePct: 88,
        classesPresent: 114,
        classesAbsent: 16,
        classesHeld: 130,
        gpa: 3.66,
        gpaDelta: 0.12,
        feeStatus: "Paid",
        nextPaymentDue: "01 Aug 2025",
        gpaTrend: defaultGpaTrend,
      },
      {
        studentId: "VP-240112",
        name: "Meera Joshi",
        branch: "Computer Engineering",
        programme: "Computer Engineering",
        sem: 4,
        academicYear: "2026–27",
        status: "Enrolled",
        attendancePct: 94,
        classesPresent: 122,
        classesAbsent: 8,
        classesHeld: 130,
        gpa: 3.91,
        gpaDelta: 0.21,
        feeStatus: "Paid",
        nextPaymentDue: "01 Aug 2025",
        gpaTrend: defaultGpaTrend,
      },
    ]);
    console.log("[seed] Seeded students");
  }

  /* 3. Faculty */
  if ((await Faculty.countDocuments()) === 0) {
    await Faculty.insertMany([
      {
        employeeId: "FAC-101",
        initials: "PS",
        name: "Prof. Priya Shah",
        subject: "Operating System using Linux",
        department: "Computer Engineering",
        classesCount: 4,
        loadPct: 80,
        activeToday: true,
      },
      {
        employeeId: "FAC-102",
        initials: "RS",
        name: "Prof. Rohan Shetty",
        subject: "Embedded System",
        department: "Electronics and Computer Engineering",
        classesCount: 3,
        loadPct: 55,
        activeToday: true,
      },
      {
        employeeId: "FAC-103",
        initials: "AM",
        name: "Prof. Anjum Mujawar",
        subject: "Internet of Things",
        department: "Information Technology",
        classesCount: 4,
        loadPct: 72,
        activeToday: true,
      },
    ]);
    console.log("[seed] Seeded faculty");
  }

  /* 4. Subjects */
  if ((await Subject.countDocuments()) === 0) {
    await Subject.insertMany([
      {
        id: "OS 204",
        code: "OS",
        title: "Operating System using Linux",
        faculty: "Prof. Priya Shah",
        venue: "Linux Lab",
        dept: "Computer Engineering · Semester 4",
        sem: 4,
        studentsCount: 42,
        classesCount: 3,
        scheduleMeta: "Mon, Wed, Fri · Room B-204",
        progress: 72,
        avgScore: 82,
        gpa: "3.8",
        tone: "peach",
        attendancePresent: 38,
        attendanceHeld: 42,
      },
      {
        id: "ES 208",
        code: "ES",
        title: "Embedded System",
        faculty: "Prof. Rohan Mehta",
        venue: "Embedded Lab",
        dept: "Computer Engineering · Semester 4",
        sem: 4,
        studentsCount: 38,
        classesCount: 2,
        scheduleMeta: "Tue, Thu · Embedded Lab",
        progress: 58,
        avgScore: 76,
        gpa: "3.6",
        tone: "mint",
        attendancePresent: 32,
        attendanceHeld: 38,
      },
      {
        id: "IoT 216",
        code: "IoT",
        title: "Internet of Things",
        faculty: "Prof. Neha Kulkarni",
        venue: "IoT Lab",
        dept: "Information Technology · Semester 4",
        sem: 4,
        studentsCount: 44,
        classesCount: 3,
        scheduleMeta: "Mon, Thu · IoT Lab",
        progress: 84,
        avgScore: 86,
        gpa: "3.9",
        tone: "sky",
        attendancePresent: 42,
        attendanceHeld: 50,
      },
    ]);
    console.log("[seed] Seeded subjects");
  }

  /* 5. Schedule Slots */
  if ((await ScheduleSlot.countDocuments()) === 0) {
    await ScheduleSlot.insertMany([
      { audience: "student", order: 1, time: "09:00", meridian: "AM", title: "Operating system using linux", detail: "Lecture · Linux Lab", status: "In progress", color: "bg-emerald-500" },
      { audience: "student", order: 2, time: "11:30", meridian: "AM", title: "Embedded System", detail: "Practical · Embedded Lab", status: "", color: "bg-orange-400" },
      { audience: "student", order: 3, time: "02:00", meridian: "PM", title: "Internet of Things", detail: "Workshop · IoT Lab", status: "", color: "bg-sky-500" },
      { audience: "teacher", order: 1, time: "09:00", meridian: "AM", title: "Operating System using Linux", detail: "Lecture · Room B-204", status: "Completed", color: "bg-emerald-500" },
      { audience: "teacher", order: 2, time: "11:30", meridian: "AM", title: "Embedded System", detail: "Practical · Embedded Lab", status: "Up next", color: "bg-orange-400" },
      { audience: "teacher", order: 3, time: "02:00", meridian: "PM", title: "Internet of Things", detail: "Lecture · IoT Lab", status: "", color: "bg-sky-500" },
      { audience: "principal", order: 1, time: "10:00", meridian: "AM", title: "Department review", detail: "Electronics and Computer Engineering", status: "", color: "bg-emerald-500" },
      { audience: "principal", order: 2, time: "12:30", meridian: "PM", title: "Faculty council", detail: "Main conference hall", status: "", color: "bg-orange-400" },
      { audience: "principal", order: 3, time: "03:00", meridian: "PM", title: "Campus operations briefing", detail: "Principal's office", status: "", color: "bg-sky-500" },
    ]);
    console.log("[seed] Seeded schedule slots");
  }

  /* 6. Notices */
  if ((await Notice.countDocuments()) === 0) {
    await Notice.insertMany([
      {
        tag: "EXAM",
        tagColor: "text-orange-500",
        title: "Mid-semester exam timetable published",
        body: "Check your student portal for the updated schedule and exam guidelines.",
        audience: [],
        createdBy: "Administration",
        whenLabel: "Today",
      },
      {
        tag: "CAMPUS",
        tagColor: "text-emerald-600",
        title: "Innovation Week begins next Monday",
        body: "Register for workshops, talks, and the annual student project showcase.",
        audience: [],
        createdBy: "Administration",
        whenLabel: "Yesterday",
      },
      {
        tag: "FACULTY",
        tagColor: "text-sky-600",
        title: "Faculty meeting · Friday",
        body: "Department briefing for Semester 4 labs and internal assessment schedule.",
        audience: ["teacher", "hod", "principal"],
        createdBy: "Department Head",
        whenLabel: "Today",
      },
      {
        tag: "BOARD",
        tagColor: "text-violet-600",
        title: "Semester 4 board meeting",
        body: "HOD review of course completion targets and lab readiness.",
        audience: ["hod", "principal"],
        createdBy: "Principal",
        whenLabel: "This week",
      },
      {
        tag: "OFFICE",
        tagColor: "text-emerald-600",
        title: "Fee reminder window is open",
        body: "Send semester fee reminders and keep ID card collection desk staffed.",
        audience: ["office", "principal"],
        createdBy: "Office Staff",
        whenLabel: "Today",
      },
    ]);
    console.log("[seed] Seeded notices");
  }

  /* 7. Attendance Records */
  if ((await AttendanceRecord.countDocuments()) === 0) {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    await AttendanceRecord.insertMany([
      {
        classId: "OS 204",
        className: "Operating System",
        sub: "OS 204 · Sem 4",
        date: today,
        presentCount: 38,
        totalCount: 42,
        pct: 90,
        markedBy: "Prof. Priya Shah",
        entries: [
          { studentId: "VP-240184", name: "Jay Student", present: true },
          { studentId: "VP-230097", name: "Riya Kulkarni", present: true },
          { studentId: "VP-240231", name: "Arjun Patil", present: false },
          { studentId: "VP-240112", name: "Meera Joshi", present: true },
        ],
      },
      {
        classId: "ES 208",
        className: "Embedded System",
        sub: "ES 208 · Sem 4",
        date: yesterday,
        presentCount: 32,
        totalCount: 38,
        pct: 84,
        markedBy: "Prof. Rohan Shetty",
        entries: [
          { studentId: "VP-240184", name: "Jay Student", present: true },
          { studentId: "VP-230097", name: "Riya Kulkarni", present: true },
          { studentId: "VP-240231", name: "Arjun Patil", present: true },
          { studentId: "VP-240112", name: "Meera Joshi", present: true },
        ],
      },
      {
        classId: "IoT 216",
        className: "Internet of Things",
        sub: "IoT 216 · Sem 4",
        date: yesterday,
        presentCount: 41,
        totalCount: 44,
        pct: 93,
        markedBy: "Prof. Anjum Mujawar",
        entries: [
          { studentId: "VP-240184", name: "Jay Student", present: true },
          { studentId: "VP-230097", name: "Riya Kulkarni", present: true },
          { studentId: "VP-240231", name: "Arjun Patil", present: false },
          { studentId: "VP-240112", name: "Meera Joshi", present: true },
        ],
      },
    ]);
    console.log("[seed] Seeded attendance records");
  }

  /* 8. Fee Records & Trend */
  if ((await FeeRecord.countDocuments()) === 0) {
    await FeeRecord.insertMany([
      { studentId: "VP-240184", item: "Tuition · Semester 4", amount: 48500, due: "01 Aug 2025", status: "Paid", paidAt: new Date("2025-07-28") },
      { studentId: "VP-240184", item: "Exam fee · Mid-semester", amount: 1200, due: "12 May 2026", status: "Paid", paidAt: new Date("2026-05-05") },
      { studentId: "VP-240184", item: "Lab deposit", amount: 2000, due: "—", status: "Paid", paidAt: new Date("2025-07-28") },
      { studentId: "VP-240231", item: "Tuition · Semester 4", amount: 48500, due: "15 Jan 2027", status: "Pending" },
    ]);
    console.log("[seed] Seeded fee records");
  }
  if ((await FeeTrend.countDocuments()) === 0) {
    await FeeTrend.insertMany([
      { order: 1, m: "Aug", v: 620000 },
      { order: 2, m: "Sep", v: 710000 },
      { order: 3, m: "Oct", v: 680000 },
      { order: 4, m: "Nov", v: 775000 },
      { order: 5, m: "Dec", v: 842600 },
    ]);
    console.log("[seed] Seeded fee trend");
  }

  /* 9. Class Files, Assignments & Submissions (with real GridFS blobs) */
  const now = Date.now();
  const H = 3_600_000;
  const D = 24 * H;
  const teacher = "Prof. Priya Shah";

  if ((await ClassFile.countDocuments()) === 0) {
    const f1 = await uploadTextFile(
      "Unit 1 - Linux basics.txt",
      "Unit 1: Linux basics\n\n- Filesystem hierarchy\n- Common commands: ls, cd, cp, mv, rm\n- Permissions with chmod and chown\n",
      now - 3 * D,
    );
    const f2 = await uploadTextFile(
      "Shell scripting cheat sheet.txt",
      "Shell scripting cheat sheet\n\nVariables, loops, conditions and functions.\n",
      now - 2 * D,
    );
    const f3 = await uploadTextFile(
      "Microcontroller lab manual.txt",
      "Microcontroller lab manual\n\nExperiments 1 to 6 for Semester 4.\n",
      now - 4 * D,
    );
    await ClassFile.insertMany([
      { gridFsId: f1.gridFsId, classId: "OS 204", name: f1.name, size: f1.size, type: f1.type, by: teacher, addedAt: f1.addedAt },
      { gridFsId: f2.gridFsId, classId: "OS 204", name: f2.name, size: f2.size, type: f2.type, by: teacher, addedAt: f2.addedAt },
      { gridFsId: f3.gridFsId, classId: "ES 208", name: f3.name, size: f3.size, type: f3.type, by: teacher, addedAt: f3.addedAt },
    ]);
    console.log("[seed] Seeded class files in GridFS");
  }

  if ((await Assignment.countDocuments()) === 0) {
    const lab3 = await uploadTextFile(
      "Lab 3 - instructions.txt",
      "Write the three scripts from today's lab.\nInclude screenshots of the output in your report.\n",
      now - D,
    );
    const aOs = await Assignment.create({
      classId: "OS 204",
      title: "Shell scripting lab report",
      instructions: "Write the three scripts from today's lab and upload your report with screenshots of the output.",
      dueAt: now + 3 * D,
      createdAtMs: now - D,
      by: teacher,
      attachments: [lab3],
    });
    await Assignment.create({
      classId: "IoT 216",
      title: "Sensor circuit photo",
      instructions: "Upload a clear photo or diagram of your sensor circuit with every component labelled.",
      dueAt: now + 6 * D,
      createdAtMs: now - 2 * H,
      by: teacher,
      attachments: [],
    });
    const aEs = await Assignment.create({
      classId: "ES 208",
      title: "Microcontroller interfacing notes",
      instructions: "Submit your notes (scan or photo) on timers and interrupts.",
      dueAt: now - D,
      createdAtMs: now - 5 * D,
      by: teacher,
      attachments: [],
    });

    if ((await Submission.countDocuments()) === 0) {
      const subData = [
        { assignmentId: aOs._id.toString(), studentId: "VP-230097", student: "Riya Kulkarni", file: "Riya Kulkarni - lab report.txt", at: now - 3 * H },
        { assignmentId: aOs._id.toString(), studentId: "VP-240112", student: "Meera Joshi", file: "Meera Joshi - lab report.txt", at: now - 5 * H },
        { assignmentId: aEs._id.toString(), studentId: "VP-240112", student: "Meera Joshi", file: "Meera Joshi - notes.txt", at: now - 2 * D },
        { assignmentId: aEs._id.toString(), studentId: "VP-230097", student: "Riya Kulkarni", file: "Riya Kulkarni - notes.txt", at: now - 2 * H },
      ];
      for (const s of subData) {
        const stored = await uploadTextFile(s.file, `${s.student}'s work (seeded sample file)\n`, s.at);
        await Submission.create({
          assignmentId: s.assignmentId,
          studentId: s.studentId,
          student: s.student,
          files: [stored],
          submittedAt: s.at,
        });
      }
    }
    console.log("[seed] Seeded assignments & submissions");
  }

  /* 10. Service Requests */
  if ((await ServiceRequest.countDocuments()) === 0) {
    await ServiceRequest.insertMany([
      { title: "Bonafide certificate", who: "Jay Student · VP-240184", studentId: "VP-240184", submitted: "Today", priority: "Normal", status: "In progress" },
      { title: "Transcript request", who: "Riya Kulkarni · VP-230097", studentId: "VP-230097", submitted: "Today", priority: "High", status: "New" },
      { title: "Fee receipt copy", who: "Arjun Patil · VP-240231", studentId: "VP-240231", submitted: "Yesterday", priority: "Normal", status: "In progress" },
      { title: "Personal details correction", who: "Sara Shaikh · VP-220068", studentId: "VP-220068", submitted: "Yesterday", priority: "Low", status: "New" },
    ]);
    console.log("[seed] Seeded service requests");
  }

  /* 11. Office Checklist */
  if ((await ChecklistItem.countDocuments()) === 0) {
    await ChecklistItem.insertMany([
      { order: 1, title: "Prepare student ID cards", detail: "Admissions · 12 new students", due: "Done", done: true },
      { order: 2, title: "Verify admission documents", detail: "First-year intake · 8 files", due: "Due today", done: false },
      { order: 3, title: "Send semester fee reminders", detail: "Semester 4 · 16 students", due: "Due today", done: false },
      { order: 4, title: "Archive completed requests", detail: "Student records · 5 files", due: "This week", done: false },
    ]);
    console.log("[seed] Seeded checklist items");
  }

  /* 12. Reviews & Approvals */
  if ((await ReviewItem.countDocuments()) === 0) {
    await ReviewItem.insertMany([
      { kind: "hod_review", title: "Linux Shell Scripting", subtitle: "Operating System · Due 14 May", status: "pending", count: 8 },
      { kind: "hod_review", title: "Microcontroller Interfacing", subtitle: "Embedded System · Due 16 May", status: "pending", count: 4 },
      { kind: "hod_review", title: "Sensor Data Collection", subtitle: "Internet of Things · Due 18 May", status: "pending", count: 6 },
      { kind: "hod_review", title: "Department result request", subtitle: "Semester 4 board", status: "pending", count: 1 },
      { kind: "hod_review", title: "Lab occupancy request", subtitle: "Linux Lab", status: "pending", count: 1 },
      { kind: "hod_review", title: "Elective change", subtitle: "Information Technology", status: "pending", count: 1 },
      { kind: "hod_review", title: "Makeup test approval", subtitle: "Embedded System", status: "pending", count: 1 },
      { kind: "principal_approval", title: "Department report · EC", subtitle: "Submitted by HOD", status: "pending", count: 1 },
      { kind: "principal_approval", title: "Faculty leave · 2 pending", subtitle: "HR desk", status: "pending", count: 2 },
      { kind: "principal_approval", title: "Lab procurement", subtitle: "IoT Lab sensors", status: "pending", count: 1 },
      { kind: "principal_approval", title: "Event permission", subtitle: "Innovation Week", status: "pending", count: 1 },
      { kind: "principal_approval", title: "Scholarship list", subtitle: "Academic year 2026–27", status: "pending", count: 1 },
    ]);
    console.log("[seed] Seeded reviews & approvals");
  }

  /* 13. Appointments */
  if ((await Appointment.countDocuments()) === 0) {
    await Appointment.insertMany([
      { order: 1, time: "10:30 AM", name: "Jay Student", detail: "Bonafide certificate collection", tag: "Student" },
      { order: 2, time: "11:15 AM", name: "Riya Kulkarni", detail: "Transcript request", tag: "Student" },
      { order: 3, time: "02:00 PM", name: "Walk-in window", detail: "Student services desk", tag: "Office" },
    ]);
    console.log("[seed] Seeded appointments");
  }

  /* 14. Programs */
  if ((await Program.countDocuments()) === 0) {
    await Program.insertMany([
      { code: "CE", title: "Computer Engineering", students: 486, result: 82, tone: "green" },
      { code: "EE", title: "Electronics Engineering", students: 392, result: 78, tone: "orange" },
      { code: "IT", title: "Information Technology", students: 428, result: 86, tone: "blue" },
      { code: "ME", title: "Mechanical Engineering", students: 354, result: 75, tone: "violet" },
    ]);
    console.log("[seed] Seeded programs");
  }

  /* 15. Portal Metrics */
  if ((await PortalMetric.countDocuments()) === 0) {
    await PortalMetric.insertMany([
      {
        key: "campus",
        data: {
          totalStudents: 2846,
          studentsGrowth: "3.8%",
          facultyAndStaff: 164,
          facultyMembers: 142,
          staffOnCampus: 22,
          departments: 12,
          avgAttendance: 89,
          attendanceDelta: "1.6%",
          deptEnrolled: 486,
          deptFaculty: 18,
          deptSections: 12,
          deptAttendance: 88,
          officeOpenRequests: 24,
          officeApplications: 18,
          officeReceiptsToday: 48500,
          officeReceiptCount: 31,
          officeVisitors: 12,
          officeMonthCollected: 842600,
          facultyBars: [
            { n: "P1", v: 6 },
            { n: "P2", v: 8 },
            { n: "P3", v: 5 },
            { n: "P4", v: 9 },
            { n: "P5", v: 7 },
          ],
        },
      },
    ]);
    console.log("[seed] Seeded portal metrics");
  }

  console.log("\n[seed] Done! Sample login accounts:");
  console.log("  Student   : VP-240184  / student123");
  console.log("  Faculty   : FAC-101    / teacher123");
  console.log("  Parent    : PAR-240184 / parent123");
  console.log("  HOD       : HOD-101    / hod12345");
  console.log("  Principal : PRN-101    / principal123");
  console.log("  Office    : OFF-101    / office123");
}

const isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  (async () => {
    console.log("[seed] Connecting to MongoDB...");
    const conn = await connectDb(MONGODB_URI);
    await seedDatabase({ reset: RESET });
    await conn.disconnect();
  })().catch((err) => {
    console.error("[seed] Failed:", err);
    process.exit(1);
  });
}
