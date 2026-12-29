import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { canAccess, getSession, signOut } from "../auth";
import { useLiveData } from "../data/liveStore";
import type { Portal } from "../data/portals";
import { SearchField } from "./ui";
import { ThemeToggle } from "./ThemeToggle";

const icons: Record<string, ReactNode> = {
  layout: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  ),
  book: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 5a2 2 0 012-2h12v16H6a2 2 0 00-2 2V5z" />
      <path d="M8 3v16" />
    </svg>
  ),
  folder: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
    </svg>
  ),
  clipboard: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="4" width="12" height="17" rx="2" />
      <path d="M9 4h6v3H9zM9 12h6M9 16h4" />
    </svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </svg>
  ),
  file: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M7 3h8l5 5v13H7z" />
      <path d="M15 3v5h5" />
    </svg>
  ),
  users: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19a6 6 0 0112 0" />
      <circle cx="17" cy="9" r="2" />
      <path d="M16 19a5 5 0 015-4" />
    </svg>
  ),
  bell: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M6 9a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6" />
      <path d="M10 19a2 2 0 004 0" />
    </svg>
  ),
  card: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M3 10h18" />
    </svg>
  ),
  user: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="3" />
      <path d="M5 19a7 7 0 0114 0" />
    </svg>
  ),
  bars: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 19V9M12 19V5M20 19v-7" />
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </svg>
  ),
  inbox: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 13l2-8h12l2 8v6H4v-6z" />
      <path d="M4 13h5l1 2h4l1-2h5" />
    </svg>
  ),
  grid: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </svg>
  ),
};

