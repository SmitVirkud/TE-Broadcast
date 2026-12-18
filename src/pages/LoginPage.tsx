import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { DEMO_MODE, getSession, signIn, validateCredentials } from "../auth";
import { PrimaryButton } from "../components/ui";
import { ThemeToggle } from "../components/ThemeToggle";
import { portals, type RoleId } from "../data/portals";

const copy: Record<RoleId, { idLabel: string; idPlaceholder: string; tagline: string }> = {
  student: {
    idLabel: "Enrolment number",
    idPlaceholder: "Enter your enrolment number",
    tagline: "Attendance, subjects, fees, results and notices in one place.",
  },
  teacher: {
    idLabel: "Employee ID",
    idPlaceholder: "Enter your employee ID",
    tagline: "Classes, attendance registers, assignments and reviews.",
  },
  parent: {
    idLabel: "Student enrolment number",
    idPlaceholder: "Enter your ward’s enrolment number",
    tagline: "Follow academic progress, fees and attendance standing.",
  },
  hod: {
    idLabel: "Employee ID",
    idPlaceholder: "Enter your employee ID",
    tagline: "Department enrolment, faculty workload and the review queue.",
  },
  principal: {
    idLabel: "Employee ID",
    idPlaceholder: "Enter your employee ID",
    tagline: "Campus-wide academics, people snapshot and approvals.",
  },
  office: {
    idLabel: "Staff ID",
    idPlaceholder: "Enter your staff ID",
    tagline: "Service requests, fee receipts, admissions and appointments.",
  },
};

const isRole = (v: string | undefined): v is RoleId => Boolean(v) && v! in portals;

const inputClass =
  "h-11 w-full rounded-xl border border-vp-line bg-white px-3 text-sm text-vp-ink placeholder:text-vp-muted";

export function LoginPage() {
  const { role } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);

  if (!isRole(role)) return <Navigate to="/" replace />;

  const portal = portals[role];
  const c = copy[role];
  const from = (location.state as { from?: string } | null)?.from;
  const target = from && (from === `/${role}` || from.startsWith(`/${role}/`)) ? from : `/${role}`;

  if (getSession()?.role === role) return <Navigate to={target} replace />;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const problem = validateCredentials(userId, password, c.idLabel);
    if (problem) {
      setError(problem);
      return;
    }
    signIn(role, userId.trim(), remember);
    navigate(target, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#eef4ee] lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-vp-green p-10 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" aria-hidden />
        <div className="pointer-events-none absolute -bottom-28 -left-16 h-80 w-80 rounded-full bg-white/10" aria-hidden />
        <Link to="/" className="relative block w-fit">
          <p className="font-serif text-5xl leading-none tracking-wide">VP</p>
          <p className="mt-1 text-sm font-medium tracking-wide text-white/90">vidyalankar</p>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">Polytechnic</p>
        </Link>
        <div className="relative max-w-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">{portal.portalLabel}</p>
          <h2 className="mt-3 font-serif text-4xl leading-tight">{portal.name} sign in</h2>
          <p className="mt-3 text-white/90">{c.tagline}</p>
        </div>
        <p className="relative text-xs text-white/75">Vidyalankar Polytechnic · Campus portals</p>
      </aside>

      <main className="flex min-h-screen flex-col px-4 py-5 md:px-8">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-sm font-semibold text-vp-green hover:text-vp-green-dark">
            ← All portals
          </Link>
          <ThemeToggle />
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <div className="mb-6 text-center lg:hidden">
            <p className="font-serif text-4xl text-vp-green">VP</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.22em] text-vp-muted">
              Vidyalankar Polytechnic
            </p>
          </div>

          <div className="rounded-2xl border border-white bg-white p-6 shadow-sm md:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vp-muted">{portal.portalLabel}</p>
            <h1 className="mt-1 font-serif text-3xl text-vp-ink">Welcome back</h1>
            <p className="mt-1 text-sm text-vp-muted">Sign in to continue to your dashboard.</p>

            <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-id" className="mb-1.5 block text-sm font-medium text-vp-ink">
                  {c.idLabel}
                </label>
                <input
                  id="login-id"
                  value={userId}
                  onChange={(e) => {
                    setUserId(e.target.value);
                    setError("");
                  }}
                  placeholder={c.idPlaceholder}
                  autoComplete="username"
                  autoFocus
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "login-error" : undefined}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-vp-ink">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "login-error" : undefined}
                    className={`${inputClass} pr-16`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-vp-green hover:text-vp-green-dark"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error ? (
                <p id="login-error" role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {error}
                </p>
              ) : null}

              <div className="flex items-center justify-between gap-3 text-sm">
                <label className="flex items-center gap-2 text-vp-ink">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 accent-[#1b9a36]"
                  />
                  Keep me signed in
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen((v) => !v)}
                  aria-expanded={forgotOpen}
                  className="font-semibold text-vp-green hover:text-vp-green-dark"
                >
                  Forgot password?
                </button>
              </div>

              {forgotOpen ? (
                <p className="rounded-xl border border-vp-line bg-[#f7fbf7] px-3 py-2 text-sm text-vp-muted">
                  Password reset isn’t set up yet. Please contact the college office for help.
                </p>
              ) : null}

              <PrimaryButton type="submit" className="w-full">
                Sign in
              </PrimaryButton>
            </form>

            {DEMO_MODE ? (
              <p className="mt-5 rounded-xl border border-vp-line bg-[#f7fbf7] px-3 py-2 text-xs leading-relaxed text-vp-muted">
                Demo portal: enter any ID and a password of 6 or more characters. Nothing is sent to a server.
              </p>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
