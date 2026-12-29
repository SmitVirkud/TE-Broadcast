import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useLiveData } from "../data/liveStore";
import { CodeBadge, CtaLink, Dialog, EmptyState, MetricCard, PageHead, Panel, PanelHeader, Pill, PrimaryButton, Progress } from "../components/ui";
import { GenericDirectory } from "./StudentPages";

export function TeacherDashboard() {
  const { subjects, scheduleSlots, attendance, assignments, submissions, reviews, students, createAssignment } = useLiveData();
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState("");
  const [formError, setFormError] = useState("");

  const schedule = useMemo(() => scheduleSlots.filter((s) => s.audience === "teacher"), [scheduleSlots]);
  const totalStudents = subjects.reduce((sum, c) => sum + c.studentsCount, 0) || students.length;
  const avgAttendance = attendance.length
    ? Math.round(attendance.reduce((sum, r) => sum + r.pct, 0) / attendance.length)
    : 88;
  const pendingReviewCount = reviews.filter((r) => r.kind === "hod_review" && r.status === "pending").length;
  const completedToday = schedule.filter((s) => s.status === "Completed").length;
  const nextSlot = schedule.find((s) => s.status === "Up next") ?? schedule[0];

  const onCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const title = String(data.get("title") || "").trim();
    const classId = String(data.get("klass") || subjects[0]?.id || "OS 204");
    const dueRaw = String(data.get("due") || "");
    const dueAt = dueRaw ? new Date(`${dueRaw}T17:00:00`).getTime() : Date.now() + 86_400_000 * 3;
    if (!title) {
      setFormError("Enter an assignment title.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await createAssignment({ classId, title, instructions: "", dueAt, attachments: [] });
      setCreated(`${title} · ${classId}`);
      setCreateOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save assignment.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHead
        date={new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        title="Good morning, Professor ✦"
        subtitle="Here’s your live teaching overview for today."
        cta={<PrimaryButton onClick={() => setCreateOpen(true)}>+  Create assignment</PrimaryButton>}
      />
      <Dialog open={createOpen} title="Create assignment" onClose={() => setCreateOpen(false)}>
        <form className="space-y-3" onSubmit={(e) => void onCreate(e)}>
          <label className="block text-sm">
            Title
            <input name="title" required className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" placeholder="e.g. Lab 4 report" />
          </label>
          <label className="block text-sm">
            Class
            <select name="klass" className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3">
              {subjects.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Due date
            <input
              name="due"
              type="date"
              className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3"
              defaultValue={new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10)}
            />
          </label>
          {formError ? <p className="text-sm text-rose-700">{formError}</p> : null}
          <PrimaryButton type="submit" disabled={saving} className="w-full">
            {saving ? "Saving to MongoDB…" : "Save assignment"}
          </PrimaryButton>
        </form>
      </Dialog>
      {created ? <p className="mb-3 text-sm text-emerald-700">Saved assignment to MongoDB: {created}.</p> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="My students"
          value={String(totalStudents)}
          suffix={<span className="mb-1 text-sm text-vp-muted">Across {subjects.length} subjects</span>}
          icon={<UsersIcon />}
          extra={
            <div className="mt-3 flex items-center gap-1 text-xs">
              {students.slice(0, 2).map((s) => (
                <span key={s.id} className="grid h-7 w-7 place-items-center rounded-full bg-[#efe4d6] text-[10px] font-semibold">
                  {s.name.split(" ").map((p) => p[0]).join("").slice(0, 2)}
                </span>
              ))}
              {students.length > 2 ? (
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#efe4d6] text-[10px] font-semibold">
                  +{students.length - 2}
                </span>
              ) : null}
              <span className="ml-2 text-vp-muted">Students this semester</span>
            </div>
          }
        />
        <MetricCard
          title="Average attendance"
          value={`${avgAttendance}%`}
          suffix={<span className="mb-1 text-xs font-semibold text-emerald-600">Live avg</span>}
          icon={<ClockIcon />}
          iconTone="peach"
          extra={
            <div className="mt-4">
              <Progress value={avgAttendance} />
            </div>
          }
          footer="Across recorded sessions"
        />
        <MetricCard
          title="Pending reviews"
          value={String(pendingReviewCount).padStart(2, "0")}
          suffix={<span className="mb-1 text-xs text-orange-600">Need your attention</span>}
          icon={<FileIcon />}
          iconTone="lilac"
          extra={
            <div className="mt-3 flex gap-3 text-xs text-vp-muted">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-orange-400" /> Assignments {assignments.length}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-violet-400" /> Hand-ins {submissions.length}
              </span>
            </div>
          }
        />
        <MetricCard
          title="Classes today"
          value={String(schedule.length).padStart(2, "0")}
          suffix={<span className="mb-1 text-sm text-vp-muted">{completedToday} completed</span>}
          icon={<GridIcon />}
          iconTone="lilac"
          extra={
            <div className="mt-3 flex items-center gap-2 text-xs text-vp-muted">
              <span className="flex gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="h-2 w-2 rounded-full bg-orange-400" />
                <span className="h-2 w-2 rounded-full bg-sky-400" />
              </span>
              {nextSlot ? `Next at ${nextSlot.time} ${nextSlot.meridian}` : "All done"}
            </div>
          }
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_0.95fr]">
        <Panel>
          <PanelHeader kicker="Your teaching load" title="My classes" action={<CtaLink to="/teacher/students">View students →</CtaLink>} />
          <div className="space-y-4">
            {subjects.map((c) => (
              <div key={c.id} className="flex items-start gap-3 border-b border-vp-line pb-4 last:border-0">
                <CodeBadge code={c.code} tone={c.tone} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{c.title}</p>
                    <span className="text-sm text-vp-muted">{c.id}</span>
                  </div>
                  <p className="text-xs text-vp-muted">{c.dept}</p>
                  <p className="mt-1 text-xs text-vp-muted">{c.studentsCount} students · {c.scheduleMeta}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <PanelHeader kicker="Today" title="Today’s schedule" />
          <ol className="space-y-5">
            {schedule.map((slot) => (
              <li key={slot.id} className="flex gap-4">
                <div className="w-14">
                  <p className="text-sm font-semibold">{slot.time}</p>
                  <p className="text-[11px] text-vp-muted">{slot.meridian}</p>
                </div>
                <span className={`mt-1.5 h-2 w-2 rounded-full ${slot.color}`} />
                <div className="flex-1 border-b border-vp-line pb-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">{slot.title}</p>
                      <p className="text-xs text-vp-muted">{slot.detail}</p>
                    </div>
                    {slot.status === "Completed" ? <Pill>Completed</Pill> : null}
                    {slot.status === "Up next" ? <Pill tone="orange">Up next</Pill> : null}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-2 text-right">
            <CtaLink to="/teacher/classes">View full schedule →</CtaLink>
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel className="overflow-x-auto">
          <PanelHeader kicker="Quick check-in" title="Recent attendance" action={<CtaLink to="/teacher/attendance">Open register →</CtaLink>} />
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="text-vp-muted">
              <tr>
                <th className="pb-3 font-medium">Class</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Present</th>
                <th className="pb-3 font-medium">Attendance</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {attendance.slice(0, 5).map((r) => (
                <tr key={r.id} className="border-t border-vp-line">
                  <td className="py-3">
                    <p className="font-semibold">{r.className}</p>
                    <p className="text-xs text-vp-muted">{r.sub}</p>
                  </td>
                  <td>{r.date}</td>
                  <td>{r.presentCount} / {r.totalCount}</td>
                  <td>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.pct >= 90 ? "bg-emerald-50 text-emerald-700" : "bg-orange-50 text-orange-700"}`}>
                      {r.pct}%
                    </span>
                  </td>
                  <td>
                    <Link to="/teacher/attendance" className="text-sm font-semibold text-vp-ink">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel>
          <PanelHeader kicker="Needs your attention" title="Assignment reviews" action={<CtaLink to="/teacher/assignments">View all →</CtaLink>} />
          <div className="space-y-4">
            {assignments.slice(0, 4).map((a) => {
              const subj = subjects.find((s) => s.id === a.classId);
              const subCount = submissions.filter((s) => s.assignmentId === a.id).length;
              return (
                <div key={a.id} className="flex items-center gap-3">
                  <CodeBadge code={subj?.code ?? "?"} tone={subj?.tone ?? "peach"} />
                  <div className="flex-1">
                    <p className="font-semibold">{a.title}</p>
                    <p className="text-xs text-vp-muted">{subj?.title ?? a.classId}</p>
                  </div>
                  <span className="text-sm text-vp-muted">{subCount} handed in</span>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
      <p className="mt-4 text-xs text-vp-muted">© 2026 Vidyālankar Polytechnic · Connected live to MongoDB</p>
    </div>
  );
}

export function TeacherClasses() {
  const { subjects } = useLiveData();
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">My classes</h1>
      <div className="space-y-3">
        {subjects.map((c) => (
          <Panel key={c.id}>
            <div className="flex items-start gap-3">
              <CodeBadge code={c.code} tone={c.tone} />
              <div>
                <p className="font-semibold">{c.title}</p>
                <p className="text-sm text-vp-muted">{c.dept}</p>
                <p className="text-sm text-vp-muted">{c.studentsCount} students · {c.scheduleMeta}</p>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}

export function TeacherAttendance() {
  const { attendance, subjects, students, recordAttendance } = useLiveData();
  const [classFilter, setClassFilter] = useState("all");
  const [markOpen, setMarkOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState(subjects[0]?.id ?? "OS 204");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [presentMap, setPresentMap] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const roster = useMemo(() => students.filter((s) => s.sem === 4), [students]);

  const openMarkModal = () => {
    const initial: Record<string, boolean> = {};
    for (const s of roster) initial[s.studentId] = true;
    setPresentMap(initial);
    setSelectedClass(subjects[0]?.id ?? "OS 204");
    setMarkOpen(true);
    setMessage("");
  };

  const rows = useMemo(
    () => attendance.filter((r) => classFilter === "all" || r.classId === classFilter),
    [attendance, classFilter],
  );

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await recordAttendance({
        classId: selectedClass,
        date,
        entries: roster.map((s) => ({
          studentId: s.studentId,
          name: s.name,
          present: presentMap[s.studentId] ?? true,
        })),
      });
      setMessage(`Attendance saved to MongoDB for ${selectedClass} (${date}).`);
      setMarkOpen(false);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHead
        title="Attendance register"
        subtitle="Record sessions directly into MongoDB — student dashboards update live."
        cta={<PrimaryButton onClick={openMarkModal}>+ Mark attendance</PrimaryButton>}
      />
      {message ? <p className="mb-3 text-sm text-emerald-700">{message}</p> : null}

      <Dialog open={markOpen} title="Mark attendance" onClose={() => setMarkOpen(false)}>
        <form className="space-y-3" onSubmit={(e) => void onSave(e)}>
          <label className="block text-sm">
            Class
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.title} ({s.id})</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3"
            />
          </label>
          <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-vp-line p-3">
            {roster.map((s) => (
              <label key={s.studentId} className="flex items-center justify-between text-sm">
                <span>{s.name} <span className="text-xs text-vp-muted">({s.studentId})</span></span>
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-vp-green"
                  checked={presentMap[s.studentId] ?? true}
                  onChange={(e) => setPresentMap((m) => ({ ...m, [s.studentId]: e.target.checked }))}
                />
              </label>
            ))}
          </div>
          <PrimaryButton type="submit" disabled={saving} className="w-full">
            {saving ? "Saving…" : "Save attendance"}
          </PrimaryButton>
        </form>
      </Dialog>

      <label className="mb-4 block text-sm">
        Class filter
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="ml-2 h-10 rounded-xl border border-vp-line bg-white px-3"
        >
          <option value="all">All classes</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.title}</option>
          ))}
        </select>
      </label>
      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="text-vp-muted">
            <tr>
              <th className="pb-3 font-medium">Class</th>
              <th className="pb-3 font-medium">Date</th>
              <th className="pb-3 font-medium">Present</th>
              <th className="pb-3 font-medium">Attendance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-vp-line">
                <td className="py-3">
                  {r.className}
                  <p className="text-xs text-vp-muted">{r.sub}</p>
                </td>
                <td>{r.date}</td>
                <td>{r.presentCount} / {r.totalCount}</td>
                <td className="font-semibold text-emerald-700">{r.pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

export function TeacherStudents() {
  const { students, subjects } = useLiveData();
  return <GenericDirectory title="Students" subtitle={`${students.length} live student records across ${subjects.length} subjects.`} />;
}

export function TeacherNotices() {
  const { notices, createNotice, deleteNotice } = useLiveData();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const title = String(form.get("title") || "").trim();
    const body = String(form.get("body") || "").trim();
    const tag = String(form.get("tag") || "CAMPUS");
    if (!title) {
      setError("Title is required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await createNotice({ tag, title, body, audience: [] });
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish notice.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHead
        title="Notices"
        subtitle="Publish notices to MongoDB — students, parents, and staff receive them live."
        cta={<PrimaryButton onClick={() => setOpen(true)}>+ Publish notice</PrimaryButton>}
      />
      <Dialog open={open} title="Publish notice" onClose={() => setOpen(false)}>
        <form className="space-y-3" onSubmit={(e) => void onSubmit(e)}>
          <label className="block text-sm">
            Category
            <select name="tag" className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3">
              <option value="CAMPUS">CAMPUS</option>
              <option value="EXAM">EXAM</option>
              <option value="FACULTY">FACULTY</option>
              <option value="URGENT">URGENT</option>
            </select>
          </label>
          <label className="block text-sm">
            Title
            <input name="title" required className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" placeholder="e.g. Lab practical rescheduled" />
          </label>
          <label className="block text-sm">
            Details
            <textarea name="body" rows={3} className="mt-1 w-full rounded-xl border border-vp-line p-3" placeholder="Notice message…" />
          </label>
          {error ? <p className="text-sm text-rose-700">{error}</p> : null}
          <PrimaryButton type="submit" disabled={saving} className="w-full">
            {saving ? "Publishing…" : "Publish notice"}
          </PrimaryButton>
        </form>
      </Dialog>

      {notices.length === 0 ? (
        <EmptyState title="No notices yet" body="Publish a notice above to broadcast it in real time." />
      ) : (
        <div className="space-y-3">
          {notices.map((n) => (
            <Panel key={n.id} className="flex items-start justify-between gap-4">
              <div>
                <p className={`text-[11px] font-bold uppercase ${n.tagColor}`}>{n.tag}</p>
                <p className="font-semibold">{n.title}</p>
                <p className="text-sm text-vp-muted">{n.body}</p>
                <p className="mt-1 text-xs text-vp-muted">{n.when} · {n.createdBy}</p>
              </div>
              <button
                type="button"
                className="shrink-0 text-xs font-semibold text-rose-700 hover:underline"
                onClick={() => {
                  if (window.confirm(`Delete notice "${n.title}"?`)) {
                    void deleteNotice(n.id);
                  }
                }}
              >
                Delete
              </button>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}

function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="8" r="3" />
      <path d="M4 19a5 5 0 0110 0" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </svg>
  );
}
function FileIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M7 3h8l5 5v13H7z" />
    </svg>
  );
}
function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </svg>
  );
}
