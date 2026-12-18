import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { portals, sampleStudents, studentSubjects, teacherClasses } from "./data/portals";

/**
 * Demo-only classroom store: class files, assignments and hand-ins live in
 * memory while the site is open. Nothing is uploaded to a server, and a page
 * refresh resets everything back to the sample data below.
 */

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export const classrooms = teacherClasses.map((c) => ({
  id: c.id,
  code: c.code,
  title: c.title,
  tone: studentSubjects.find((s) => s.id === c.id)?.tone ?? "peach",
}));
export const classroomById = (id: string) => classrooms.find((c) => c.id === id);

/** The student account the demo is signed in as, and the sample classmates teachers see. */
export const CURRENT_STUDENT = portals.student.userName;
export const roster = sampleStudents.filter((s) => s.sem === 4);

export type StoredFile = { id: string; name: string; size: number; type: string; blob: Blob; addedAt: number };
export type ClassFile = StoredFile & { classId: string; by: string };
export type Assignment = {
  id: string;
  classId: string;
  title: string;
  instructions: string;
  dueAt: number;
  createdAt: number;
  by: string;
  attachments: StoredFile[];
};
export type Submission = { assignmentId: string; student: string; files: StoredFile[]; submittedAt: number };

export type Status = "assigned" | "handed" | "late" | "overdue";
type Tone = "green" | "orange" | "red" | "gray" | "blue";

export function statusFor(a: Assignment, sub: Submission | undefined, now = Date.now()): Status {
  if (sub) return sub.submittedAt > a.dueAt ? "late" : "handed";
  return a.dueAt < now ? "overdue" : "assigned";
}
export const studentStatusMeta: Record<Status, { label: string; tone: Tone }> = {
  assigned: { label: "Assigned", tone: "blue" },
  handed: { label: "Handed in", tone: "green" },
  late: { label: "Handed in late", tone: "orange" },
  overdue: { label: "Overdue", tone: "red" },
};
export const teacherStatusMeta: Record<Status, { label: string; tone: Tone }> = {
  assigned: { label: "Not handed in", tone: "gray" },
  handed: { label: "Handed in", tone: "green" },
  late: { label: "Handed in late", tone: "orange" },
  overdue: { label: "Missing", tone: "red" },
};

/* ---------- helpers ---------- */

let counter = 0;
const uid = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;

const wrap = (file: File, addedAt = Date.now()): StoredFile => ({
  id: uid(),
  name: file.name,
  size: file.size,
  type: file.type,
  blob: file,
  addedAt,
});

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10 * 1024 ? 1 : 0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

const whenFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
export const formatWhen = (ms: number) => whenFormat.format(ms);

