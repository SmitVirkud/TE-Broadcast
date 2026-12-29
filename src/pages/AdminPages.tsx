import { useMemo, useState, type FormEvent } from "react";
import { useLiveData } from "../data/liveStore";
import { CodeBadge, CtaLink, Dialog, EmptyState, FeeTrend, FilterBar, MetricCard, MiniBars, PageHead, Panel, PanelHeader, Pill, PrimaryButton, Progress, SparkArea, TextLink } from "../components/ui";
import type { RoleId } from "../data/portals";

const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function ParentDashboard() {
  const { currentStudent, subjects, sendParentMessage } = useLiveData();
  const [contactOpen, setContactOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const student = currentStudent;
  const gpa = student?.gpa ?? 3.74;
  const gpaDelta = student?.gpaDelta ?? 0.18;
  const attendancePct = student?.attendancePct ?? 86;
  const feeStatus = student?.feeStatus ?? "Paid";
  const gpaSpark = student?.gpaTrend?.length ? student.gpaTrend : [{ m: "Now", v: gpa }];

  const onContact = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSending(true);
    try {
      await sendParentMessage({
        topic: String(form.get("topic") || "Attendance"),
        message: String(form.get("message") || ""),
      });
      setSent(true);
      setContactOpen(false);
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHead
        title="Welcome back, Parent ✦"
        subtitle={`Here’s the latest on ${student?.name.split(" ")[0] ?? "your ward"}’s learning and campus life.`}
        cta={<PrimaryButton onClick={() => setContactOpen(true)}>✉  Contact the college</PrimaryButton>}
      />
      <Dialog open={contactOpen} title="Contact the college" onClose={() => setContactOpen(false)}>
        <form className="space-y-3" onSubmit={(e) => void onContact(e)}>
          <label className="block text-sm">
            Topic
            <select name="topic" className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" defaultValue="Attendance">
              <option>Attendance</option>
              <option>Fees</option>
              <option>Academic progress</option>
            </select>
          </label>
          <label className="block text-sm">
            Message
            <textarea name="message" className="mt-1 h-24 w-full rounded-xl border border-vp-line p-3" required defaultValue="Please share the latest attendance update." />
          </label>
          <PrimaryButton type="submit" disabled={sending} className="w-full">
            {sending ? "Sending…" : "Send message"}
          </PrimaryButton>
        </form>
      </Dialog>
      {sent ? <p className="mb-3 text-sm text-emerald-700">Message saved to MongoDB. The college office can review it now.</p> : null}
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vp-muted">
        {student?.name.split(" ").map((p) => p[0]).join("").slice(0, 2) ?? "JS"} · Student profile
      </p>
      <h2 className="mt-1 text-lg font-semibold">{student?.name ?? "Jay Student"}</h2>
      <p className="text-sm text-vp-muted">
        {student?.programme ?? "Electronics and Computer Engineering"} · Semester {student?.sem ?? 4} · Student ID {student?.studentId ?? "VP-240184"}
      </p>
      <p className="mb-4 text-sm text-vp-muted">{student?.status ?? "Enrolled"}</p>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Attendance"
          value={`${attendancePct}%`}
          suffix={<Pill tone={attendancePct >= 75 ? "green" : "red"}>{attendancePct >= 75 ? "Good standing" : "Below 75%"}</Pill>}
          icon={<ClockIcon />}
          extra={
            <div className="mt-3">
              <Progress value={attendancePct} />
            </div>
          }
          footer="Compared to 75% minimum requirement"
        />
        <MetricCard
          title="Current GPA"
          value={gpa.toFixed(2)}
          suffix={<span className="mb-1 text-sm text-vp-muted">/ 4.0</span>}
          icon={<SparkIcon />}
          iconTone="peach"
          extra={
            <div className="mt-2 flex items-center justify-between">
              <SparkArea data={gpaSpark} />
              <span className="text-xs font-semibold text-orange-500">↑ {gpaDelta.toFixed(2)}</span>
            </div>
          }
          footer="Improved since last semester"
        />
        <MetricCard
          title="Fee status"
          value={<span className={`text-[28px] ${feeStatus === "Paid" ? "text-emerald-700" : "text-orange-600"}`}>{feeStatus}</span>}
          suffix={<Pill tone={feeStatus === "Paid" ? "green" : "orange"}>{feeStatus === "Paid" ? "Up to date" : "Pending"}</Pill>}
          icon={<CardIcon />}
          iconTone="sky"
          extra={
            <div className="mt-3 flex justify-between text-xs text-vp-muted">
              <span>Next payment due</span>
              <span>{student?.nextPaymentDue ?? "—"}</span>
            </div>
          }
          footer={`Tuition · Semester ${student?.sem ?? 4}`}
        />
        <MetricCard
          title="Subjects"
          value={String(subjects.length).padStart(2, "0")}
          suffix={<span className="mb-1 text-xs text-vp-muted">This semester</span>}
          icon={<BookIcon />}
          iconTone="lilac"
          extra={<p className="mt-3 text-sm font-medium">{subjects.map((s) => s.code).join(" · ")}</p>}
          footer={`${student?.programme ?? "EC"} · Semester ${student?.sem ?? 4}`}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_0.9fr]">
        <Panel>
          <PanelHeader kicker={`Semester ${student?.sem ?? 4}`} title="Academic progress" right={<span className="text-sm text-vp-muted">{student?.academicYear ?? "2026–27"}</span>} />
          <div className="space-y-5">
            {subjects.map((c) => (
              <div key={c.id}>
                <p className={`text-xs font-bold ${c.code === "OS" ? "text-orange-500" : c.code === "ES" ? "text-emerald-600" : "text-sky-600"}`}>
                  {c.code}
                </p>
                <p className="font-semibold">{c.title}</p>
                <p className="text-sm text-vp-muted">{c.faculty}</p>
                <p className="font-serif text-2xl">{c.gpa}</p>
                <p className={`text-sm font-medium ${c.code === "OS" ? "text-emerald-700" : c.code === "ES" ? "text-orange-600" : "text-sky-700"}`}>
                  Course progress {c.progress}%
                </p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <PanelHeader kicker="This semester" title="Attendance overview" right={<span className="font-semibold text-vp-green">{attendancePct}%</span>} />
          <p className="text-sm">
            <span className="font-semibold">{attendancePct}%</span> Overall
          </p>
          <p className="mt-2 text-sm text-vp-muted">
            Present {student?.classesPresent ?? 0} · Absent {student?.classesAbsent ?? 0} · Classes held {student?.classesHeld ?? 0}
          </p>
          <p className="mt-4 font-semibold text-vp-ink">{attendancePct >= 75 ? "✓  On track" : "⚠ Attention needed"}</p>
          <p className="text-sm text-vp-muted">
            {attendancePct >= 75 ? "Meeting the attendance requirement." : "Below the 75% attendance requirement."}
          </p>
        </Panel>
      </div>
    </div>
  );
}

export function ParentProgress() {
  const { subjects } = useLiveData();
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">Academic progress</h1>
      <div className="space-y-3">
        {subjects.map((c) => (
          <Panel key={c.id}>
            <p className="font-semibold">{c.title}</p>
            <p className="text-sm text-vp-muted">{c.faculty} · Grade {c.gpa}</p>
            <div className="mt-2">
              <Progress value={c.progress} />
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}

export function HodDashboard() {
  const { subjects, faculty, scheduleSlots, reviews, metrics } = useLiveData();
  const [range, setRange] = useState("semester");
  const schedule = useMemo(() => scheduleSlots.filter((s) => s.audience === "teacher"), [scheduleSlots]);
  const pendingReviews = reviews.filter((r) => r.kind === "hod_review" && r.status === "pending").length;
  const facultyBars = metrics.facultyBars ?? [
    { n: "P1", v: 6 },
    { n: "P2", v: 8 },
    { n: "P3", v: 5 },
    { n: "P4", v: 9 },
    { n: "P5", v: 7 },
  ];

  return (
    <div>
      <PageHead
        date={new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        title="Good morning, Department Head ✦"
        subtitle="A live snapshot of your department’s people, progress, and priorities."
        cta={<PrimaryButton onClick={() => window.print()}>Department report</PrimaryButton>}
      />
      <div className="mb-4">
        <label className="text-sm text-vp-muted">
          Period
          <select value={range} onChange={(e) => setRange(e.target.value)} className="ml-2 h-10 rounded-xl border border-vp-line bg-white px-3" aria-label="Reporting period">
            <option value="week">This week</option>
            <option value="semester">This semester</option>
            <option value="year">Academic year</option>
          </select>
        </label>
      </div>
      <Panel className="mb-4 flex flex-wrap items-center justify-between gap-3 bg-[#f7fbf7]">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e3f3e5] font-bold text-vp-green">EC</span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vp-muted">Your department</p>
            <p className="font-semibold">Electronics and Computer Engineering</p>
            <p className="text-sm text-vp-muted">Semester 4 overview · Academic year 2026–27</p>
          </div>
        </div>
        <Pill>Department active</Pill>
      </Panel>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Enrolled students"
          value={String(metrics.deptEnrolled ?? 486)}
          suffix={<span className="mb-1 text-xs font-semibold text-emerald-600">↑ 4.2%</span>}
          icon={<UsersIcon />}
          extra={<div className="mt-3"><Progress value={78} /></div>}
          footer={`Across ${metrics.deptSections ?? 12} class sections`}
          action={<CtaLink to="/hod/progress">View →</CtaLink>}
        />
        <MetricCard
          title="Faculty members"
          value={String(metrics.deptFaculty ?? faculty.length)}
          suffix={<span className="mb-1 text-xs text-vp-muted">3 programs</span>}
          icon={<UsersIcon />}
          iconTone="peach"
          extra={<MiniBars data={facultyBars} />}
          footer="Teaching staff this term"
          action={<CtaLink to="/hod/faculty">View →</CtaLink>}
        />
        <MetricCard
          title="Average attendance"
          value={`${metrics.deptAttendance ?? 88}%`}
          suffix={<span className="mb-1 text-xs font-semibold text-emerald-600">↑ 2.4%</span>}
          icon={<ClockIcon />}
          extra={<div className="mt-3"><Progress value={metrics.deptAttendance ?? 88} /></div>}
          footer={`Department-wide · ${range === "year" ? "academic year" : range === "week" ? "this week" : "this semester"}`}
        />
        <MetricCard
          title="Pending reviews"
          value={String(pendingReviews).padStart(2, "0")}
          suffix={<span className="mb-1 text-xs text-orange-600">Need attention</span>}
          icon={<FileIcon />}
          iconTone="lilac"
          extra={
            <div className="mt-3 flex gap-1">
              {Array.from({ length: Math.min(7, pendingReviews) }).map((_, i) => (
                <span key={i} className="h-1.5 w-5 rounded-full bg-violet-300" />
              ))}
            </div>
          }
          footer="Results and requests"
          action={<CtaLink to="/hod/reviews">Review →</CtaLink>}
        />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel>
          <PanelHeader kicker="Semester 4 · Department snapshot" title="Academic progress" right={<span className="text-sm text-vp-muted">2026–27</span>} />
          <div className="space-y-5">
            {subjects.map((c) => (
              <div key={c.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <CodeBadge code={c.code} tone={c.tone} />
                    <div>
                      <p className="font-semibold">{c.title}</p>
                      <p className="text-xs text-vp-muted">
                        {c.classesCount} classes · {c.studentsCount} students
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{c.avgScore}%</p>
                    <p className="text-xs text-vp-muted">Avg. score</p>
                  </div>
                </div>
                <div className="mt-2">
                  <Progress value={c.progress} color={c.tone === "peach" ? "bg-vp-green" : c.tone === "mint" ? "bg-orange-400" : "bg-sky-500"} />
                </div>
                <p className="mt-1 text-right text-xs text-vp-muted">{c.progress}%</p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <PanelHeader kicker="Teaching team" title="Faculty workload" right={<span className="text-sm text-vp-muted">{faculty.length} listed</span>} />
          <div className="space-y-5">
            {faculty.map((f) => (
              <div key={f.id}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#efe4d6] text-xs font-bold">{f.initials}</span>
                    <div>
                      <p className="font-semibold">{f.name}</p>
                      <p className="text-xs text-vp-muted">{f.subject}</p>
                    </div>
                  </div>
                  <p className="text-sm text-vp-muted">{f.classesCount} classes</p>
                </div>
                <div className="mt-2">
                  <Progress value={f.loadPct} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel>
          <PanelHeader kicker="This semester" title="Attendance overview" right={<span className="font-semibold text-vp-green">{metrics.deptAttendance ?? 88}%</span>} />
          <Progress value={metrics.deptAttendance ?? 88} />
          <p className="mt-3 text-sm text-vp-muted">Department-wide attendance synced live from MongoDB.</p>
        </Panel>
        <Panel>
          <PanelHeader kicker="Today" title="Department timetable" right={<span className="text-sm text-vp-muted">{schedule.length} classes</span>} />
          <ol className="space-y-3">
            {schedule.map((s) => (
              <li key={s.id} className="flex justify-between gap-3 text-sm">
                <span className="font-semibold">
                  {s.time} {s.meridian}
                </span>
                <span className="flex-1">{s.title}</span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </div>
  );
}

export function PrincipalDashboard() {
  const { programs, scheduleSlots, reviews, metrics } = useLiveData();
  const [tab, setTab] = useState("semester4");
  const schedule = useMemo(() => scheduleSlots.filter((s) => s.audience === "principal"), [scheduleSlots]);
  const pendingApprovals = reviews.filter((r) => r.kind === "principal_approval" && r.status === "pending").length;

  return (
    <div>
      <PageHead
        date={new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        title={
          <>
            <span className="text-orange-500">Good morning,</span> Principal ✦
          </>
        }
        subtitle="A live view of campus performance and priorities."
        cta={<PrimaryButton onClick={() => window.print()}>Executive overview</PrimaryButton>}
      />
      <Panel className="mb-4 flex flex-wrap items-center justify-between gap-3 bg-[#f7fbf7]">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e3f3e5] font-serif text-lg text-vp-green">VP</span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vp-muted">Institution overview</p>
            <p className="font-semibold">Vidyalankar Polytechnic</p>
            <p className="text-sm text-vp-muted">Academic year 2026–27 · All departments</p>
          </div>
        </div>
        <Pill>Campus active</Pill>
      </Panel>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total students" value={(metrics.totalStudents ?? 2846).toLocaleString("en-IN")} suffix={<span className="text-xs font-semibold text-emerald-600">↑ {metrics.studentsGrowth ?? "3.8%"}</span>} icon={<UsersIcon />} footer="Across all programs" />
        <MetricCard title="Faculty and staff" value={String(metrics.facultyAndStaff ?? 164)} suffix={<span className="text-xs text-vp-muted">{metrics.departments ?? 12} departments</span>} icon={<UsersIcon />} iconTone="peach" footer="Active teaching and support staff" />
        <MetricCard title="Average attendance" value={`${metrics.avgAttendance ?? 89}%`} suffix={<span className="text-xs font-semibold text-emerald-600">↑ {metrics.attendanceDelta ?? "1.6%"}</span>} icon={<ClockIcon />} extra={<div className="mt-3"><Progress value={metrics.avgAttendance ?? 89} /></div>} footer="Institution-wide this semester" />
        <MetricCard title="Items awaiting approval" value={String(pendingApprovals).padStart(2, "0")} suffix={<span className="text-xs text-orange-600">Needs review</span>} icon={<FileIcon />} iconTone="lilac" footer="Academic and administrative" action={<CtaLink to="/principal/approvals">Review →</CtaLink>} />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_0.9fr]">
        <Panel>
          <PanelHeader
            kicker="Institution-wide"
            title="Academic outcomes"
            right={
              <div className="flex rounded-full bg-[#f4f8f4] p-1 text-sm" role="tablist" aria-label="Semester">
                {["semester4", "year"].map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={tab === id}
                    className={`rounded-full px-3 py-1 ${tab === id ? "bg-white font-semibold shadow-sm" : "text-vp-muted"}`}
                    onClick={() => setTab(id)}
                  >
                    {id === "semester4" ? "Semester 4" : "Year"}
                  </button>
                ))}
              </div>
            }
          />
          <div className="space-y-5">
            {programs.map((p) => (
              <div key={p.id}>
                <div className="flex items-start justify-between">
                  <div className="flex gap-3">
                    <CodeBadge code={p.code} tone={p.tone} />
                    <div>
                      <p className="font-semibold">{p.title}</p>
                      <p className="text-xs text-vp-muted">Average result · {p.students} students</p>
                    </div>
                  </div>
                  <p className="font-semibold">{tab === "year" ? Math.min(99, p.result + 2) : p.result}%</p>
                </div>
                <div className="mt-2">
                  <Progress
                    value={tab === "year" ? Math.min(99, p.result + 2) : p.result}
                    color={p.tone === "green" ? "bg-vp-green" : p.tone === "orange" ? "bg-orange-400" : p.tone === "blue" ? "bg-sky-500" : "bg-violet-400"}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <PanelHeader kicker="Campus community" title="People snapshot" right={<span className="text-sm text-vp-muted">This semester</span>} />
          <ul className="space-y-4 text-sm">
            <li className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#e4f5e7] text-vp-green">
                  <UsersIcon />
                </span>
                <span>
                  <span className="block font-semibold">{(metrics.totalStudents ?? 2846).toLocaleString("en-IN")}</span>
                  Enrolled students
                </span>
              </span>
              <span className="text-emerald-700">+{metrics.studentsGrowth ?? "3.8%"}</span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#fbe8dc] text-orange-600">
                  <UsersIcon />
                </span>
                <span>
                  <span className="block font-semibold">{metrics.facultyMembers ?? 142}</span>
                  Faculty members
                </span>
              </span>
              <span className="text-vp-muted">{metrics.departments ?? 12} departments</span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#e4eef8] text-sky-700">
                  <FileIcon />
                </span>
                <span>
                  <span className="block font-semibold">{metrics.staffOnCampus ?? 22}</span>
                  Staff on campus
                </span>
              </span>
              <span className="text-vp-muted">Today</span>
            </li>
          </ul>
        </Panel>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel>
          <PanelHeader kicker="Campus operations" title="Operations overview" right={<span className="text-sm text-vp-muted">Current term</span>} />
          <p className="text-sm text-vp-muted">Live approvals, notices, and department reports connected to MongoDB.</p>
        </Panel>
        <Panel>
          <PanelHeader kicker="Today" title="Leadership schedule" right={<span className="text-sm text-vp-muted">{schedule.length} events</span>} />
          <ul className="space-y-3 text-sm">
            {schedule.map((s) => (
              <li key={s.id}>{s.time} {s.meridian} · {s.title}{s.detail ? ` · ${s.detail}` : ""}</li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

export function OfficeDashboard() {
  const {
    requests,
    checklist,
    feeTrend,
    appointments,
    metrics,
    createServiceRequest,
    updateServiceRequestStatus,
    toggleChecklistItem,
    addChecklistItem,
  } = useLiveData();
  const [priority, setPriority] = useState("all");
  const [open, setOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const rows = useMemo(
    () => requests.filter((r) => priority === "all" || r.priority.toLowerCase() === priority),
    [priority, requests],
  );
  const openCount = requests.filter((r) => r.status !== "Completed").length;

  const onCreateRequest = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSaving(true);
    try {
      await createServiceRequest({
        title: String(data.get("title") || ""),
        who: String(data.get("who") || ""),
        priority: String(data.get("priority") || "Normal") as "High" | "Normal" | "Low",
      });
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const onCreateTask = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSaving(true);
    try {
      await addChecklistItem({
        title: String(data.get("title") || ""),
        detail: String(data.get("detail") || ""),
        due: String(data.get("due") || "Due today"),
      });
      setTaskOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const cycleStatus = (status: "New" | "In progress" | "Completed") =>
    status === "New" ? "In progress" : status === "In progress" ? "Completed" : "New";

  return (
    <div>
      <PageHead
        date={new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        title="Good morning, Office Team ✦"
        subtitle="Your live overview of student services and campus administration."
        cta={<PrimaryButton onClick={() => setOpen(true)}>+  New service request</PrimaryButton>}
      />
      <Dialog open={open} title="New service request" onClose={() => setOpen(false)}>
        <form className="space-y-3" onSubmit={(e) => void onCreateRequest(e)}>
          <label className="block text-sm">
            Request
            <input name="title" required className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" placeholder="e.g. Bonafide certificate" />
          </label>
          <label className="block text-sm">
            Student
            <input name="who" required className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" placeholder="Name · ID" />
          </label>
          <label className="block text-sm">
            Priority
            <select name="priority" className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3">
              <option>Normal</option>
              <option>High</option>
              <option>Low</option>
            </select>
          </label>
          <PrimaryButton type="submit" disabled={saving} className="w-full">
            {saving ? "Saving…" : "Add to queue"}
          </PrimaryButton>
        </form>
      </Dialog>

      <Dialog open={taskOpen} title="Add checklist item" onClose={() => setTaskOpen(false)}>
        <form className="space-y-3" onSubmit={(e) => void onCreateTask(e)}>
          <label className="block text-sm">
            Task
            <input name="title" required className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" placeholder="e.g. Print exam hall tickets" />
          </label>
          <label className="block text-sm">
            Details
            <input name="detail" className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" placeholder="Department · count" />
          </label>
          <label className="block text-sm">
            Due
            <input name="due" className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" defaultValue="Due today" />
          </label>
          <PrimaryButton type="submit" disabled={saving} className="w-full">
            {saving ? "Adding…" : "Add task"}
          </PrimaryButton>
        </form>
      </Dialog>

      <Panel className="mb-4 flex flex-wrap items-center justify-between gap-3 bg-[#f7fbf7]">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e3f3e5] font-serif text-lg text-vp-green">VP</span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vp-muted">Administration office</p>
            <p className="font-semibold">Student Services & Records</p>
            <p className="text-sm text-vp-muted">Vidyalankar Polytechnic · Main campus</p>
          </div>
        </div>
        <Pill>Office open</Pill>
      </Panel>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Open service requests" value={String(openCount)} suffix={<span className="text-xs text-orange-600">{requests.length} total</span>} icon={<FileIcon />} iconTone="peach" footer="Student and faculty enquiries" />
        <MetricCard title="Applications to verify" value={String(metrics.officeApplications ?? 18)} suffix={<span className="text-xs font-semibold text-emerald-600">6 received today</span>} icon={<UsersIcon />} footer="Admissions and student records" />
        <MetricCard title="Fee receipts today" value={formatINR(metrics.officeReceiptsToday ?? 48500)} suffix={<span className="text-xs text-vp-muted">{metrics.officeReceiptCount ?? 31} receipts</span>} icon={<CardIcon />} iconTone="sky" footer="Payments recorded today" />
        <MetricCard title="Visitors expected" value={String(appointments.length)} suffix={<span className="text-xs text-vp-muted">{appointments[0] ? `Next at ${appointments[0].time}` : "None scheduled"}</span>} icon={<ClockIcon />} footer="Appointments scheduled today" />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_0.9fr]">
        <Panel className="overflow-x-auto">
          <PanelHeader kicker="Follow up today" title="Recent service requests" right={<span className="text-sm text-vp-muted">{openCount} open</span>} />
          <label className="mb-3 block text-sm text-vp-muted">
            Priority
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="ml-2 h-9 rounded-lg border border-vp-line bg-white px-2">
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="normal">Normal</option>
              <option value="low">Low</option>
            </select>
          </label>
          {rows.length === 0 ? (
            <EmptyState title="No requests in this priority" body="Choose All to see the live service queue." />
          ) : (
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-vp-muted">
                <tr>
                  <th className="pb-3 font-medium">Request</th>
                  <th className="pb-3 font-medium">Submitted</th>
                  <th className="pb-3 font-medium">Priority</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-vp-line">
                    <td className="py-3">
                      <p className="font-semibold">{r.title}</p>
                      <p className="text-xs text-vp-muted">{r.who}</p>
                    </td>
                    <td>{r.submitted}</td>
                    <td>
                      <Pill tone={r.priority === "High" ? "orange" : r.priority === "Low" ? "gray" : "green"}>{r.priority}</Pill>
                    </td>
                    <td>
                      <Pill tone={r.status === "New" ? "orange" : r.status === "Completed" ? "green" : "blue"}>{r.status}</Pill>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => void updateServiceRequestStatus(r.id, cycleStatus(r.status))}
                      >
                        <TextLink>Advance</TextLink>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
        <Panel>
          <PanelHeader
            kicker="Your checklist"
            title="Today’s priorities"
            right={
              <button type="button" onClick={() => setTaskOpen(true)} className="text-sm font-semibold text-vp-green hover:underline">
                + Add
              </button>
            }
          />
          <ul className="space-y-4">
            {checklist.map((t) => (
              <li key={t.id} className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() => void toggleChecklistItem(t.id, !t.done)}
                  className="mt-1 h-4 w-4 accent-vp-green"
                  aria-label={t.title}
                />
                <div className="flex-1">
                  <p className={`font-semibold ${t.done ? "text-vp-muted line-through" : ""}`}>{t.title}</p>
                  <p className="text-xs text-vp-muted">{t.detail}</p>
                </div>
                <span className={`text-xs ${t.done ? "text-emerald-600" : "text-orange-600"}`}>{t.done ? "Done" : t.due}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel>
          <PanelHeader kicker="Payments overview" title="Fee records" right={<span className="text-sm text-vp-muted">Current term</span>} />
          <p className="text-sm text-vp-muted">Collected this month</p>
          <p className="font-serif text-4xl">{formatINR(metrics.officeMonthCollected ?? 842600)}</p>
          <p className="mt-1 text-sm font-semibold text-emerald-600">↑ 8.3%</p>
          <FeeTrend data={feeTrend} />
        </Panel>
        <Panel>
          <PanelHeader kicker="Today" title="Upcoming appointments" right={<span className="text-sm text-vp-muted">{appointments.length} today</span>} />
          <ul className="space-y-4">
            {appointments.map((a) => (
              <li key={a.id} className="flex items-start justify-between gap-3 border-b border-vp-line pb-3 last:border-0">
                <div>
                  <p className="text-sm font-semibold">{a.time}</p>
                  <p className="font-semibold">{a.name}</p>
                  <p className="text-sm text-vp-muted">{a.detail}</p>
                </div>
                <Pill>{a.tag}</Pill>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

export function OfficeRequests() {
  const { requests, updateServiceRequestStatus, deleteServiceRequest } = useLiveData();
  const [q, setQ] = useState("");
  const rows = requests.filter((r) => r.title.toLowerCase().includes(q.toLowerCase()) || r.who.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">Service requests</h1>
      <FilterBar query={q} setQuery={setQ} placeholder="Search requests…" />
      {rows.length === 0 ? (
        <EmptyState title="No matching requests" body="Try another student name or request type." />
      ) : (
        <Panel>
          {rows.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-vp-line py-3 last:border-0">
              <div>
                <p className="font-semibold">{r.title}</p>
                <p className="text-sm text-vp-muted">{r.who} · {r.priority} priority</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={r.status}
                  onChange={(e) =>
                    void updateServiceRequestStatus(r.id, e.target.value as "New" | "In progress" | "Completed")
                  }
                  className="h-9 rounded-lg border border-vp-line bg-white px-2 text-xs font-medium"
                >
                  <option value="New">New</option>
                  <option value="In progress">In progress</option>
                  <option value="Completed">Completed</option>
                </select>
                <button
                  type="button"
                  onClick={() => void deleteServiceRequest(r.id)}
                  className="text-xs font-semibold text-rose-700 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </Panel>
      )}
    </div>
  );
}

export function HodFacultyPage() {
  const { faculty } = useLiveData();
  const [q, setQ] = useState("");
  const rows = faculty.filter(
    (f) => f.name.toLowerCase().includes(q.toLowerCase()) || f.subject.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div>
      <PageHead date="Faculty" title="Faculty directory" subtitle={`${faculty.length} live faculty records from MongoDB.`} />
      <FilterBar query={q} setQuery={setQ} placeholder="Search faculty…" />
      <div className="space-y-3">
        {rows.map((f) => (
          <Panel key={f.id} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#efe4d6] text-xs font-bold">{f.initials}</span>
              <div>
                <p className="font-semibold">{f.name}</p>
                <p className="text-sm text-vp-muted">{f.subject} · {f.department}</p>
              </div>
            </div>
            <span className="text-sm text-vp-muted">{f.classesCount} classes · {f.loadPct}% load</span>
          </Panel>
        ))}
      </div>
    </div>
  );
}

export function ParentAttendance() {
  const { currentStudent } = useLiveData();
  const pct = currentStudent?.attendancePct ?? 86;
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">Attendance</h1>
      <Panel>
        <p className="font-serif text-4xl">{pct}%</p>
        <p className="mt-2 text-sm text-vp-muted">
          Present {currentStudent?.classesPresent ?? 0} · Absent {currentStudent?.classesAbsent ?? 0} · Classes held {currentStudent?.classesHeld ?? 0}
        </p>
        <div className="mt-4">
          <Progress value={pct} />
        </div>
      </Panel>
    </div>
  );
}

export function ParentTimetable() {
  const { scheduleSlots } = useLiveData();
  const slots = scheduleSlots.filter((s) => s.audience === "student");
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">Timetable</h1>
      <Panel>
        {slots.map((s) => (
          <p key={s.id} className="border-b border-vp-line py-3 last:border-0">
            {s.time} {s.meridian} · {s.title} · {s.detail}
          </p>
        ))}
      </Panel>
    </div>
  );
}

export function LiveNoticesList({ audience }: { audience: RoleId }) {
  const { notices } = useLiveData();
  const [q, setQ] = useState("");
  const rows = notices
    .filter((n) => n.audience.length === 0 || n.audience.includes(audience))
    .filter((n) => n.title.toLowerCase().includes(q.toLowerCase()) || n.body.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageHead title="Notices" subtitle="Live notices synced from MongoDB." />
      <FilterBar query={q} setQuery={setQ} placeholder="Filter notices…" />
      {rows.length === 0 ? (
        <EmptyState title="No matching notices" body="Clear the search to view all notices." />
      ) : (
        <Panel>
          {rows.map((n) => (
            <article key={n.id} className="border-b border-vp-line py-3 last:border-0">
              <p className={`text-[11px] font-bold uppercase ${n.tagColor}`}>{n.tag}</p>
              <p className="font-semibold">{n.title}</p>
              <p className="text-sm text-vp-muted">{n.body}</p>
              <p className="mt-1 text-xs text-vp-muted">{n.when} · {n.createdBy}</p>
            </article>
          ))}
        </Panel>
      )}
    </div>
  );
}

export function LiveReviewsList({ kind, title }: { kind: "hod_review" | "principal_approval"; title: string }) {
  const { reviews, updateReviewStatus } = useLiveData();
  const items = reviews.filter((r) => r.kind === kind);
  return (
    <div>
      <PageHead title={title} subtitle="Approve or reject items directly in MongoDB." />
      <div className="space-y-3">
        {items.map((item) => (
          <Panel key={item.id} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">{item.title}</p>
              <p className="text-sm text-vp-muted">{item.subtitle}{item.count > 1 ? ` · ${item.count} items` : ""}</p>
            </div>
            <div className="flex items-center gap-2">
              <Pill tone={item.status === "approved" ? "green" : item.status === "rejected" ? "red" : "orange"}>
                {item.status}
              </Pill>
              {item.status === "pending" ? (
                <>
                  <button
                    type="button"
                    onClick={() => void updateReviewStatus(item.id, "approved")}
                    className="rounded-lg bg-vp-green px-3 py-1.5 text-xs font-semibold text-white hover:bg-vp-green-dark"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateReviewStatus(item.id, "rejected")}
                    className="rounded-lg border border-vp-line px-3 py-1.5 text-xs font-semibold text-rose-700 hover:border-rose-700"
                  >
                    Reject
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => void updateReviewStatus(item.id, "pending")}
                  className="text-xs font-semibold text-vp-muted hover:underline"
                >
                  Reopen
                </button>
              )}
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}

export function LiveAppointmentsList() {
  const { appointments, addAppointment } = useLiveData();
  const [open, setOpen] = useState(false);
  const onAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    await addAppointment({
      time: String(d.get("time") || ""),
      name: String(d.get("name") || ""),
      detail: String(d.get("detail") || ""),
      tag: String(d.get("tag") || "Student"),
    });
    setOpen(false);
  };
  return (
    <div>
      <PageHead
        title="Appointments"
        subtitle="Today’s scheduled visits stored in MongoDB."
        cta={<PrimaryButton onClick={() => setOpen(true)}>+ Add appointment</PrimaryButton>}
      />
      <Dialog open={open} title="Add appointment" onClose={() => setOpen(false)}>
        <form className="space-y-3" onSubmit={(e) => void onAdd(e)}>
          <label className="block text-sm">
            Time
            <input name="time" required className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" placeholder="e.g. 03:30 PM" />
          </label>
          <label className="block text-sm">
            Visitor name
            <input name="name" required className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" placeholder="Student or parent name" />
          </label>
          <label className="block text-sm">
            Purpose
            <input name="detail" className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" placeholder="e.g. Certificate collection" />
          </label>
          <label className="block text-sm">
            Tag
            <select name="tag" className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3">
              <option>Student</option>
              <option>Parent</option>
              <option>Office</option>
            </select>
          </label>
          <PrimaryButton type="submit" className="w-full">Save appointment</PrimaryButton>
        </form>
      </Dialog>
      <Panel>
        <ul className="space-y-3">
          {appointments.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 border-b border-vp-line pb-3 last:border-0">
              <div>
                <p className="font-semibold">{a.time} · {a.name}</p>
                <p className="text-sm text-vp-muted">{a.detail}</p>
              </div>
              <Pill>{a.tag}</Pill>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function LiveScheduleList({ audience }: { audience: RoleId }) {
  const { scheduleSlots } = useLiveData();
  const rows = scheduleSlots.filter((s) => s.audience === audience);
  return (
    <div>
      <PageHead title="Schedule" subtitle="Live schedule from MongoDB." />
      <Panel>
        <ul className="space-y-3">
          {rows.map((s) => (
            <li key={s.id} className="border-b border-vp-line pb-3 last:border-0">
              <p className="font-semibold">{s.time} {s.meridian} · {s.title}</p>
              <p className="text-sm text-vp-muted">{s.detail}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function LiveOperationsList() {
  const { metrics, reviews, requests } = useLiveData();
  const pendingApprovals = reviews.filter((r) => r.kind === "principal_approval" && r.status === "pending").length;
  const openRequests = requests.filter((r) => r.status !== "Completed").length;
  return (
    <div>
      <PageHead title="Operations" subtitle="Live campus summary from MongoDB." />
      <Panel>
        <ul className="space-y-3 text-sm">
          <li className="border-b border-vp-line pb-3">Campus active · Academic year 2026–27</li>
          <li className="border-b border-vp-line pb-3">{pendingApprovals} principal approvals awaiting action</li>
          <li className="border-b border-vp-line pb-3">{openRequests} open office service requests</li>
          <li>{metrics.staffOnCampus ?? 22} staff on campus today</li>
        </ul>
      </Panel>
    </div>
  );
}

export function SimpleList({ title, items }: { title: string; items: string[] }) {
  const [q, setQ] = useState("");
  const rows = items.filter((item) => item.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageHead title={title} subtitle="Live portal records." />
      <FilterBar query={q} setQuery={setQ} placeholder={`Filter ${title.toLowerCase()}…`} />
      {rows.length === 0 ? <EmptyState title="Nothing matches that filter" body="Clear the search to see records." /> : null}
      {rows.length ? (
        <Panel>
          <ul className="space-y-3">
            {rows.map((item) => (
              <li key={item} className="border-b border-vp-line pb-3 last:border-0">
                {item}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="8" />
    </svg>
  );
}
function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 16l5-5 4 3 7-8" />
    </svg>
  );
}
function CardIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="6" width="18" height="12" rx="2" />
    </svg>
  );
}
function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 5h14v16H6a2 2 0 01-2-2V5z" />
    </svg>
  );
}
function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="8" r="3" />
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
