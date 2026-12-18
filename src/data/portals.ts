export type RoleId = "student" | "teacher" | "parent" | "hod" | "principal" | "office";

export type NavItem = {
  to: string;
  label: string;
  icon: string;
  badge?: number;
};

export type Portal = {
  id: RoleId;
  name: string;
  portalLabel: string;
  crumbRoot: string;
  searchPlaceholder: string;
  initials: string;
  userName: string;
  userRole: string;
  switchToStudent?: boolean;
  nav: NavItem[];
};

export const portals: Record<RoleId, Portal> = {
  student: {
    id: "student",
    name: "Student",
    portalLabel: "Student portal",
    crumbRoot: "Student Portal",
    searchPlaceholder: "Search anything…",
    initials: "JS",
    userName: "Jay Student",
    userRole: "Student portal",
    nav: [
      { to: "/student", label: "Dashboard", icon: "layout" },
      { to: "/student/payments", label: "Payment Info", icon: "card" },
      { to: "/student/registration", label: "Registration", icon: "user" },
      { to: "/student/notices", label: "Notice", icon: "file", badge: 2 },
      { to: "/student/results", label: "Result", icon: "bars" },
      { to: "/student/attendance", label: "Attendance", icon: "clock" },
      { to: "/student/subjects", label: "Subjects", icon: "book" },
      { to: "/student/files", label: "Class Files", icon: "folder" },
      { to: "/student/assignments", label: "Assignments", icon: "clipboard" },
    ],
  },
  teacher: {
    id: "teacher",
    name: "Faculty",
    portalLabel: "Faculty portal",
    crumbRoot: "Faculty Portal",
    searchPlaceholder: "Search classes, students…",
    initials: "PS",
    userName: "Prof. Priya Shah",
    userRole: "Faculty portal",
    switchToStudent: true,
    nav: [
      { to: "/teacher", label: "Dashboard", icon: "layout" },
      { to: "/teacher/classes", label: "My Classes", icon: "book" },
      { to: "/teacher/files", label: "Class Files", icon: "folder" },
      { to: "/teacher/attendance", label: "Attendance", icon: "clock" },
      { to: "/teacher/assignments", label: "Assignments", icon: "file", badge: 3 },
      { to: "/teacher/students", label: "Students", icon: "users" },
      { to: "/teacher/notices", label: "Notices", icon: "bell" },
    ],
  },
  parent: {
    id: "parent",
    name: "Parent",
    portalLabel: "Parent portal",
    crumbRoot: "Parent Portal",
    searchPlaceholder: "Search updates…",
    initials: "JP",
    userName: "Jay's Parent",
    userRole: "Parent portal",
    switchToStudent: true,
    nav: [
      { to: "/parent", label: "Dashboard", icon: "layout" },
      { to: "/parent/attendance", label: "Attendance", icon: "clock" },
      { to: "/parent/progress", label: "Academic progress", icon: "bars" },
      { to: "/parent/fees", label: "Fee details", icon: "card" },
      { to: "/parent/timetable", label: "Timetable", icon: "calendar" },
      { to: "/parent/notices", label: "Notices", icon: "file", badge: 2 },
    ],
  },
  hod: {
    id: "hod",
    name: "HOD",
    portalLabel: "HOD portal",
    crumbRoot: "Department Portal",
    searchPlaceholder: "Search dashboard",
    initials: "DH",
    userName: "Department Head",
    userRole: "HOD portal",
    nav: [
      { to: "/hod", label: "Dashboard", icon: "layout" },
      { to: "/hod/progress", label: "Academic progress", icon: "bars" },
      { to: "/hod/faculty", label: "Faculty", icon: "users" },
      { to: "/hod/attendance", label: "Attendance", icon: "clock" },
      { to: "/hod/timetable", label: "Timetable", icon: "calendar" },
      { to: "/hod/reviews", label: "Review queue", icon: "inbox", badge: 7 },
      { to: "/hod/notices", label: "Notices", icon: "file" },
    ],
  },
  principal: {
    id: "principal",
    name: "Principal",
    portalLabel: "Administration portal",
    crumbRoot: "Administration",
    searchPlaceholder: "Search school updates…",
    initials: "PR",
    userName: "Principal",
    userRole: "Administration portal",
    nav: [
      { to: "/principal", label: "Dashboard", icon: "layout" },
      { to: "/principal/academics", label: "Academics", icon: "bars" },
      { to: "/principal/people", label: "People", icon: "users" },
      { to: "/principal/operations", label: "Operations", icon: "grid" },
      { to: "/principal/schedule", label: "Schedule", icon: "calendar" },
      { to: "/principal/approvals", label: "Approvals", icon: "inbox", badge: 5 },
      { to: "/principal/notices", label: "Notices", icon: "clock" },
    ],
  },
  office: {
    id: "office",
    name: "Office",
    portalLabel: "Administration portal",
    crumbRoot: "Administration",
    searchPlaceholder: "Search requests, students…",
    initials: "OS",
    userName: "Office Staff",
    userRole: "Administration portal",
    switchToStudent: true,
    nav: [
      { to: "/office", label: "Dashboard", icon: "layout" },
      { to: "/office/requests", label: "Service requests", icon: "inbox", badge: 8 },
      { to: "/office/admissions", label: "Admissions", icon: "users" },
      { to: "/office/fees", label: "Fee records", icon: "card" },
      { to: "/office/appointments", label: "Appointments", icon: "calendar" },
      { to: "/office/notices", label: "Notices", icon: "clock" },
    ],
  },
};

