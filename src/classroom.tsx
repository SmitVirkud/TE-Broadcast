import { useMemo } from "react";
import { portals } from "./data/portals";
import {
  useLiveData,
  type AssignmentRecord,
  type ClassFileRecord,
  type StoredFileMeta,
  type SubmissionRecord,
} from "./data/liveStore";
import { getFileDownloadUrl } from "./lib/api";

/**
 * MongoDB-backed classroom store adapter.
 * All files, assignments, and submissions persist in MongoDB (+ GridFS) and
 * synchronize across open browsers in real time via Server-Sent Events (SSE).
 */

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export type StoredFile = StoredFileMeta;
export type ClassFile = ClassFileRecord;
export type Assignment = AssignmentRecord;
export type Submission = SubmissionRecord;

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

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10 * 1024 ? 1 : 0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

const whenFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
export const formatWhen = (ms: number) => whenFormat.format(ms);

export function downloadFile(f: StoredFile) {
  const url = getFileDownloadUrl(f.gridFsId);
  const a = document.createElement("a");
  a.href = url;
  a.download = f.name;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/* ---------- hook ---------- */

export function useClassroom() {
  const live = useLiveData();

  const classrooms = useMemo(
    () =>
      live.subjects.map((c) => ({
        id: c.id,
        code: c.code,
        title: c.title,
        tone: c.tone,
      })),
    [live.subjects],
  );

  const classroomById = useMemo(
    () => (id: string) => classrooms.find((c) => c.id === id),
    [classrooms],
  );

  const roster = useMemo(() => live.students.filter((s) => s.sem === 4), [live.students]);
  const currentStudentName = live.currentStudent?.name ?? portals.student.userName;

  return {
    user: live.user,
    classrooms,
    classroomById,
    roster,
    currentStudentName,
    files: live.classFiles,
    assignments: live.assignments,
    submissions: live.submissions,
    addClassFiles: (classId: string, files: File[]) => live.addClassFiles(classId, files),
    removeClassFile: live.removeClassFile,
    createAssignment: live.createAssignment,
    removeAssignment: live.removeAssignment,
    handIn: live.handIn,
    undoHandIn: live.undoHandIn,
  };
}
