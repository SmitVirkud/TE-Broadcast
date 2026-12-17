import { useMemo, useState } from "react";
import {
  facultyBars,
  feeTrend,
  hodCourses,
  hodFaculty,
  officeChecklistSeed,
  officeRequests,
  parentCourses,
  principalPrograms,
  studentSchedule,
  teacherSchedule,
} from "../data/portals";
import { CodeBadge, CtaLink, Dialog, EmptyState, FeeTrend, FilterBar, MetricCard, MiniBars, PageHead, Panel, PanelHeader, Pill, PrimaryButton, Progress, SparkArea, TextLink } from "../components/ui";
import { gpaSpark } from "../data/portals";
import { GenericDirectory } from "./StudentPages";

export function ParentDashboard() {
  const [contactOpen, setContactOpen] = useState(false);
  const [sent, setSent] = useState(false);
  return (
    <div>
      <PageHead
        title="Welcome back, Parent ✦"
        subtitle="Here’s the latest on Jay’s learning and campus life."
        cta={<PrimaryButton onClick={() => setContactOpen(true)}>✉  Contact the college</PrimaryButton>}
      />
      <Dialog open={contactOpen} title="Contact the college" onClose={() => setContactOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
            setContactOpen(false);
          }}
        >
          <label className="block text-sm">
            Topic
            <select className="mt-1 h-10 w-full rounded-xl border border-vp-line px-3" defaultValue="Attendance">
              <option>Attendance</option>
              <option>Fees</option>
              <option>Academic progress</option>
            </select>
          </label>
          <label className="block text-sm">
            Message
            <textarea className="mt-1 h-24 w-full rounded-xl border border-vp-line p-3" required defaultValue="Please share the latest update on Jay’s attendance." />
          </label>
          <PrimaryButton type="submit" className="w-full">Send message</PrimaryButton>
        </form>
      </Dialog>
      {sent ? <p className="mb-3 text-sm text-emerald-700">Message recorded in this demo only. No email is sent.</p> : null}
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vp-muted">JS · Student profile</p>
      <h2 className="mt-1 text-lg font-semibold">Jay Student</h2>
      <p className="text-sm text-vp-muted">Electronics and Computer Engineering · Semester 4 · Student ID VP-240184</p>
      <p className="mb-4 text-sm text-vp-muted">Enrolled</p>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Attendance"
          value="86%"
          suffix={<Pill>Good standing</Pill>}
          icon={<ClockIcon />}
          extra={
            <div className="mt-3">
              <Progress value={86} />
            </div>
          }
          footer="Above the 75% minimum requirement"
        />
        <MetricCard
          title="Current GPA"
          value="3.74"
          suffix={<span className="mb-1 text-sm text-vp-muted">/ 4.0</span>}
          icon={<SparkIcon />}
          iconTone="peach"
          extra={
            <div className="mt-2 flex items-center justify-between">
              <SparkArea data={gpaSpark} />
              <span className="text-xs font-semibold text-orange-500">↑ 0.18</span>
            </div>
          }
          footer="Improved since last semester"
        />
        <MetricCard
          title="Fee status"
          value={<span className="text-[28px] text-emerald-700">Paid</span>}
          suffix={<Pill>Up to date</Pill>}
          icon={<CardIcon />}
          iconTone="sky"
          extra={
            <div className="mt-3 flex justify-between text-xs text-vp-muted">
              <span>Next payment due</span>
              <span>01 Aug 2025</span>
            </div>
          }
          footer="Tuition · Semester 4"
        />
        <MetricCard
          title="Subjects"
          value="03"
          suffix={<span className="mb-1 text-xs text-vp-muted">This semester</span>}
          icon={<BookIcon />}
          iconTone="lilac"
          extra={<p className="mt-3 text-sm font-medium">OS · ES · IoT</p>}
          footer="Electronics and Computer Engineering · Semester 4"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_0.9fr]">
        <Panel>
          <PanelHeader kicker="Semester 4" title="Academic progress" right={<span className="text-sm text-vp-muted">2025–26</span>} />
          <div className="space-y-5">
            {parentCourses.map((c) => (
              <div key={c.code}>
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
            <p className="text-xs text-vp-muted">Grades and progress shown here are sample dashboard data.</p>
          </div>
        </Panel>
        <Panel>
          <PanelHeader kicker="This semester" title="Attendance overview" right={<span className="font-semibold text-vp-green">86%</span>} />
          <p className="text-sm">
            <span className="font-semibold">86%</span> Overall
          </p>
          <p className="mt-2 text-sm text-vp-muted">Present 112 · Absent 18 · Classes held 130</p>
          <p className="mt-4 font-semibold text-vp-ink">✓  On track</p>
          <p className="text-sm text-vp-muted">Jay is meeting the attendance requirement.</p>
        </Panel>
      </div>
    </div>
  );
}

export function ParentProgress() {
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">Academic progress</h1>
      <div className="space-y-3">
        {parentCourses.map((c) => (
          <Panel key={c.code}>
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
  const [range, setRange] = useState("semester");
  return (
    <div>
      <PageHead
        date="Tuesday, December 8, 2026"
        title="Good morning, Department Head ✦"
        subtitle="A snapshot of your department’s people, progress, and priorities."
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
          value="486"
          suffix={<span className="mb-1 text-xs font-semibold text-emerald-600">↑ 4.2%</span>}
          icon={<UsersIcon />}
          extra={<div className="mt-3"><Progress value={78} /></div>}
          footer="Across 12 class sections"
          action={<CtaLink to="/hod/progress">View →</CtaLink>}
        />
        <MetricCard
          title="Faculty members"
          value="18"
          suffix={<span className="mb-1 text-xs text-vp-muted">3 programs</span>}
          icon={<UsersIcon />}
          iconTone="peach"
          extra={<MiniBars data={facultyBars} />}
          footer="Teaching staff this term"
          action={<CtaLink to="/hod/faculty">View →</CtaLink>}
        />
        <MetricCard
          title="Average attendance"
          value="88%"
          suffix={<span className="mb-1 text-xs font-semibold text-emerald-600">↑ 2.4%</span>}
          icon={<ClockIcon />}
          extra={<div className="mt-3"><Progress value={88} /></div>}
          footer={`Department-wide · ${range === "year" ? "academic year" : range === "week" ? "this week" : "this semester"}`}
        />
        <MetricCard
          title="Pending reviews"
          value="07"
          suffix={<span className="mb-1 text-xs text-orange-600">Need attention</span>}
          icon={<FileIcon />}
          iconTone="lilac"
          extra={<div className="mt-3 flex gap-1">{[1,2,3,4,5,6,7].map((i) => <span key={i} className="h-1.5 w-5 rounded-full bg-violet-300" />)}</div>}
          footer="Results and requests"
          action={<CtaLink to="/hod/reviews">Review →</CtaLink>}
        />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel>
          <PanelHeader kicker="Semester 4 · Department snapshot" title="Academic progress" right={<span className="text-sm text-vp-muted">2026–27</span>} />
          <div className="space-y-5">
            {hodCourses.map((c) => (
              <div key={c.code}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <CodeBadge code={c.code} tone={c.tone} />
                    <div>
                      <p className="font-semibold">{c.title}</p>
                      <p className="text-xs text-vp-muted">
                        {c.classes} classes · {c.students} students
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{c.avg}%</p>
                    <p className="text-xs text-vp-muted">Avg. score</p>
                  </div>
                </div>
                <div className="mt-2">
                  <Progress value={c.completion} color={c.tone === "green" ? "bg-vp-green" : c.tone === "orange" ? "bg-orange-400" : "bg-sky-500"} />
                </div>
                <p className="mt-1 text-right text-xs text-vp-muted">{c.completion}%</p>
              </div>
            ))}
            <p className="text-xs text-vp-muted">Academic figures are illustrative sample data.</p>
          </div>
        </Panel>
        <Panel>
          <PanelHeader kicker="Teaching team" title="Faculty workload" right={<span className="text-sm text-vp-muted">18 members</span>} />
          <div className="space-y-5">
            {hodFaculty.map((f) => (
              <div key={f.name}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#efe4d6] text-xs font-bold">{f.initials}</span>
                    <div>
                      <p className="font-semibold">{f.name}</p>
                      <p className="text-xs text-vp-muted">{f.subject}</p>
                    </div>
                  </div>
                  <p className="text-sm text-vp-muted">{f.classes} classes</p>
                </div>
                <div className="mt-2">
                  <Progress value={f.load} />
                </div>
              </div>
            ))}
            <p className="text-xs text-vp-muted">Workload figures are illustrative sample data.</p>
          </div>
        </Panel>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel>
          <PanelHeader kicker="This semester" title="Attendance overview" right={<span className="font-semibold text-vp-green">88%</span>} />
          <Progress value={88} />
          <p className="mt-3 text-sm text-vp-muted">Department-wide attendance this semester, matching the dashboard snapshot.</p>
        </Panel>
        <Panel>
          <PanelHeader kicker="Tuesday, Dec 8" title="Department timetable" right={<span className="text-sm text-vp-muted">3 classes</span>} />
          <ol className="space-y-3">
            {teacherSchedule.map((s) => (
              <li key={s.time} className="flex justify-between gap-3 text-sm">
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
  const [tab, setTab] = useState("semester4");
  return (
    <div>
      <PageHead
        date="Wednesday, December 9, 2026"
        title={
          <>
            <span className="text-orange-500">Good morning,</span> Principal ✦
          </>
        }
        subtitle="A clear view of campus performance and priorities."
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
        <MetricCard title="Total students" value="2,846" suffix={<span className="text-xs font-semibold text-emerald-600">↑ 3.8%</span>} icon={<UsersIcon />} footer="Across all programs" />
        <MetricCard title="Faculty and staff" value="164" suffix={<span className="text-xs text-vp-muted">12 departments</span>} icon={<UsersIcon />} iconTone="peach" footer="Active teaching and support staff" />
        <MetricCard title="Average attendance" value="89%" suffix={<span className="text-xs font-semibold text-emerald-600">↑ 1.6%</span>} icon={<ClockIcon />} extra={<div className="mt-3"><Progress value={89} /></div>} footer="Institution-wide this semester" />
        <MetricCard title="Items awaiting approval" value="05" suffix={<span className="text-xs text-orange-600">Needs review</span>} icon={<FileIcon />} iconTone="lilac" footer="Academic and administrative" action={<CtaLink to="/principal/approvals">Review →</CtaLink>} />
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
            {principalPrograms.map((p) => (
              <div key={p.code}>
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
            <p className="text-xs text-vp-muted">Four of the larger programs are shown; other programs are not listed. Results are sample dashboard data.</p>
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
                  <span className="block font-semibold">2,846</span>
                  Enrolled students
                </span>
              </span>
              <span className="text-emerald-700">+3.8%</span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#fbe8dc] text-orange-600">
                  <UsersIcon />
                </span>
                <span>
                  <span className="block font-semibold">142</span>
                  Faculty members
                </span>
              </span>
              <span className="text-vp-muted">12 departments</span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#e4eef8] text-sky-700">
                  <FileIcon />
                </span>
                <span>
                  <span className="block font-semibold">22</span>
                  Staff on campus
                </span>
              </span>
              <span className="text-vp-muted">Today</span>
            </li>
          </ul>
          <p className="mt-4 text-xs text-vp-muted">Headcount figures are illustrative sample data.</p>
        </Panel>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel>
          <PanelHeader kicker="Campus operations" title="Operations overview" right={<span className="text-sm text-vp-muted">Current term</span>} />
          <p className="text-sm text-vp-muted">Approvals, notices, and department reports from the administration portal.</p>
        </Panel>
        <Panel>
          <PanelHeader kicker="Wednesday, Dec 9" title="Leadership schedule" right={<span className="text-sm text-vp-muted">3 events</span>} />
          <ul className="space-y-3 text-sm">
            <li>10:00 AM · Department review · Electronics and Computer Engineering</li>
            <li>12:30 PM · Faculty council</li>
            <li>03:00 PM · Campus operations briefing</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}

export function OfficeDashboard() {
  const [tasks, setTasks] = useState(officeChecklistSeed);
  const [priority, setPriority] = useState("all");
  const [open, setOpen] = useState(false);
  const [queue, setQueue] = useState(officeRequests);
  const rows = useMemo(
    () => queue.filter((r) => priority === "all" || r.priority.toLowerCase() === priority),
    [priority, queue],
  );

  return (
    <div>
      <PageHead
        date="Wednesday, December 9, 2026"
        title="Good morning, Office Team ✦"
        subtitle="Your daily overview of student services and campus administration."
        cta={<PrimaryButton onClick={() => setOpen(true)}>+  New service request</PrimaryButton>}
      />
      <Dialog open={open} title="New service request" onClose={() => setOpen(false)}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            setQueue((list) => [
              {
                title: String(data.get("title")),
                who: String(data.get("who")),
                submitted: "Today",
                priority: String(data.get("priority")),
                status: "New",
              },
              ...list,
            ]);
            setOpen(false);
          }}
        >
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
          <PrimaryButton type="submit" className="w-full">Add to queue</PrimaryButton>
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
        <MetricCard title="Open service requests" value="24" suffix={<span className="text-xs text-orange-600">8 due today</span>} icon={<FileIcon />} iconTone="peach" footer="Student and faculty enquiries" />
        <MetricCard title="Applications to verify" value="18" suffix={<span className="text-xs font-semibold text-emerald-600">6 received today</span>} icon={<UsersIcon />} footer="Admissions and student records" />
        <MetricCard title="Fee receipts today" value="₹48,500" suffix={<span className="text-xs text-vp-muted">31 receipts</span>} icon={<CardIcon />} iconTone="sky" footer="Payments recorded today" />
        <MetricCard title="Visitors expected" value="12" suffix={<span className="text-xs text-vp-muted">Next at 10:30 AM</span>} icon={<ClockIcon />} footer="Appointments scheduled today" />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_0.9fr]">
        <Panel className="overflow-x-auto">
          <PanelHeader kicker="Follow up today" title="Recent service requests" right={<span className="text-sm text-vp-muted">8 due today</span>} />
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
            <EmptyState title="No requests in this priority" body="Choose All to see the sample service queue." />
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
                  <tr key={r.title} className="border-t border-vp-line">
                    <td className="py-3">
                      <p className="font-semibold">{r.title}</p>
                      <p className="text-xs text-vp-muted">{r.who}</p>
                    </td>
                    <td>{r.submitted}</td>
                    <td>
                      <Pill tone={r.priority === "High" ? "orange" : r.priority === "Low" ? "gray" : "green"}>{r.priority}</Pill>
                    </td>
                    <td>
                      <Pill tone={r.status === "New" ? "orange" : "blue"}>{r.status}</Pill>
                    </td>
                    <td>
                      <TextLink>Open</TextLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="mt-3 text-xs text-vp-muted">Example records only; no student data system is connected.</p>
        </Panel>
        <Panel>
          <PanelHeader kicker="Your checklist" title="Today’s priorities" right={<span className="text-sm text-vp-muted">4 tasks</span>} />
          <ul className="space-y-4">
            {tasks.map((t) => (
              <li key={t.id} className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() => setTasks((list) => list.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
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
          <p className="font-serif text-4xl">₹8,42,600</p>
          <p className="mt-1 text-sm font-semibold text-emerald-600">↑ 8.3%</p>
          <FeeTrend data={feeTrend} />
        </Panel>
        <Panel>
          <PanelHeader kicker="Wednesday, Dec 9" title="Upcoming appointments" right={<span className="text-sm text-vp-muted">12 today</span>} />
          <ul className="space-y-4">
            {[
              { time: "10:30 AM", name: "Jay Student", detail: "Bonafide certificate collection", tag: "Student" },
              { time: "11:15 AM", name: "Riya Kulkarni", detail: "Transcript request", tag: "Student" },
              { time: "02:00 PM", name: "Walk-in window", detail: "Student services desk", tag: "Office" },
            ].map((a) => (
              <li key={a.time} className="flex items-start justify-between gap-3 border-b border-vp-line pb-3 last:border-0">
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
  const [q, setQ] = useState("");
  const rows = officeRequests.filter((r) => r.title.toLowerCase().includes(q.toLowerCase()) || r.who.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">Service requests</h1>
      <FilterBar query={q} setQuery={setQ} placeholder="Search requests…" />
      {rows.length === 0 ? (
        <EmptyState title="No matching requests" body="Try another student name or request type." />
      ) : (
        <Panel>
          {rows.map((r) => (
            <div key={r.title} className="flex flex-wrap items-center justify-between gap-2 border-b border-vp-line py-3">
              <div>
                <p className="font-semibold">{r.title}</p>
                <p className="text-sm text-vp-muted">{r.who}</p>
              </div>
              <Pill>{r.status}</Pill>
            </div>
          ))}
        </Panel>
      )}
    </div>
  );
}

export function SimpleList({ title, items }: { title: string; items: string[] }) {
  const [q, setQ] = useState("");
  const rows = items.filter((item) => item.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageHead title={title} subtitle="Sample records from the portal design." />
      <FilterBar query={q} setQuery={setQ} placeholder={`Filter ${title.toLowerCase()}…`} />
      {rows.length === 0 ? <EmptyState title="Nothing matches that filter" body="Clear the search to see sample records." /> : null}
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

export function HodFacultyPage() {
  return <GenericDirectory title="Faculty" subtitle="18 teaching staff this term across 3 programs." />;
}

export function ParentAttendance() {
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">Attendance</h1>
      <Panel>
        <p className="font-serif text-4xl">86%</p>
        <p className="mt-2 text-sm text-vp-muted">Present 112 · Absent 18 · Classes held 130</p>
        <div className="mt-4">
          <Progress value={86} />
        </div>
      </Panel>
    </div>
  );
}

export function ParentTimetable() {
  return (
    <div>
      <h1 className="mb-4 font-serif text-3xl">Timetable</h1>
      <Panel>
        {studentSchedule.map((s) => (
          <p key={s.time} className="border-b border-vp-line py-3">
            {s.time} {s.meridian} · {s.title} · {s.detail}
          </p>
        ))}
      </Panel>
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