export const studentSubjects = [
  {
    code: "OS",
    title: "Operating system using linux",
    faculty: "Prof. Priya Shah",
    venue: "Linux Lab",
    id: "OS 204",
    progress: 72,
    tone: "peach" as const,
  },
  {
    code: "ES",
    title: "Embedded System",
    faculty: "Prof. Rohan Mehta",
    venue: "Embedded Lab",
    id: "ES 208",
    progress: 58,
    tone: "mint" as const,
  },
  {
    code: "IoT",
    title: "Internet of Things",
    faculty: "Prof. Neha Kulkarni",
    venue: "IoT Lab",
    id: "IoT 216",
    progress: 84,
    tone: "sky" as const,
  },
];

export const studentSchedule = [
  {
    time: "09:00",
    meridian: "AM",
    title: "Operating system using linux",
    detail: "Lecture · Linux Lab",
    status: "In progress" as const,
    color: "bg-emerald-500",
  },
  {
    time: "11:30",
    meridian: "AM",
    title: "Embedded System",
    detail: "Practical · Embedded Lab",
    color: "bg-orange-400",
  },
  {
    time: "02:00",
    meridian: "PM",
    title: "Internet of Things",
    detail: "Workshop · IoT Lab",
    color: "bg-sky-500",
  },
];

export const studentNotices = [
  {
    tag: "EXAM",
    tagColor: "text-orange-500",
    title: "Mid-semester exam timetable published",
    body: "Check your student portal for the updated schedule and exam guidelines.",
    when: "Today",
  },
  {
    tag: "CAMPUS",
    tagColor: "text-emerald-600",
    title: "Innovation Week begins next Monday",
    body: "Register for workshops, talks, and the annual student project showcase.",
    when: "Yesterday",
  },
];

export const teacherClasses = [
  {
    code: "OS",
    title: "Operating System using Linux",
    id: "OS 204",
    dept: "Computer Engineering · Semester 4",
    meta: "42 students      Mon, Wed, Fri      Room B-204",
    students: 42,
  },
  {
    code: "ES",
    title: "Embedded System",
    id: "ES 208",
    dept: "Computer Engineering · Semester 4",
    meta: "38 students      Tue, Thu      Embedded Lab",
    students: 38,
  },
  {
    code: "IoT",
    title: "Internet of Things",
    id: "IoT 216",
    dept: "Information Technology · Semester 4",
    meta: "44 students      Mon, Thu      IoT Lab",
    students: 44,
  },
];

export const teacherSchedule = [
  {
    time: "09:00",
    meridian: "AM",
    title: "Operating System using Linux",
    detail: "Lecture · Room B-204",
    status: "Completed" as const,
    color: "bg-emerald-500",
  },
  {
    time: "11:30",
    meridian: "AM",
    title: "Embedded System",
    detail: "Practical · Embedded Lab",
    status: "Up next" as const,
    color: "bg-orange-400",
  },
  {
    time: "02:00",
    meridian: "PM",
    title: "Internet of Things",
    detail: "Lecture · IoT Lab",
    color: "bg-sky-500",
  },
];

export const teacherAttendance = [
  { className: "Operating System", sub: "OS 204 · Sem 4", date: "Today", present: "38 / 42", pct: 90 },
  { className: "Embedded System", sub: "ES 208 · Sem 4", date: "Yesterday", present: "32 / 38", pct: 84 },
  { className: "Internet of Things", sub: "IoT 216 · Sem 4", date: "Yesterday", present: "41 / 44", pct: 93 },
];

