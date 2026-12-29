import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getSession, getToken, signOut } from "../auth";
import { apiFetch, apiUrl, type SessionUser } from "../lib/api";
import type { RoleId } from "./portals";

export type LiveStatus = "idle" | "connecting" | "live" | "offline";

export type StudentRecord = {
  id: string;
  studentId: string;
  name: string;
  branch: string;
  programme: string;
  sem: number;
  academicYear: string;
  status: string;
  attendancePct: number;
  classesPresent: number;
  classesAbsent: number;
  classesHeld: number;
  gpa: number;
  gpaDelta: number;
  feeStatus: string;
  nextPaymentDue: string;
  gpaTrend: { m: string; v: number }[];
  // convenience aliases matching existing tables
  attendance: number;
};

export type FacultyRecord = {
  id: string;
  employeeId: string;
  initials: string;
  name: string;
  subject: string;
  department: string;
  classesCount: number;
  loadPct: number;
  activeToday: boolean;
};

export type SubjectRecord = {
  id: string;
  code: string;
  title: string;
  faculty: string;
  venue: string;
  dept: string;
  sem: number;
  studentsCount: number;
  classesCount: number;
  scheduleMeta: string;
  progress: number;
  avgScore: number;
  gpa: string;
  tone: "peach" | "mint" | "sky" | "green" | "orange" | "blue" | "violet";
  attendancePresent: number;
  attendanceHeld: number;
};

export type ScheduleSlotRecord = {
  id: string;
  audience: RoleId;
  order: number;
  time: string;
  meridian: "AM" | "PM";
  title: string;
  detail: string;
  status: string;
  color: string;
};

export type NoticeRecord = {
  id: string;
  tag: string;
  tagColor: string;
  title: string;
  body: string;
  audience: string[];
  createdBy: string;
  when: string;
  createdAt?: string;
};

export type AttendanceRecord = {
  id: string;
  classId: string;
  className: string;
  sub: string;
  date: string;
  presentCount: number;
  totalCount: number;
  pct: number;
  markedBy: string;
  entries: { studentId: string; name: string; present: boolean }[];
};

export type FeeRecord = {
  id: string;
  studentId: string;
  item: string;
  amount: number;
  due: string;
  status: "Paid" | "Pending" | "Overdue";
  paidAt?: string | null;
};

export type StoredFileMeta = {
  id: string;
  gridFsId: string;
  name: string;
  size: number;
  type: string;
  addedAt: number;
};

export type ClassFileRecord = StoredFileMeta & {
  classId: string;
  by: string;
  byRole?: RoleId;
  uploadedByUserId?: string;
};

export type AssignmentRecord = {
  id: string;
  classId: string;
  title: string;
  instructions: string;
  dueAt: number;
  createdAt: number;
  by: string;
  attachments: StoredFileMeta[];
};

export type SubmissionRecord = {
  id: string;
  assignmentId: string;
  studentId: string;
  student: string;
  files: StoredFileMeta[];
  submittedAt: number;
};

export type ServiceRequestRecord = {
  id: string;
  title: string;
  who: string;
  studentId: string;
  submitted: string;
  priority: "High" | "Normal" | "Low";
  status: "New" | "In progress" | "Completed";
};

export type ChecklistRecord = {
  id: string;
  title: string;
  detail: string;
  due: string;
  done: boolean;
  order: number;
};

export type ReviewRecord = {
  id: string;
  kind: "hod_review" | "principal_approval";
  title: string;
  subtitle: string;
  status: "pending" | "approved" | "rejected";
  count: number;
};

export type AppointmentRecord = {
  id: string;
  time: string;
  name: string;
  detail: string;
  tag: string;
  order: number;
};

export type ProgramRecord = {
  id: string;
  code: string;
  title: string;
  students: number;
  result: number;
  tone: "green" | "orange" | "blue" | "violet";
};

export type ParentMessageRecord = {
  id: string;
  studentId: string;
  senderName: string;
  topic: string;
  message: string;
  status: "open" | "replied";
  createdAt?: string;
};

