import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useLiveData } from "../data/liveStore";
import { CtaLink, CodeBadge, EmptyState, FilterBar, MetricCard, PageHead, Panel, PanelHeader, Pill, Progress, QuoteCard, SparkArea } from "../components/ui";

const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function StudentDashboard() {
  const { currentStudent, subjects, scheduleSlots, notices } = useLiveData();
  const student = currentStudent;
  const studentNotices = useMemo(
    () => notices.filter((n) => n.audience.length === 0 || n.audience.includes("student")),
    [notices],
  );
  const schedule = useMemo(
    () => scheduleSlots.filter((s) => s.audience === "student"),
    [scheduleSlots],
  );
  const firstName = student?.name.split(" ")[0] ?? "Student";
  const attendancePct = student?.attendancePct ?? 86;
  const gpa = student?.gpa ?? 3.74;
  const gpaDelta = student?.gpaDelta ?? 0.18;
  const feeStatus = student?.feeStatus ?? "Paid";
  const gpaSpark = student?.gpaTrend?.length ? student.gpaTrend : [{ m: "Now", v: gpa }];

  return (
    <div>
      <PageHead
        date={new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        title={`Good morning, ${firstName} ✦`}
        subtitle="Here’s what’s happening with your studies today."
        cta={
          <Link
            to="/student/subjects"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-vp-green px-4 text-sm font-semibold text-white hover:bg-vp-green-dark"
          >
            +  View schedule
          </Link>
        }
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Attendance"
          value={`${attendancePct}%`}
          suffix={<span className="mb-1 text-xs font-semibold text-emerald-600">{attendancePct >= 75 ? "On track" : "Low"}</span>}
          icon={<Dot />}
          extra={
            <div className="mt-4">
              <Progress value={attendancePct} />
            </div>
          }
          footer={attendancePct >= 75 ? "Good standing · above 75% requirement" : "Below the 75% requirement"}
        />
        <MetricCard
          title="Current GPA"
          value={gpa.toFixed(2)}
          suffix={<span className="mb-1 text-sm text-vp-muted">/ 4.0</span>}
          icon={<Spark />}
          iconTone="peach"
          extra={
            <div className="mt-2 flex items-center justify-between">
              <SparkArea data={gpaSpark} />
              <span className="rounded-full bg-[#fbe8dc] px-2 py-0.5 text-xs font-semibold text-orange-600">↑ {gpaDelta.toFixed(2)}</span>
            </div>
          }
          footer={`Up ${gpaDelta.toFixed(2)} from last semester`}
        />
        <MetricCard
          title="Fee status"
          value={<span className={`text-[28px] ${feeStatus === "Paid" ? "text-emerald-700" : "text-orange-600"}`}>{feeStatus}</span>}
          suffix={<Pill tone={feeStatus === "Paid" ? "green" : "orange"}>{feeStatus === "Paid" ? "Up to date" : "Action needed"}</Pill>}
          icon={<CardIcon />}
          iconTone="sky"
          extra={
            <div className="mt-4 flex items-center justify-between text-xs text-vp-muted">
              <span>Next payment due</span>
              <span>{student?.nextPaymentDue ?? "—"}</span>
            </div>
          }
          footer={`Tuition · Semester ${student?.sem ?? 4}`}
        />
        <MetricCard
          title="Enrolled subjects"
          value={String(subjects.length).padStart(2, "0")}
          suffix={<span className="mb-1 text-xs text-vp-muted">This semester</span>}
          icon={<BookIcon />}
          iconTone="lilac"
          extra={
            <div className="mt-3 flex gap-1" aria-hidden>
              {subjects.map((s) => (
                <span key={s.id} className="h-1.5 w-6 rounded-full bg-[#c9b6e3]" />
              ))}
            </div>
          }
          footer={`Semester ${student?.sem ?? 4} · ${student?.branch ?? "Computer Engineering"}`}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_0.9fr]">
        <Panel>
          <PanelHeader
            kicker="Your learning"
            title="My Subjects"
            action={<CtaLink to="/student/subjects">View all →</CtaLink>}
          />
          <div className="space-y-4">
            {subjects.map((s) => (
              <div key={s.id} className="flex items-center gap-3">
                <CodeBadge code={s.code} tone={s.tone} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-vp-ink">{s.title}</p>
                    <p className="flex items-center gap-2 text-sm text-vp-muted">
                      {s.id}
                    </p>
                  </div>
                  <p className="text-xs text-vp-muted">
                    {s.faculty} · {s.venue}
                  </p>
                  <p className="mt-1 text-[11px] text-vp-muted">Subject progress</p>
                  <div className="mt-1">
                    <Progress
                      value={s.progress}
                      color={s.tone === "peach" ? "bg-vp-green" : s.tone === "mint" ? "bg-orange-400" : "bg-sky-500"}
                    />
                  </div>
                </div>
                <span className="w-10 text-right text-sm text-vp-muted">{s.progress}%</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <PanelHeader kicker="Today" title="Today’s schedule" right={<span className="text-vp-muted">···</span>} />
          <ol className="space-y-5">
            {schedule.map((slot) => (
              <li key={slot.id} className="flex gap-4">
                <div className="w-14 shrink-0">
                  <p className="text-sm font-semibold">{slot.time}</p>
                  <p className="text-[11px] text-vp-muted">{slot.meridian}</p>
                </div>
                <span className={`mt-1.5 h-2 w-2 rounded-full ${slot.color}`} />
                <div className="min-w-0 flex-1 border-b border-vp-line pb-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">{slot.title}</p>
                      <p className="text-xs text-vp-muted">{slot.detail}</p>
                    </div>
                    {slot.status ? <Pill>{slot.status}</Pill> : null}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-2 text-right">
            <CtaLink to="/student/subjects">See full schedule →</CtaLink>
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_0.9fr]">
        <Panel>
          <PanelHeader kicker="Stay in the loop" title="Latest notices" action={<CtaLink to="/student/notices">See all →</CtaLink>} />
          <ul className="divide-y divide-vp-line">
            {studentNotices.slice(0, 4).map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-4 py-3">
                <div className="flex gap-2">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.tag === "EXAM" ? "bg-orange-400" : "bg-emerald-500"}`} />
                  <div>
                    <p className={`text-[11px] font-bold uppercase tracking-wide ${n.tagColor}`}>{n.tag}</p>
                    <p className="font-semibold">{n.title}</p>
                    <p className="text-sm text-vp-muted">{n.body}</p>
                  </div>
                </div>
                <p className="shrink-0 text-xs text-vp-muted">{n.when}</p>
              </li>
            ))}
          </ul>
        </Panel>
        <QuoteCard />
      </div>
    </div>
  );
}

export function StudentPayments() {
  const { fees, currentStudent, user, updateFeeStatus } = useLiveData();
  const canManage = user?.role === "office" || user?.role === "principal";
  const rows = canManage
    ? fees
    : fees.filter((f) => f.studentId === (currentStudent?.studentId ?? "VP-240184"));
  const allPaid = rows.length > 0 && rows.every((r) => r.status === "Paid");

  return (
    <div>
      <PageHead
        date="Payment Info"
        title="Fee status"
        subtitle={canManage ? "Live fee records across students from MongoDB." : allPaid ? "All fees for this semester are marked paid." : "Some fee items are pending."}
      />
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          title="Current status"
          value={<span className={`text-[28px] ${allPaid ? "text-emerald-700" : "text-orange-600"}`}>{allPaid ? "Paid" : "Pending"}</span>}
          icon={<CardIcon />}
          footer={allPaid ? "Up to date" : "Action required"}
        />
        <MetricCard
          title="Next payment due"
          value={<span className="text-[26px]">{currentStudent?.nextPaymentDue ?? "—"}</span>}
          icon={<CardIcon />}
          footer={`Tuition · Semester ${currentStudent?.sem ?? 4}`}
        />
        <MetricCard
          title="Records"
          value={String(rows.length).padStart(2, "0")}
          icon={<CardIcon />}
          footer="Live records from MongoDB"
        />
      </div>
      <Panel className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-vp-muted">
            <tr>
              {canManage ? <th className="pb-3 font-medium">Student ID</th> : null}
              <th className="pb-3 font-medium">Item</th>
              <th className="pb-3 font-medium">Amount</th>
              <th className="pb-3 font-medium">Due</th>
              <th className="pb-3 font-medium">Status</th>
              {canManage ? <th className="pb-3 font-medium" /> : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-vp-line">
                {canManage ? <td className="py-3 text-vp-muted">{r.studentId}</td> : null}
                <td className="py-3 font-medium">{r.item}</td>
                <td>{formatINR(r.amount)}</td>
                <td>{r.due}</td>
                <td>
                  <Pill tone={r.status === "Paid" ? "green" : r.status === "Overdue" ? "red" : "orange"}>
                    {r.status}
                  </Pill>
                </td>
                {canManage ? (
                  <td className="text-right">
                    <button
                      type="button"
                      className="text-xs font-semibold text-vp-green hover:underline"
                      onClick={() => void updateFeeStatus(r.id, r.status === "Paid" ? "Pending" : "Paid")}
                    >
                      Mark {r.status === "Paid" ? "Pending" : "Paid"}
                    </button>
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

export function StudentRegistration() {
  const { currentStudent } = useLiveData();
  const s = currentStudent;
  return (
    <div>
      <PageHead
        date="Registration"
        title="Student profile"
        subtitle={`${s?.programme ?? "Electronics and Computer Engineering"} · Semester ${s?.sem ?? 4}`}
      />
      <Panel>
        <dl className="grid gap-4 sm:grid-cols-2">
          {[
            ["Name", s?.name ?? "—"],
            ["Student ID", s?.studentId ?? "—"],
            ["Status", s?.status ?? "Enrolled"],
            ["Programme", s?.programme ?? "—"],
            ["Semester", String(s?.sem ?? 4)],
            ["Academic year", s?.academicYear ?? "2026–27"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs uppercase tracking-wide text-vp-muted">{k}</dt>
              <dd className="mt-1 font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  );
}

export function StudentNoticesPage() {
  const { notices } = useLiveData();
  const [q, setQ] = useState("");
  const rows = useMemo(
    () =>
      notices
        .filter((n) => n.audience.length === 0 || n.audience.includes("student"))
        .filter((n) => n.title.toLowerCase().includes(q.toLowerCase()) || n.tag.toLowerCase().includes(q.toLowerCase())),
    [notices, q],
  );
  return (
    <div>
      <PageHead date="Notice" title="Latest notices" subtitle="Real-time exam and campus updates from MongoDB." />
      <FilterBar query={q} setQuery={setQ} placeholder="Filter notices…" />
      {rows.length === 0 ? (
        <EmptyState title="No notices match that filter" body="Clear the search to see exam and campus updates." />
      ) : (
        <Panel>
          {rows.map((n) => (
            <article key={n.id} className="border-b border-vp-line py-4 last:border-0">
              <p className={`text-[11px] font-bold ${n.tagColor}`}>{n.tag}</p>
              <h2 className="font-semibold">{n.title}</h2>
              <p className="text-sm text-vp-muted">{n.body}</p>
              <p className="mt-1 text-xs text-vp-muted">{n.when} · {n.createdBy}</p>
            </article>
          ))}
        </Panel>
      )}
    </div>
  );
}

export function StudentResults() {
  const { currentStudent, subjects } = useLiveData();
  const gpa = currentStudent?.gpa ?? 3.74;
  const gpaDelta = currentStudent?.gpaDelta ?? 0.18;
  return (
    <div>
      <PageHead
        date="Result"
        title={`Current GPA ${gpa.toFixed(2)} / 4.0`}
        subtitle={`Improved ${gpaDelta.toFixed(2)} since last semester. Loaded live from MongoDB.`}
      />
      <Panel>
        <ul className="space-y-4">
          {subjects.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 border-b border-vp-line pb-3 last:border-0">
              <div>
                <p className="font-semibold">{s.title}</p>
                <p className="text-sm text-vp-muted">Course progress {s.progress}%</p>
              </div>
              <p className="font-serif text-2xl">{s.gpa}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function StudentAttendance() {
  const { currentStudent, subjects } = useLiveData();
  const pct = currentStudent?.attendancePct ?? 86;
  const present = currentStudent?.classesPresent ?? 0;
  const absent = currentStudent?.classesAbsent ?? 0;
  const held = currentStudent?.classesHeld ?? 0;

  return (
    <div>
      <PageHead
        date="Attendance"
        title={`${pct}% overall`}
        subtitle={`Present ${present} · Absent ${absent} · Classes held ${held}.`}
      />
      <Panel>
        <Progress value={pct} />
        <p className={`mt-3 text-sm ${pct >= 75 ? "text-emerald-700" : "text-rose-700"}`}>
          {pct >= 75 ? "On track · meeting the 75% attendance requirement." : "Below the 75% minimum attendance requirement."}
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="text-vp-muted">
              <tr>
                <th className="pb-2 font-medium">Subject</th>
                <th className="pb-2 font-medium">Present</th>
                <th className="pb-2 font-medium">Held</th>
                <th className="pb-2 font-medium">%</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((s) => {
                const spct = s.attendanceHeld > 0 ? Math.round((s.attendancePresent / s.attendanceHeld) * 100) : 0;
                return (
                  <tr key={s.id} className="border-t border-vp-line">
                    <td className="py-3">{s.title}</td>
                    <td className="py-3">{s.attendancePresent}</td>
                    <td className="py-3">{s.attendanceHeld}</td>
                    <td className="py-3">{spct}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

export function StudentSubjectsPage() {
  const { subjects, currentStudent } = useLiveData();
  const [q, setQ] = useState("");
  const rows = subjects.filter((s) => s.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageHead
        date="Subjects"
        title="My Subjects"
        subtitle={`Semester ${currentStudent?.sem ?? 4} · ${currentStudent?.branch ?? "Computer Engineering"}`}
      />
      <FilterBar query={q} setQuery={setQ} placeholder="Search subjects…" />
      <div className="space-y-3">
        {rows.map((s) => (
          <Panel key={s.id}>
            <div className="flex items-center gap-3">
              <CodeBadge code={s.code} tone={s.tone} />
              <div className="flex-1">
                <p className="font-semibold">{s.title}</p>
                <p className="text-sm text-vp-muted">
                  {s.faculty} · {s.venue} · {s.id}
                </p>
                <div className="mt-2">
                  <Progress value={s.progress} />
                </div>
              </div>
              <span>{s.progress}%</span>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}

export function GenericDirectory({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const { students } = useLiveData();
  const [q, setQ] = useState("");
  const [range, setRange] = useState("semester");
  const rows = students.filter(
    (s) => s.name.toLowerCase().includes(q.toLowerCase()) || s.id.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div>
      <PageHead date={title} title={title} subtitle={subtitle} />
      <FilterBar query={q} setQuery={setQ} placeholder="Search students…">
        <select
          value={range}
          onChange={(e) => setRange(e.target.value)}
          className="h-10 rounded-xl border border-vp-line bg-white px-3 text-sm"
          aria-label="Date range"
        >
          <option value="today">Today</option>
          <option value="week">This week</option>
          <option value="semester">This semester</option>
        </select>
      </FilterBar>
      {rows.length === 0 ? (
        <EmptyState title="No students found" body="Try a different name or ID." />
      ) : (
        <Panel className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-vp-muted">
              <tr>
                <th className="pb-3 font-medium">Student</th>
                <th className="pb-3 font-medium">ID</th>
                <th className="pb-3 font-medium">Branch</th>
                <th className="pb-3 font-medium">Sem</th>
                <th className="pb-3 font-medium">Attendance</th>
                <th className="pb-3 font-medium">GPA</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="border-t border-vp-line">
                  <td className="py-3 font-medium">{s.name}</td>
                  <td>{s.id}</td>
                  <td>{s.branch}</td>
                  <td>{s.sem}</td>
                  <td>{s.attendancePct}%</td>
                  <td>{s.gpa.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-vp-muted">Showing {rows.length} live student records from MongoDB ({range.replace("semester", "this semester")}).</p>
        </Panel>
      )}
    </div>
  );
}

function Dot() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </svg>
  );
}
function Spark() {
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