export const teacherReviews = [
  { code: "OS", title: "Linux Shell Scripting", sub: "Operating System · Due 14 May", count: 8 },
  { code: "ES", title: "Microcontroller Interfacing", sub: "Embedded System · Due 16 May", count: 4 },
  { code: "IoT", title: "Sensor Data Collection", sub: "Internet of Things · Due 18 May", count: 6 },
];

export const parentCourses = [
  { code: "OS", title: "Operating System using Linux", faculty: "Prof. Priya Shah", gpa: "3.8", progress: 78 },
  { code: "ES", title: "Embedded System", faculty: "Prof. Rohan Shetty", gpa: "3.6", progress: 68 },
  { code: "IoT", title: "Internet of Things", faculty: "Prof. Anjum Mujawar", gpa: "3.9", progress: 84 },
];

export const hodCourses = [
  { code: "OS", title: "Operating System using Linux", classes: 3, students: 124, avg: 82, completion: 78, tone: "green" as const },
  { code: "ES", title: "Embedded System", classes: 2, students: 118, avg: 76, completion: 68, tone: "orange" as const },
  { code: "IoT", title: "Internet of Things", classes: 3, students: 152, avg: 86, completion: 84, tone: "blue" as const },
];

export const hodFaculty = [
  { initials: "PS", name: "Prof. Priya Shah", subject: "Operating System using Linux", classes: 4, load: 80 },
  { initials: "RS", name: "Prof. Rohan Shetty", subject: "Embedded System", classes: 3, load: 55 },
  { initials: "AM", name: "Prof. Anjum Mujawar", subject: "Internet of Things", classes: 4, load: 72 },
];

export const principalPrograms = [
  { code: "CE", title: "Computer Engineering", students: 486, result: 82, tone: "green" as const },
  { code: "EE", title: "Electronics Engineering", students: 392, result: 78, tone: "orange" as const },
  { code: "IT", title: "Information Technology", students: 428, result: 86, tone: "blue" as const },
  { code: "ME", title: "Mechanical Engineering", students: 354, result: 75, tone: "violet" as const },
];

export const officeRequests = [
  { title: "Bonafide certificate", who: "Jay Student · VP-240184", submitted: "Today", priority: "Normal", status: "In progress" },
  { title: "Transcript request", who: "Riya Kulkarni · VP-230097", submitted: "Today", priority: "High", status: "New" },
  { title: "Fee receipt copy", who: "Arjun Patil · VP-240231", submitted: "Yesterday", priority: "Normal", status: "In progress" },
  { title: "Personal details correction", who: "Sara Shaikh · VP-220068", submitted: "Yesterday", priority: "Low", status: "New" },
];

export const officeChecklistSeed = [
  { id: "1", title: "Prepare student ID cards", detail: "Admissions · 12 new students", due: "Done", done: true },
  { id: "2", title: "Verify admission documents", detail: "First-year intake · 8 files", due: "Due today", done: false },
  { id: "3", title: "Send semester fee reminders", detail: "Semester 4 · 16 students", due: "Due today", done: false },
  { id: "4", title: "Archive completed requests", detail: "Student records · 5 files", due: "This week", done: false },
];

export const gpaSpark = [
  { m: "Jul", v: 3.2 },
  { m: "Aug", v: 3.28 },
  { m: "Sep", v: 3.35 },
  { m: "Oct", v: 3.5 },
  { m: "Nov", v: 3.62 },
  { m: "Dec", v: 3.74 },
];

export const feeTrend = [
  { m: "Aug", v: 620000 },
  { m: "Sep", v: 710000 },
  { m: "Oct", v: 680000 },
  { m: "Nov", v: 775000 },
  { m: "Dec", v: 842600 },
];

export const facultyBars = [
  { n: "P1", v: 6 },
  { n: "P2", v: 8 },
  { n: "P3", v: 5 },
  { n: "P4", v: 9 },
  { n: "P5", v: 7 },
];

export const sampleStudents = [
  { id: "VP-240184", name: "Jay Student", branch: "Computer Engineering", sem: 4, attendance: 86, gpa: 3.74 },
  { id: "VP-230097", name: "Riya Kulkarni", branch: "Computer Engineering", sem: 4, attendance: 91, gpa: 3.82 },
  { id: "VP-240231", name: "Arjun Patil", branch: "Information Technology", sem: 4, attendance: 78, gpa: 3.41 },
  { id: "VP-220068", name: "Sara Shaikh", branch: "Electronics Engineering", sem: 6, attendance: 88, gpa: 3.66 },
  { id: "VP-240112", name: "Meera Joshi", branch: "Computer Engineering", sem: 4, attendance: 94, gpa: 3.91 },
];
