import type { LucideIcon } from "lucide-react";
import type { Tone } from "./menus";

const STATUS: Record<string, [string, string]> = {
  pending: ["Menunggu", "hb-tone-amber"], approved: ["Disetujui", "hb-tone-emerald"], rejected: ["Ditolak", "hb-tone-rose"],
  ongoing: ["Berjalan", "hb-tone-sky"], completed: ["Selesai", "hb-tone-teal"], cancelled: ["Dibatalkan", "hb-tone-rose"],
};

export function StatusBadge({ status }: { status: string }) {
  const [label, cls] = STATUS[status] ?? [status, "hb-tone-sky"];
  return <span className={`${cls} hb-chip inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold`}>{label}</span>;
}

export function Kpi({ label, value, hint, icon: Icon, tone }: { label: string; value: string | number; hint?: string; icon: LucideIcon; tone: Tone }) {
  return (
    <div className={`hb-card hb-kpi hb-tone-${tone} p-4 sm:p-5`}>
      <div className="flex items-start justify-between gap-2">
        <p className="hb-mute text-xs font-bold sm:text-sm">{label}</p>
        <span className="hb-chip flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"><Icon className="h-[18px] w-[18px]" /></span>
      </div>
      <p className="mt-1 text-3xl font-black tabular-nums sm:text-4xl">{value}</p>
      {hint && <p className="hb-ico mt-1 text-xs font-bold">{hint}</p>}
    </div>
  );
}

export function Card({ title, sub, action, children, className = "" }: { title?: string; sub?: string; action?: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <section className={`hb-card p-4 sm:p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>{title && <h3 className="text-base font-extrabold sm:text-lg">{title}</h3>}{sub && <p className="hb-mute text-xs">{sub}</p>}</div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Empty({ text }: { text: string }) {
  return <p className="hb-mute rounded-2xl border border-dashed border-[var(--p-card-b)] p-6 text-center text-sm font-medium">{text}</p>;
}

export function Skeleton({ className = "h-24" }: { className?: string }) {
  return <div className={`hb-card animate-pulse ${className}`} />;
}