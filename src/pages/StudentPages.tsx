import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  gpaSpark,
  sampleStudents,
  studentNotices,
  studentSchedule,
  studentSubjects,
} from "../data/portals";
import { CtaLink, CodeBadge, EmptyState, FilterBar, MetricCard, PageHead, Panel, PanelHeader, Pill, Progress, QuoteCard, SparkArea } from "../components/ui";

export function StudentDashboard() {
  return (
    <div>
      <PageHead
        date="Monday, December 7, 2026"
        title="Good morning, Jay ✦"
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
          value="86%"
          suffix={<span className="mb-1 text-xs font-semibold text-emerald-600">↑ 4.2%</span>}
          icon={<Dot />}
          extra={
            <div className="mt-4">
              <Progress value={86} />
            </div>
          }
          footer="Good standing · 3% above requirement"
        />
        <MetricCard
          title="Current GPA"
          value="3.74"
          suffix={<span className="mb-1 text-sm text-vp-muted">/ 4.0</span>}
          icon={<Spark />}
          iconTone="peach"
          extra={
            <div className="mt-2 flex items-center justify-between">
              <SparkArea data={gpaSpark} />
              <span className="rounded-full bg-[#fbe8dc] px-2 py-0.5 text-xs font-semibold text-orange-600">↑ 0.18</span>
            </div>
          }
          footer="Up 0.18 from last semester"
        />
        <MetricCard
          title="Fee status"
          value={<span className="text-[28px] text-emerald-700">Paid</span>}
          suffix={<Pill>Up to date</Pill>}
          icon={<CardIcon />}
          iconTone="sky"
          extra={
            <div className="mt-4 flex items-center justify-between text-xs text-vp-muted">
              <span>Next payment due</span>
              <span>01 Aug 2025</span>
            </div>
          }
          footer="Tuition · Semester 4"
        />
        <MetricCard
          title="Enrolled subjects"
          value="06"
          suffix={<span className="mb-1 text-xs text-vp-muted">This semester</span>}
          icon={<BookIcon />}
          iconTone="lilac"
          extra={
            <div className="mt-3 flex gap-1" aria-hidden>
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className="h-1.5 w-6 rounded-full bg-[#c9b6e3]" />
              ))}
            </div>
          }
          footer="Semester 4 · Computer Engineering"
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
            {studentSubjects.map((s) => (
              <div key={s.id} className="flex items-center gap-3">
                <CodeBadge code={s.code} tone={s.tone} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-vp-ink">{s.title}</p>
                    <p className="flex items-center gap-2 text-sm text-vp-muted">
                      {s.id}
                      <span aria-hidden>✎</span>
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
          <PanelHeader kicker="Monday · 12 May" title="Today’s schedule" right={<span className="text-vp-muted">···</span>} />
          <ol className="space-y-5">
            {studentSchedule.map((slot) => (
              <li key={slot.time} className="flex gap-4">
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
                    {"status" in slot && slot.status ? <Pill>{slot.status}</Pill> : null}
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
            {studentNotices.map((n) => (
              <li key={n.title} className="flex items-start justify-between gap-4 py-3">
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
  const rows = [
    { item: "Tuition · Semester 4", amount: "₹48,500", due: "01 Aug 2025", status: "Paid" },
    { item: "Exam fee · Mid-semester", amount: "₹1,200", due: "12 May 2026", status: "Paid" },
    { item: "Lab deposit", amount: "₹2,000", due: "—", status: "Paid" },
  ];
  return (
    <div>
      <PageHead date="Payment Info" title="Fee status" subtitle="Tuition for Semester 4 is marked paid and up to date." />
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard title="Current status" value={<span className="text-[28px] text-emerald-700">Paid</span>} icon={<CardIcon />} footer="Up to date" />
        <MetricCard title="Next payment due" value={<span className="text-[26px]">01 Aug 2025</span>} icon={<CardIcon />} footer="Tuition · Semester 4" />
        <MetricCard title="Receipts this term" value="03" icon={<CardIcon />} footer="Sample records for this dashboard" />
      </div>
      <Panel className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-vp-muted">
            <tr>
              <th className="pb-3 font-medium">Item</th>
              <th className="pb-3 font-medium">Amount</th>
              <th className="pb-3 font-medium">Due</th>
              <th className="pb-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.item} className="border-t border-vp-line">
                <td className="py-3 font-medium">{r.item}</td>
                <td>{r.amount}</td>
                <td>{r.due}</td>
                <td>
                  <Pill>{r.status}</Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

export function StudentRegistration() {
  return (
    <div>
      <PageHead date="Registration" title="Student profile" subtitle="Electronics and Computer Engineering · Semester 4" />
      <Panel>
        <dl className="grid gap-4 sm:grid-cols-2">
          {[
            ["Name", "Jay Student"],
            ["Student ID", "VP-240184"],
            ["Status", "Enrolled"],
            ["Programme", "Electronics and Computer Engineering"],
            ["Semester", "4"],
            ["Academic year", "2026–27"],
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
  const [q, setQ] = useState("");
  const rows = useMemo(
    () => studentNotices.filter((n) => n.title.toLowerCase().includes(q.toLowerCase()) || n.tag.toLowerCase().includes(q.toLowerCase())),
    [q],
  );
  return (
    <div>
      <PageHead date="Notice" title="Latest notices" subtitle="Exam and campus updates from the student portal." />
      <FilterBar query={q} setQuery={setQ} placeholder="Filter notices…" />
      {rows.length === 0 ? (
        <EmptyState title="No notices match that filter" body="Clear the search to see exam and campus updates." />
      ) : (
        <Panel>
          {rows.map((n) => (
            <article key={n.title} className="border-b border-vp-line py-4 last:border-0">
              <p className={`text-[11px] font-bold ${n.tagColor}`}>{n.tag}</p>
              <h2 className="font-semibold">{n.title}</h2>
              <p className="text-sm text-vp-muted">{n.body}</p>
              <p className="mt-1 text-xs text-vp-muted">{n.when}</p>
            </article>
          ))}
        </Panel>
      )}
    </div>
  );
}

export function StudentResults() {
  return (
    <div>
      <PageHead date="Result" title="Current GPA 3.74 / 4.0" subtitle="Improved 0.18 since last semester. Subject grades below are sample dashboard data." />
      <Panel>
        <ul className="space-y-4">
          {[
            { ...studentSubjects[0], gpa: "3.8" },
            { code: "ES", title: "Embedded System", gpa: "3.6", progress: 68 },
            { code: "IoT", title: "Internet of Things", gpa: "3.9", progress: 84 },
          ].map((s) => (
            <li key={s.code} className="flex items-center justify-between gap-3 border-b border-vp-line pb-3">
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
  return (
    <div>
      <PageHead date="Attendance" title="86% overall" subtitle="Present 112 · Absent 18 · Classes held 130. Above the 75% minimum requirement." />
      <Panel>
        <Progress value={86} />
        <p className="mt-3 text-sm text-emerald-700">On track · Jay is meeting the attendance requirement.</p>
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
              {[
                ["Operating System using Linux", "38", "42", "90%"],
                ["Embedded System", "32", "38", "84%"],
                ["Internet of Things", "42", "50", "84%"],
              ].map((r) => (
                <tr key={r[0]} className="border-t border-vp-line">
                  {r.map((c) => (
                    <td key={c} className="py-3">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

export function StudentSubjectsPage() {
  const [q, setQ] = useState("");
  const rows = studentSubjects.filter((s) => s.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageHead date="Subjects" title="My Subjects" subtitle="Semester 4 · Computer Engineering" />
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
  const [q, setQ] = useState("");
  const [range, setRange] = useState("semester");
  const rows = sampleStudents.filter(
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
                  <td>{s.attendance}%</td>
                  <td>{s.gpa}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-vp-muted">Showing sample students for {range.replace("semester", "this semester")}.</p>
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