export function AppShell({ portal }: { portal: Portal }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [notifyOpen, setNotifyOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const live = useLiveData();
  const session = getSession();
  const current = portal.nav.find((n) => n.to === location.pathname) ?? portal.nav[0];

  const displayName = session?.role === portal.id ? session.name : portal.userName;
  const displayInitials = session?.role === portal.id ? session.initials : portal.initials;

  const badgeFor = (to: string, fallback?: number) => {
    const portalNotices = live.notices.filter(
      (n) => n.audience.length === 0 || n.audience.includes(portal.id),
    );
    if (to.endsWith("/notices")) return portalNotices.length || undefined;
    if (to === "/teacher/assignments") return live.assignments.length || undefined;
    if (to === "/hod/reviews") {
      return live.reviews.filter((r) => r.kind === "hod_review" && r.status === "pending").length || undefined;
    }
    if (to === "/principal/approvals") {
      return live.reviews.filter((r) => r.kind === "principal_approval" && r.status === "pending").length || undefined;
    }
    if (to === "/office/requests") {
      return live.requests.filter((r) => r.status !== "Completed").length || undefined;
    }
    return fallback;
  };

  const recentNotices = useMemo(
    () =>
      live.notices
        .filter((n) => n.audience.length === 0 || n.audience.includes(portal.id))
        .slice(0, 3),
    [live.notices, portal.id],
  );

  const hits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return portal.nav;
    return portal.nav.filter((n) => n.label.toLowerCase().includes(q));
  }, [portal.nav, query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("global-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!canAccess(portal.id)) {
    return <Navigate to={`/login/${portal.id}`} replace state={{ from: location.pathname }} />;
  }

  const liveBadge =
    live.liveStatus === "live"
      ? { dot: "bg-emerald-500", label: "Live" }
      : live.liveStatus === "connecting"
        ? { dot: "bg-amber-400", label: "Syncing" }
        : { dot: "bg-rose-400", label: "Offline" };

  return (
    <div className="min-h-screen bg-[#eef4ee] lg:grid lg:grid-cols-[232px_1fr]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[232px] flex-col bg-vp-green text-white transition-transform lg:static ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="px-5 pb-5 pt-7">
          <Link to="/" className="block text-center" onClick={() => setOpen(false)}>
            <p className="font-serif text-[34px] leading-none tracking-wide">VP</p>
            <p className="mt-1 text-[11px] font-medium tracking-wide text-white/90">vidyalankar</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80">Polytechnic</p>
          </Link>
        </div>
        <nav className="flex-1 space-y-1 px-3" aria-label="Main">
          {portal.nav.map((item) => {
            const badge = badgeFor(item.to, item.badge);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to.split("/").length === 2}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? portal.id === "teacher"
                        ? "bg-white text-vp-green shadow-sm"
                        : "bg-[#0f7a28] text-white"
                      : "text-white/90 hover:bg-white/10"
                  }`
                }
              >
                <span className="opacity-95">{icons[item.icon]}</span>
                <span className="flex-1">{item.label}</span>
                {badge ? (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white text-[11px] font-bold text-vp-green">
                    {badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>
        <div className="mt-auto border-t border-white/15 px-4 py-4">
          {portal.switchToStudent ? (
            <Link to="/student" className="mb-3 flex items-center gap-2 text-sm text-white/90 hover:text-white">
              <span aria-hidden>↗</span> Switch to student view
            </Link>
          ) : null}
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-sm font-semibold">
              {displayInitials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{displayName}</p>
              <p className="truncate text-xs text-white/75">{portal.userRole}</p>
            </div>
          </div>
          <button
            type="button"
            className="mt-3 flex items-center gap-2 text-sm text-white/90 hover:text-white"
            onClick={() => {
              signOut();
              navigate("/");
            }}
          >
            <span aria-hidden>↩</span> Logout
          </button>
        </div>
      </aside>

      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[#e3ece3] bg-[#f4f8f4]/90 px-4 py-3 backdrop-blur md:px-6">
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-xl border border-vp-line bg-white lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
          >
            <span className="sr-only">Menu</span>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <p className="hidden text-sm text-vp-muted md:block">
            {portal.crumbRoot} <span className="mx-1">/</span>{" "}
            <span className="font-semibold text-vp-ink">{current?.label ?? "Dashboard"}</span>
          </p>
          <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2 md:max-w-xl md:flex-none">
            <span
              className="hidden items-center gap-1.5 rounded-full border border-vp-line bg-white px-2.5 py-1 text-xs font-medium text-vp-muted sm:inline-flex"
              title="Real-time MongoDB sync status"
            >
              <span className={`h-2 w-2 rounded-full ${liveBadge.dot}`} />
              {liveBadge.label}
            </span>
            <div className="hidden w-full max-w-md md:block">
              <SearchField
                value={query}
                onChange={setQuery}
                placeholder={portal.searchPlaceholder}
              />
            </div>
            <button
              type="button"
              className="relative grid h-10 w-10 place-items-center rounded-full border border-vp-line bg-white"
              aria-label="Notifications"
              onClick={() => setNotifyOpen((v) => !v)}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-vp-ink" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 9a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6" />
                <path d="M10 19a2 2 0 004 0" />
              </svg>
              {recentNotices.length > 0 ? (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-400" />
              ) : null}
            </button>
            <ThemeToggle />
            <div className="grid h-10 w-10 place-items-center rounded-full bg-[#dcefe0] text-sm font-semibold text-vp-green-dark">
              {displayInitials}
            </div>
          </div>
        </header>

        {query ? (
          <div className="mx-4 mt-3 rounded-xl border border-vp-line bg-white p-2 md:mx-6">
            {hits.length === 0 ? (
              <p className="px-3 py-2 text-sm text-vp-muted">No matching pages. Try another term.</p>
            ) : (
              hits.map((h) => (
                <button
                  key={h.to}
                  type="button"
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f4f8f4]"
                  onClick={() => {
                    navigate(h.to);
                    setQuery("");
                  }}
                >
                  {h.label}
                </button>
              ))
            )}
          </div>
        ) : null}

        {notifyOpen ? (
          <div className="absolute right-4 top-16 z-30 w-80 rounded-2xl border border-vp-line bg-white p-4 shadow-lg md:right-6">
            <p className="font-semibold">Latest notices</p>
            {recentNotices.length === 0 ? (
              <p className="mt-2 text-sm text-vp-muted">No notices right now.</p>
            ) : (
              <ul className="mt-2 divide-y divide-vp-line">
                {recentNotices.map((n) => (
                  <li key={n.id} className="py-2 text-sm">
                    <p className={`text-[10px] font-bold uppercase ${n.tagColor}`}>{n.tag}</p>
                    <p className="font-medium text-vp-ink">{n.title}</p>
                    <p className="text-xs text-vp-muted">{n.when}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}

        <main className="px-4 py-5 md:px-6 md:py-6">
          {live.error ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <span>{live.error}</span>
              <button
                type="button"
                onClick={() => void live.refresh()}
                className="font-semibold underline hover:text-rose-900"
              >
                Retry
              </button>
            </div>
          ) : null}
          {live.loading ? (
            <div className="rounded-2xl border border-vp-line bg-white p-8 text-center text-sm text-vp-muted">
              Loading live data from MongoDB…
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
