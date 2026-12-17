import { Link } from "react-router-dom";
import { ThemeToggle } from "../components/ThemeToggle";
import { portals, type RoleId } from "../data/portals";

const cards: { id: RoleId; blurb: string }[] = [
  { id: "student", blurb: "Attendance, subjects, fees, results, and the daily timetable." },
  { id: "teacher", blurb: "Classes, reviews, attendance registers, and today’s teaching load." },
  { id: "parent", blurb: "Jay’s academic progress, fees, and attendance standing." },
  { id: "hod", blurb: "Department enrolment, faculty workload, and review queue." },
  { id: "principal", blurb: "Campus-wide academics, people snapshot, and approvals." },
  { id: "office", blurb: "Service requests, fee receipts, admissions, and appointments." },
];

export function HomePage() {
  return (
    <div className="relative min-h-screen bg-[#eef4ee] px-4 py-10">
      <div className="absolute right-4 top-4 md:right-6 md:top-6">
        <ThemeToggle />
      </div>
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <p className="font-serif text-4xl text-vp-green">VP</p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-vp-muted">
            Vidyalankar Polytechnic
          </p>
          <h1 className="mt-5 font-serif text-4xl text-vp-ink md:text-5xl">Campus portals</h1>
          <p className="mx-auto mt-3 max-w-xl text-vp-muted">
            Choose a dashboard to continue. Layouts and metrics follow the attached portal designs.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => {
            const p = portals[c.id];
            return (
              <Link
                key={c.id}
                to={`/${c.id}`}
                className="rounded-2xl border border-white bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="mb-4 grid h-11 w-11 place-items-center rounded-full bg-[#dcefe0] font-semibold text-vp-green-dark">
                  {p.initials}
                </div>
                <h2 className="font-serif text-2xl text-vp-ink">{p.name}</h2>
                <p className="mt-1 text-sm text-vp-muted">{p.portalLabel}</p>
                <p className="mt-3 text-sm leading-relaxed text-vp-ink/80">{c.blurb}</p>
                <p className="mt-4 text-sm font-semibold text-vp-green">Open portal →</p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