export type CampusMetrics = {
  totalStudents?: number;
  studentsGrowth?: string;
  facultyAndStaff?: number;
  facultyMembers?: number;
  staffOnCampus?: number;
  departments?: number;
  avgAttendance?: number;
  attendanceDelta?: string;
  deptEnrolled?: number;
  deptFaculty?: number;
  deptSections?: number;
  deptAttendance?: number;
  officeOpenRequests?: number;
  officeApplications?: number;
  officeReceiptsToday?: number;
  officeReceiptCount?: number;
  officeVisitors?: number;
  officeMonthCollected?: number;
  facultyBars?: { n: string; v: number }[];
};

export type LiveDataState = {
  user: SessionUser | null;
  students: StudentRecord[];
  faculty: FacultyRecord[];
  subjects: SubjectRecord[];
  scheduleSlots: ScheduleSlotRecord[];
  notices: NoticeRecord[];
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
  feeTrend: { m: string; v: number }[];
  classFiles: ClassFileRecord[];
  assignments: AssignmentRecord[];
  submissions: SubmissionRecord[];
  requests: ServiceRequestRecord[];
  checklist: ChecklistRecord[];
  reviews: ReviewRecord[];
  appointments: AppointmentRecord[];
  programs: ProgramRecord[];
  messages: ParentMessageRecord[];
  metrics: CampusMetrics;
};

const emptyState: LiveDataState = {
  user: null,
  students: [],
  faculty: [],
  subjects: [],
  scheduleSlots: [],
  notices: [],
  attendance: [],
  fees: [],
  feeTrend: [],
  classFiles: [],
  assignments: [],
  submissions: [],
  requests: [],
  checklist: [],
  reviews: [],
  appointments: [],
  programs: [],
  messages: [],
  metrics: {},
};

type LiveContextValue = LiveDataState & {
  loading: boolean;
  error: string;
  liveStatus: LiveStatus;
  refresh: () => Promise<void>;
  currentStudent: StudentRecord | undefined;
  createNotice: (input: { tag: string; title: string; body: string; audience?: RoleId[] }) => Promise<void>;
  deleteNotice: (id: string) => Promise<void>;
  recordAttendance: (input: {
    classId: string;
    date: string;
    entries: { studentId: string; name: string; present: boolean }[];
  }) => Promise<void>;
  updateFeeStatus: (id: string, status: "Paid" | "Pending" | "Overdue") => Promise<void>;
  addClassFiles: (classId: string, files: File[]) => Promise<void>;
  removeClassFile: (id: string) => Promise<void>;
  createAssignment: (input: {
    classId: string;
    title: string;
    instructions: string;
    dueAt: number;
    attachments: File[];
  }) => Promise<void>;
  removeAssignment: (id: string) => Promise<void>;
  handIn: (assignmentId: string, student: string, files: File[]) => Promise<void>;
  undoHandIn: (assignmentId: string, student: string) => Promise<void>;
  createServiceRequest: (input: { title: string; who: string; priority: "High" | "Normal" | "Low" }) => Promise<void>;
  updateServiceRequestStatus: (id: string, status: "New" | "In progress" | "Completed") => Promise<void>;
  deleteServiceRequest: (id: string) => Promise<void>;
  addChecklistItem: (input: { title: string; detail: string; due: string }) => Promise<void>;
  toggleChecklistItem: (id: string, done: boolean) => Promise<void>;
  updateReviewStatus: (id: string, status: "pending" | "approved" | "rejected") => Promise<void>;
  sendParentMessage: (input: { topic: string; message: string }) => Promise<void>;
  addAppointment: (input: { time: string; name: string; detail: string; tag: string }) => Promise<void>;
};

const LiveDataContext = createContext<LiveContextValue | null>(null);