export function downloadFile(f: StoredFile) {
  const url = URL.createObjectURL(f.blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = f.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- sample data ---------- */

function seed() {
  const now = Date.now();
  const H = 3_600_000;
  const D = 24 * H;
  const teacher = portals.teacher.userName;
  const txt = (name: string, body: string, at = now) =>
    wrap(new File([body], name, { type: "text/plain" }), at);

  const files: ClassFile[] = [
    { ...txt("Unit 1 - Linux basics.txt", "Unit 1: Linux basics\n\n- Filesystem hierarchy\n- Common commands: ls, cd, cp, mv, rm\n- Permissions with chmod and chown\n", now - 3 * D), classId: "OS 204", by: teacher },
    { ...txt("Shell scripting cheat sheet.txt", "Shell scripting cheat sheet\n\nVariables, loops, conditions and functions.\n", now - 2 * D), classId: "OS 204", by: teacher },
    { ...txt("Microcontroller lab manual.txt", "Microcontroller lab manual\n\nExperiments 1 to 6 for Semester 4.\n", now - 4 * D), classId: "ES 208", by: teacher },
  ];

  const lab3 = txt("Lab 3 - instructions.txt", "Write the three scripts from today's lab.\nInclude screenshots of the output in your report.\n", now - D);
  const assignments: Assignment[] = [
    { id: "a-os", classId: "OS 204", title: "Shell scripting lab report", instructions: "Write the three scripts from today's lab and upload your report with screenshots of the output.", dueAt: now + 3 * D, createdAt: now - D, by: teacher, attachments: [lab3] },
    { id: "a-iot", classId: "IoT 216", title: "Sensor circuit photo", instructions: "Upload a clear photo or diagram of your sensor circuit with every component labelled.", dueAt: now + 6 * D, createdAt: now - 2 * H, by: teacher, attachments: [] },
    { id: "a-es", classId: "ES 208", title: "Microcontroller interfacing notes", instructions: "Submit your notes (scan or photo) on timers and interrupts.", dueAt: now - D, createdAt: now - 5 * D, by: teacher, attachments: [] },
  ];

  const mine = (who: string, assignmentId: string, name: string, at: number): Submission => ({
    assignmentId,
    student: who,
    files: [txt(name, `${who}'s work (sample file)\n`, at)],
    submittedAt: at,
  });
  const submissions: Submission[] = [
    mine("Riya Kulkarni", "a-os", "Riya Kulkarni - lab report.txt", now - 3 * H),
    mine("Meera Joshi", "a-os", "Meera Joshi - lab report.txt", now - 5 * H),
    mine("Meera Joshi", "a-es", "Meera Joshi - notes.txt", now - 2 * D),
    mine("Riya Kulkarni", "a-es", "Riya Kulkarni - notes.txt", now - 2 * H),
  ];

  return { files, assignments, submissions };
}

/* ---------- store ---------- */

type NewAssignment = { classId: string; title: string; instructions: string; dueAt: number; attachments: File[]; by: string };

type Store = {
  files: ClassFile[];
  assignments: Assignment[];
  submissions: Submission[];
  addClassFiles: (classId: string, files: File[], by: string) => void;
  removeClassFile: (id: string) => void;
  createAssignment: (input: NewAssignment) => void;
  removeAssignment: (id: string) => void;
  handIn: (assignmentId: string, student: string, files: File[]) => void;
  undoHandIn: (assignmentId: string, student: string) => void;
};

const ClassroomContext = createContext<Store | null>(null);

export function ClassroomProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(seed);

  const addClassFiles = useCallback((classId: string, files: File[], by: string) => {
    setData((d) => ({ ...d, files: [...files.map((f) => ({ ...wrap(f), classId, by })), ...d.files] }));
  }, []);
  const removeClassFile = useCallback((id: string) => {
    setData((d) => ({ ...d, files: d.files.filter((f) => f.id !== id) }));
  }, []);
  const createAssignment = useCallback((input: NewAssignment) => {
    const a: Assignment = {
      id: uid(),
      classId: input.classId,
      title: input.title,
      instructions: input.instructions,
      dueAt: input.dueAt,
      createdAt: Date.now(),
      by: input.by,
      attachments: input.attachments.map((f) => wrap(f)),
    };
    setData((d) => ({ ...d, assignments: [a, ...d.assignments] }));
  }, []);
  const removeAssignment = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      assignments: d.assignments.filter((a) => a.id !== id),
      submissions: d.submissions.filter((s) => s.assignmentId !== id),
    }));
  }, []);
  const handIn = useCallback((assignmentId: string, student: string, files: File[]) => {
    const sub: Submission = { assignmentId, student, files: files.map((f) => wrap(f)), submittedAt: Date.now() };
    setData((d) => ({
      ...d,
      submissions: [...d.submissions.filter((s) => !(s.assignmentId === assignmentId && s.student === student)), sub],
    }));
  }, []);
  const undoHandIn = useCallback((assignmentId: string, student: string) => {
    setData((d) => ({
      ...d,
      submissions: d.submissions.filter((s) => !(s.assignmentId === assignmentId && s.student === student)),
    }));
  }, []);

  const value = useMemo<Store>(
    () => ({ ...data, addClassFiles, removeClassFile, createAssignment, removeAssignment, handIn, undoHandIn }),
    [data, addClassFiles, removeClassFile, createAssignment, removeAssignment, handIn, undoHandIn],
  );
  return <ClassroomContext.Provider value={value}>{children}</ClassroomContext.Provider>;
}

export function useClassroom(): Store {
  const ctx = useContext(ClassroomContext);
  if (!ctx) throw new Error("useClassroom must be used inside <ClassroomProvider>");
  return ctx;
}
