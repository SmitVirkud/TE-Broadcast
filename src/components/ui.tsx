import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip } from "recharts";

const tones: Record<string, string> = {
  peach: "bg-[#f8e6dc] text-[#c45c28]",
  mint: "bg-[#dcefe0] text-[#1b7a38]",
  sky: "bg-[#dceaf8] text-[#2b6cb0]",
  green: "bg-[#dcefe0] text-[#1b7a38]",
  orange: "bg-[#f8e6dc] text-[#c45c28]",
  blue: "bg-[#dceaf8] text-[#2b6cb0]",
  violet: "bg-[#efe3f4] text-[#7a4a8c]",
};

export function CodeBadge({ code, tone = "peach" }: { code: string; tone?: string }) {
  return (
    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-xs font-bold ${tones[tone] ?? tones.peach}`}>
      {code}
    </span>
  );
}

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-white/80 bg-white p-5 shadow-[0_1px_0_rgba(21,36,24,0.03)] ${className}`}>
      {children}
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vp-muted">{children}</p>
  );
}

export function PanelHeader({
  kicker,
  title,
  action,
  right,
}: {
  kicker?: string;
  title: string;
  action?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        {kicker ? <Eyebrow>{kicker}</Eyebrow> : null}
        <h2 className="font-serif text-xl text-vp-ink md:text-[22px]">{title}</h2>
      </div>
      {right ?? action}
    </div>
  );
}

export function TextLink({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-sm font-semibold text-vp-green hover:text-vp-green-dark"
    >
      {children}
    </button>
  );
}

const iconTones = {
  green: "bg-[#e4f5e7] text-[#1b9a36]",
  peach: "bg-[#fbe8dc] text-[#c45c28]",
  lilac: "bg-[#eee4f4] text-[#7a4a8c]",
  sky: "bg-[#e4eef8] text-[#2b6cb0]",
};

export function MetricCard({
  title,
  value,
  suffix,
  icon,
  footer,
  extra,
  iconTone = "green",
  action,
}: {
  title: string;
  value: ReactNode;
  suffix?: ReactNode;
  icon: ReactNode;
  footer?: ReactNode;
  extra?: ReactNode;
  iconTone?: keyof typeof iconTones;
  action?: ReactNode;
}) {
  return (
    <Panel className="min-h-[148px]">
      <div className="mb-3 flex items-start justify-between gap-3">
        <p className="text-sm text-vp-muted">{title}</p>
        <span className={`grid h-8 w-8 place-items-center rounded-lg ${iconTones[iconTone]}`}>{icon}</span>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <div className="font-serif text-[34px] leading-none tracking-tight text-vp-ink">{value}</div>
        {suffix}
      </div>
      {extra}
      <div className="mt-3 flex items-end justify-between gap-2">
        {footer ? <div className="text-xs text-vp-muted">{footer}</div> : <span />}
        {action}
      </div>
    </Panel>
  );
}

export function PageHead({
  date,
  title,
  subtitle,
  cta,
}: {
  date?: string;
  title: ReactNode;
  subtitle?: string;
  cta?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        {date ? <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vp-muted">{date}</p> : null}
        <h1 className="mt-1 font-serif text-3xl text-vp-ink md:text-[40px] md:leading-tight">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-vp-muted">{subtitle}</p> : null}
      </div>
      {cta}
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = "button",
  className = "",
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-vp-green px-4 text-sm font-semibold text-white hover:bg-vp-green-dark disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-vp-green ${className}`}
    >
      {children}
    </button>
  );
}

export function Dialog({
  open,
  title,
  children,
  onClose,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <button type="button" className="absolute inset-0 bg-black/35" aria-label="Close dialog" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="dialog-title" className="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 id="dialog-title" className="font-serif text-2xl">
            {title}
          </h2>
          <button type="button" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-[#f4f8f4]" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function QuoteCard() {
  return (
    <Panel className="relative overflow-hidden bg-[#f8eee6]">
      <p className="font-serif text-4xl leading-none text-[#e4cbb8]">“</p>
      <blockquote className="max-w-sm font-serif text-2xl leading-snug text-vp-ink">
        Great things are done by a series of small things brought together.
      </blockquote>
      <p className="mt-4 text-sm text-vp-muted">— Vincent van Gogh</p>
      <svg className="pointer-events-none absolute -bottom-6 -right-4 h-36 w-36 text-[#ead7c8]" viewBox="0 0 120 120" fill="currentColor" aria-hidden>
        <path d="M60 8l6 34 34 6-34 6-6 34-6-34-34-6 34-6z" opacity="0.9" />
      </svg>
    </Panel>
  );
}

export function CtaLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="text-sm font-semibold text-vp-green hover:text-vp-green-dark">
      {children}
    </Link>
  );
}

export function Progress({
  value,
  color = "bg-vp-green",
}: {
  value: number;
  color?: string;
}) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e8eee8]" aria-hidden>
      <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-dashed border-vp-line bg-[#f7faf7] px-4 py-10 text-center">
      <p className="font-semibold text-vp-ink">{title}</p>
      <p className="mt-1 text-sm text-vp-muted">{body}</p>
    </div>
  );
}

export function Pill({
  children,
  tone = "green",
}: {
  children: ReactNode;
  tone?: "green" | "orange" | "red" | "gray" | "blue";
}) {
  const map = {
    green: "bg-emerald-50 text-emerald-700",
    orange: "bg-orange-50 text-orange-700",
    red: "bg-rose-50 text-rose-700",
    gray: "bg-slate-100 text-slate-600",
    blue: "bg-sky-50 text-sky-700",
  };
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${map[tone]}`}>{children}</span>;
}

export function SparkArea({ data }: { data: { m: string; v: number }[] }) {
  return (
    <div className="h-12 w-28 shrink-0" style={{ minWidth: 112, minHeight: 48 }} role="img" aria-label="GPA trend">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barCategoryGap={2}>
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 10, border: "1px solid #e4ece4" }}
            formatter={(v) => [`${v}`, "GPA"]}
            labelFormatter={(l) => String(l)}
          />
          <Bar dataKey="v" fill="#e8a07a" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FeeTrend({ data }: { data: { m: string; v: number }[] }) {
  return (
    <div className="mt-4 h-28 w-full" role="img" aria-label="Fee collections this term">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="feeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b9a36" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#1b9a36" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 10, border: "1px solid #e4ece4" }}
            formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}`, "Collected"]}
          />
          <Area type="monotone" dataKey="v" stroke="#1b9a36" fill="url(#feeFill)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MiniBars({ data }: { data: { n: string; v: number }[] }) {
  return (
    <div className="h-10 w-28" aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 10 }} formatter={(v) => [`${v}`, "Load"]} />
          <Bar dataKey="v" fill="#f0a36a" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="relative block min-w-0 flex-1">
      <span className="sr-only">{placeholder}</span>
      <input
        id="global-search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-full border border-vp-line bg-white pl-10 pr-16 text-sm text-vp-ink placeholder:text-vp-muted"
      />
      <svg className="absolute left-3.5 top-2.5 h-5 w-5 text-vp-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3-3" />
      </svg>
      <kbd className="absolute right-2 top-1.5 hidden rounded-md border border-vp-line bg-[#f7faf7] px-1.5 py-1 text-[10px] text-vp-muted sm:inline">
        {typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"}
      </kbd>
    </label>
  );
}

export function FilterBar({
  query,
  setQuery,
  placeholder,
  children,
}: {
  query: string;
  setQuery: (v: string) => void;
  placeholder: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="h-10 flex-1 rounded-xl border border-vp-line bg-white px-3 text-sm"
      />
      {children}
    </div>
  );
}