export function LiveDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<LiveDataState>(emptyState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [liveStatus, setLiveStatus] = useState<LiveStatus>("idle");
  const [authTick, setAuthTick] = useState(0);
  const refreshTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onAuth = () => setAuthTick((n) => n + 1);
    window.addEventListener("vp-auth-change", onAuth);
    window.addEventListener("storage", onAuth);
    return () => {
      window.removeEventListener("vp-auth-change", onAuth);
      window.removeEventListener("storage", onAuth);
    };
  }, []);

  const fetchBootstrap = useCallback(async (showLoader = false) => {
    const token = getToken();
    if (!token) {
      setData(emptyState);
      setError("");
      setLoading(false);
      setLiveStatus("idle");
      return;
    }
    if (showLoader) setLoading(true);
    try {
      const payload = await apiFetch<LiveDataState>("/api/bootstrap");
      const students = (payload.students || []).map((s) => ({
        ...s,
        attendance: s.attendancePct ?? s.attendance ?? 0,
      }));
      setData({ ...emptyState, ...payload, students });
      setError("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load data from server.";
      setError(msg);
      if ((err as { status?: number })?.status === 401) {
        signOut();
      }
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  // Load data & subscribe to real-time SSE stream whenever signed in
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setData(emptyState);
      setLiveStatus("idle");
      setError("");
      return;
    }

    void fetchBootstrap(true);

    let closed = false;
    let es: EventSource | null = null;
    let retryTimeout: number | null = null;

    const connect = () => {
      if (closed) return;
      const currentToken = getToken();
      if (!currentToken) return;
      setLiveStatus("connecting");
      es = new EventSource(apiUrl(`/api/events?token=${encodeURIComponent(currentToken)}`));

      es.addEventListener("connected", () => {
        if (!closed) setLiveStatus("live");
      });

      es.addEventListener("data-changed", () => {
        if (closed) return;
        if (refreshTimerRef.current) window.clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = window.setTimeout(() => {
          void fetchBootstrap(false);
        }, 120);
      });

      es.onerror = () => {
        if (closed) return;
        setLiveStatus("offline");
        es?.close();
        es = null;
        retryTimeout = window.setTimeout(connect, 3500);
      };
    };

    connect();

    return () => {
      closed = true;
      if (refreshTimerRef.current) window.clearTimeout(refreshTimerRef.current);
      if (retryTimeout) window.clearTimeout(retryTimeout);
      es?.close();
    };
  }, [authTick, fetchBootstrap]);

  const currentStudent = useMemo(() => {
    const session = getSession();
    const targetId = session?.studentId || data.user?.studentId || "VP-240184";
    return data.students.find((s) => s.studentId === targetId || s.id === targetId) ?? data.students[0];
  }, [data.students, data.user?.studentId, authTick]);

  const createNotice = useCallback(
    async (input: { tag: string; title: string; body: string; audience?: RoleId[] }) => {
      await apiFetch("/api/notices", { method: "POST", body: JSON.stringify(input) });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const deleteNotice = useCallback(
    async (id: string) => {
      await apiFetch(`/api/notices/${encodeURIComponent(id)}`, { method: "DELETE" });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const recordAttendance = useCallback(
    async (input: {
      classId: string;
      date: string;
      entries: { studentId: string; name: string; present: boolean }[];
    }) => {
      await apiFetch("/api/attendance", { method: "POST", body: JSON.stringify(input) });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const updateFeeStatus = useCallback(
    async (id: string, status: "Paid" | "Pending" | "Overdue") => {
      await apiFetch(`/api/fees/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const addClassFiles = useCallback(
    async (classId: string, files: File[]) => {
      const form = new FormData();
      form.append("classId", classId);
      for (const f of files) form.append("files", f);
      await apiFetch("/api/files", { method: "POST", body: form });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const removeClassFile = useCallback(
    async (id: string) => {
      await apiFetch(`/api/files/${encodeURIComponent(id)}`, { method: "DELETE" });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const createAssignment = useCallback(
    async (input: {
      classId: string;
      title: string;
      instructions: string;
      dueAt: number;
      attachments: File[];
    }) => {
      const form = new FormData();
      form.append("classId", input.classId);
      form.append("title", input.title);
      form.append("instructions", input.instructions);
      form.append("dueAt", String(input.dueAt));
      for (const f of input.attachments) form.append("attachments", f);
      await apiFetch("/api/assignments", { method: "POST", body: form });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const removeAssignment = useCallback(
    async (id: string) => {
      await apiFetch(`/api/assignments/${encodeURIComponent(id)}`, { method: "DELETE" });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const handIn = useCallback(
    async (assignmentId: string, student: string, files: File[]) => {
      const form = new FormData();
      form.append("student", student);
      for (const f of files) form.append("files", f);
      await apiFetch(`/api/assignments/${encodeURIComponent(assignmentId)}/submissions`, {
        method: "POST",
        body: form,
      });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const undoHandIn = useCallback(
    async (assignmentId: string, student: string) => {
      await apiFetch(
        `/api/assignments/${encodeURIComponent(assignmentId)}/submissions?student=${encodeURIComponent(student)}`,
        { method: "DELETE" },
      );
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const createServiceRequest = useCallback(
    async (input: { title: string; who: string; priority: "High" | "Normal" | "Low" }) => {
      await apiFetch("/api/requests", { method: "POST", body: JSON.stringify(input) });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const updateServiceRequestStatus = useCallback(
    async (id: string, status: "New" | "In progress" | "Completed") => {
      await apiFetch(`/api/requests/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const deleteServiceRequest = useCallback(
    async (id: string) => {
      await apiFetch(`/api/requests/${encodeURIComponent(id)}`, { method: "DELETE" });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const addChecklistItem = useCallback(
    async (input: { title: string; detail: string; due: string }) => {
      await apiFetch("/api/checklist", { method: "POST", body: JSON.stringify(input) });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const toggleChecklistItem = useCallback(
    async (id: string, done: boolean) => {
      await apiFetch(`/api/checklist/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ done }),
      });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const updateReviewStatus = useCallback(
    async (id: string, status: "pending" | "approved" | "rejected") => {
      await apiFetch(`/api/reviews/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const sendParentMessage = useCallback(
    async (input: { topic: string; message: string }) => {
      await apiFetch("/api/messages", { method: "POST", body: JSON.stringify(input) });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const addAppointment = useCallback(
    async (input: { time: string; name: string; detail: string; tag: string }) => {
      await apiFetch("/api/appointments", { method: "POST", body: JSON.stringify(input) });
      await fetchBootstrap(false);
    },
    [fetchBootstrap],
  );

  const value = useMemo<LiveContextValue>(
    () => ({
      ...data,
      loading,
      error,
      liveStatus,
      refresh: () => fetchBootstrap(false),
      currentStudent,
      createNotice,
      deleteNotice,
      recordAttendance,
      updateFeeStatus,
      addClassFiles,
      removeClassFile,
      createAssignment,
      removeAssignment,
      handIn,
      undoHandIn,
      createServiceRequest,
      updateServiceRequestStatus,
      deleteServiceRequest,
      addChecklistItem,
      toggleChecklistItem,
      updateReviewStatus,
      sendParentMessage,
      addAppointment,
    }),
    [
      data,
      loading,
      error,
      liveStatus,
      fetchBootstrap,
      currentStudent,
      createNotice,
      deleteNotice,
      recordAttendance,
      updateFeeStatus,
      addClassFiles,
      removeClassFile,
      createAssignment,
      removeAssignment,
      handIn,
      undoHandIn,
      createServiceRequest,
      updateServiceRequestStatus,
      deleteServiceRequest,
      addChecklistItem,
      toggleChecklistItem,
      updateReviewStatus,
      sendParentMessage,
      addAppointment,
    ],
  );

  return <LiveDataContext.Provider value={value}>{children}</LiveDataContext.Provider>;
}

export function useLiveData(): LiveContextValue {
  const ctx = useContext(LiveDataContext);
  if (!ctx) throw new Error("useLiveData must be used inside <LiveDataProvider>");
  return ctx;
}
