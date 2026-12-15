import { useState } from "react";
import { Link } from "react-router-dom";
import { teacherAttendance, teacherClasses, teacherReviews, teacherSchedule } from "../data/portals";
import { CodeBadge, CtaLink, Dialog, MetricCard, PageHead, Panel, PanelHeader, Pill, PrimaryButton, Progress } from "../components/ui";
import { GenericDirectory } from "./StudentPages";

export function TeacherDashboard() {
  const [createOpen, setCreateOpen] = useState(false);
  const [created, setCreated] = useState("");

  return (
    <div>
      <PageHead
        date="Monday, 7 December 2026"
        title="Good morning, Professor ✦"
        subtitle="Here’s your teaching overview for today."
        cta={<PrimaryButton onClick={() => setCreateOpen(true)}>+  Create assignment</PrimaryButton>}
      />
      <Dialog open={createOpen} title="Create assignment" onClose={() => setCreateOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            setCreated(`${data.get("title")} · ${data.get("klass")}`);
            setCreateOpen(false);
          }}
        >
          <label className="block text-sm">
            Title
            <input name="title" required className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" defaultValue="Lab report" />
          </label>
          <label className="block text-sm">
            Class
            <select name="klass" className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3">
              {teacherClasses.map((c) => (
                <option key={c.id}>{c.title}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Due date
            <input name="due" type="date" className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" defaultValue="2026-05-14" />
          </label>
          <PrimaryButton type="submit" className="w-full">Save assignment</PrimaryButton>
        </form>
      </Dialog>
      {created ? <p className="mb-3 text-sm text-emerald-700">Saved sample assignment: {created}. This demo does not write to a live gradebook.</p> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="My students"
          value="124"
          suffix={<span className="mb-1 text-sm text-vp-muted">Across 3 subjects</span>}
          icon={<UsersIcon />}
          extra={
            <div className="mt-3 flex items-center gap-1 text-xs">
              {["JS", "RK", "+2"].map((t) => (
                <span key={t} className="grid h-7 w-7 place-items-center rounded-full bg-[#efe4d6] text-[10px] font-semibold">
                  {t}
                </span>
              ))}
              <span className="ml-2 text-vp-muted">Students this semester</span>
            </div>
          }
        />
        <MetricCard
          title="Average attendance"
          value="88%"
          suffix={<span className="mb-1 text-xs font-semibold text-emerald-600">↑ 2.4%</span>}
          icon={<ClockIcon />}
          iconTone="peach"
          extra={
            <div className="mt-4">
              <Progress value={88} />
            </div>
          }
          footer="Across all your classes"
        />
        <MetricCard
          title="Pending reviews"
          value="18"
          suffix={<span className="mb-1 text-xs text-orange-600">Need your attention</span>}
          icon={<FileIcon />}
          iconTone="lilac"
          extra={
            <div className="mt-3 flex gap-3 text-xs text-vp-muted">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-orange-400" /> Assignments 12
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-violet-400" /> Quizzes 6
              </span>
            </div>
          }
        />
        <MetricCard
          title="Classes today"
          value="03"
          suffix={<span className="mb-1 text-sm text-vp-muted">1 completed</span>}
          icon={<GridIcon />}
          iconTone="lilac"
          extra={
            <div className="mt-3 flex items-center gap-2 text-xs text-vp-muted">
              <span className="flex gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="h-2 w-2 rounded-full bg-orange-400" />
                <span className="h-2 w-2 rounded-full bg-sky-400" />
              </span>
              Next class at 11:30 AM
            </div>
          }
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_0.95fr]">
        <Panel>
          <PanelHeader kicker="Your teaching load" title="My classes" action={<CtaLink to="/teacher/students">View students →</CtaLink>} />
          <div className="space-y-4">
            {teacherClasses.map((c) => (
              <div key={c.id} className="flex items-start gap-3 border-b border-vp-line pb-4 last:border-0">
                <CodeBadge code={c.code} tone={c.code === "OS" ? "peach" : c.code === "ES" ? "mint" : "sky"} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{c.title}</p>
                    <span className="text-sm text-vp-muted">{c.id}</span>
                  </div>
                  <p className="text-xs text-vp-muted">{c.dept}</p>
                  <p className="mt-1 text-xs text-vp-muted">{c.meta}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <PanelHeader kicker="Monday, 7 Dec" title="Today’s schedule" />
          <ol className="space-y-5">
            {teacherSchedule.map((slot) => (
              <li key={slot.time} className="flex gap-4">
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
              {teacherAttendance.map((r) => (
                <tr key={r.className} className="border-t border-vp-line">
                  <td className="py-3">
                    <p className="font-semibold">{r.className}</p>
                    <p className="text-xs text-vp-muted">{r.sub}</p>
                  </td>
                  <td>{r.date}</td>
                  <td>{r.present}</td>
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
            {teacherReviews.map((r) => (
              <div key={r.title} className="flex items-center gap-3">
                <CodeBadge code={r.code} tone={r.code === "OS" ? "peach" : r.code === "ES" ? "mint" : "sky"} />
                <div className="flex-1">
                  <p className="font-semibold">{r.title}</p>
                  <p className="text-xs text-vp-muted">{r.sub}</p>
                </div>
                <span className="text-sm text-vp-muted">{r.count} to review</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <p className="mt-4 text-xs text-vp-muted">© 2025 Vidyālankar Polytechnic · Need help? Contact faculty support</p>
    </div>
  );
}

export function TeacherClasses() {
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">My classes</h1>
      <div className="space-y-3">
        {teacherClasses.map((c) => (
          <Panel key={c.id}>
            <div className="flex items-start gap-3">
              <CodeBadge code={c.code} />
              <div>
                <p className="font-semibold">{c.title}</p>
                <p className="text-sm text-vp-muted">{c.dept}</p>
                <p className="text-sm text-vp-muted">{c.meta}</p>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}

export function TeacherAttendance() {
  const [date, setDate] = useState("today");
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">Attendance register</h1>
      <label className="mb-4 block text-sm">
        Date range
        <select value={date} onChange={(e) => setDate(e.target.value)} className="ml-2 h-10 rounded-xl border border-vp-line bg-white px-3">
          <option value="today">Today</option>
          <option value="yesterday">Yesterday</option>
          <option value="week">This week</option>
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
            {teacherAttendance.map((r) => (
              <tr key={r.className} className="border-t border-vp-line">
                <td className="py-3">
                  {r.className}
                  <p className="text-xs text-vp-muted">{r.sub}</p>
                </td>
                <td>{date === "yesterday" ? "Yesterday" : r.date}</td>
                <td>{r.present}</td>
                <td className="font-semibold text-emerald-700">{r.pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

export function TeacherAssignments() {
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">Assignments</h1>
      <div className="space-y-3">
        {teacherReviews.map((r) => (
          <Panel key={r.title} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CodeBadge code={r.code} />
              <div>
                <p className="font-semibold">{r.title}</p>
                <p className="text-sm text-vp-muted">{r.sub}</p>
              </div>
            </div>
            <span className="text-sm text-vp-muted">{r.count} to review</span>
          </Panel>
        ))}
      </div>
    </div>
  );
}

export function TeacherStudents() {
  return <GenericDirectory title="Students" subtitle="124 students across 3 subjects this semester." />;
}

export function TeacherNotices() {
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">Notices</h1>
      <Panel>
        <p className="font-semibold">Faculty meeting · Friday</p>
        <p className="text-sm text-vp-muted">Department briefing for Semester 4 labs. Sample notice for this dashboard.</p>
      </Panel>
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
