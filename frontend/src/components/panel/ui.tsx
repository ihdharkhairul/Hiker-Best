"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { AlertTriangle, Inbox } from "lucide-react";
import type { Tone } from "./menus";

const STATUS: Record<string, [string, string]> = {
  pending: ["Menunggu", "hb-tone-amber"], approved: ["Disetujui", "hb-tone-emerald"], rejected: ["Ditolak", "hb-tone-rose"],
  ongoing: ["Berjalan", "hb-tone-sky"], completed: ["Selesai", "hb-tone-teal"], cancelled: ["Dibatalkan", "hb-tone-rose"],
};

/** Label status. Warnanya membawa arti (bukan dekorasi), jadi tetap berwarna di semua tema. */
export function StatusBadge({ status }: { status: string }) {
  const [label, cls] = STATUS[status] ?? [status, "hb-tone-sky"];
  return (
    <span className={`${cls} hb-chip inline-flex items-center gap-1.5 rounded-[var(--hb-r-sm)] px-2 py-0.5 text-[11px] font-bold`}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />{label}
    </span>
  );
}

export function Kpi({ label, value, hint, icon: Icon, tone }: { label: string; value: string | number; hint?: string; icon: LucideIcon; tone: Tone }) {
  return (
    <div className={`hb-card hb-kpi hb-tone-${tone} p-4 sm:p-5`}>
      <div className="flex items-start justify-between gap-2">
        <p className="hb-mute text-xs font-bold sm:text-sm">{label}</p>
        <span className="hb-chip flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--hb-r-md)]"><Icon className="h-[18px] w-[18px]" aria-hidden /></span>
      </div>
      <p className="hb-num mt-1 text-3xl font-bold sm:text-4xl">{value}</p>
      {hint && <p className="hb-mute mt-1 text-xs font-semibold">{hint}</p>}
    </div>
  );
}

export function Card({ title, sub, action, children, className = "" }: { title?: string; sub?: string; action?: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <section data-reveal className={`hb-card p-4 sm:p-5 ${className}`}>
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

/**
 * Keadaan kosong atau gagal. `text` tetap satu-satunya prop wajib supaya pemakaian lama tidak berubah.
 * Tambahan opsional: `title`, `icon`, `action` (tombol langkah berikutnya), dan `kind="error"` untuk pesan gagal (diumumkan ke pembaca layar).
 */
export function Empty({ text, title, icon, action, kind = "empty" }: { text: string; title?: string; icon?: LucideIcon; action?: React.ReactNode; kind?: "empty" | "error" }) {
  const Icon = icon ?? (kind === "error" ? AlertTriangle : Inbox);
  return (
    <div role={kind === "error" ? "alert" : undefined}
      className={`hb-contour flex flex-col items-center gap-2 rounded-[var(--hb-r-lg)] border border-dashed border-[var(--hb-line)] px-5 py-8 text-center ${kind === "error" ? "hb-tone-rose" : ""}`}>
      <span className={`flex h-11 w-11 items-center justify-center rounded-full ${kind === "error" ? "hb-chip" : "bg-[var(--hb-surface-2)] text-[var(--hb-mute)]"}`}><Icon className="h-5 w-5" aria-hidden /></span>
      {title && <p className="text-sm font-extrabold">{title}</p>}
      <p className="hb-mute max-w-sm text-sm font-medium">{text}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** Pilihan satu dari beberapa (filter kategori, jenis pendakian). Tombol 44px, status terpilih diumumkan lewat aria-pressed. */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: readonly T[] | { v: T; l: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  const opts = (options as readonly (T | { v: T; l: string })[]).map((o) => (typeof o === "string" ? { v: o, l: o } : o));
  const pill = useId();
  return (
    <div role="group" aria-label={label} className="hb-glass-track scrollbar-none flex max-w-full gap-1 overflow-x-auto rounded-[var(--hb-r-lg)] p-1">
      {opts.map((o) => (
        <button key={o.v} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)}
          className={`relative isolate min-h-11 shrink-0 rounded-[var(--hb-r-md)] px-4 text-sm font-bold transition-colors duration-300 ${value === o.v ? "text-[var(--hb-ink)]" : "hb-mute hover:text-[var(--hb-ink)]"}`}>
          {value === o.v && <motion.span layoutId={`seg-${pill}`} aria-hidden className="hb-glass-pill absolute inset-0 -z-10 rounded-[var(--hb-r-md)]" transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.8 }} />}
          {o.l}
        </button>
      ))}
    </div>
  );
}

export function Skeleton({ className = "h-24" }: { className?: string }) {
  return <div role="status" aria-busy="true" aria-label="Memuat" className={`hb-card animate-pulse ${className}`} />;
}

/** Pesan gagal memuat yang seragam di semua halaman: judul jelas, alasan dari server, dan tombol coba lagi. */
export function LoadError({ what, error, onRetry }: { what: string; error: string; onRetry: () => void }) {
  return (
    <Empty kind="error" title={`${what} belum bisa dimuat`} text={error}
      action={<button type="button" onClick={onRetry} className="btn min-h-11 rounded-[var(--hb-r-md)] border-none bg-[var(--hb-trail)] px-5 text-[var(--hb-on-trail)] shadow-none">Coba lagi</button>} />
  );
}
