"use client";

import { X } from "lucide-react";
import { ApiError, errMsg } from "@/lib/api";

export const inputCls = "h-11 w-full rounded-[var(--hb-r-md)] border border-[var(--hb-line)] bg-[var(--hb-surface)] px-3 text-sm text-[var(--hb-ink)] outline-none transition placeholder:text-[var(--hb-mute)] focus:border-[var(--hb-trail)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--hb-trail)_25%,transparent)]";
export const areaCls = "min-h-24 w-full rounded-[var(--hb-r-md)] border border-[var(--hb-line)] bg-[var(--hb-surface)] p-3 text-sm text-[var(--hb-ink)] outline-none transition placeholder:text-[var(--hb-mute)] focus:border-[var(--hb-trail)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--hb-trail)_25%,transparent)]";
/** Aksi utama: satu per layar, memakai aksen penanda jalur. Tinggi minimum 44px untuk target sentuh. */
export const btnPrimary = "btn min-h-11 rounded-[var(--hb-r-md)] border-none bg-[var(--hb-trail)] text-[var(--hb-on-trail)] shadow-none hover:bg-[var(--hb-trail)] hover:brightness-110";
/** Aksi sekunder. */
export const btnGhost = "btn min-h-11 rounded-[var(--hb-r-md)] border border-[var(--hb-line)] bg-transparent text-[var(--hb-ink)] shadow-none hover:bg-[var(--hb-surface-2)]";

/** Semua pesan validasi Laravel digabung, bukan hanya yang pertama. */
export function allErrors(e: unknown): string {
  if (e instanceof ApiError && e.errors) return Object.values(e.errors).flat().join(" ");
  return errMsg(e);
}

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="hb-mute mb-1 block text-xs font-bold">{label}</span>
      {children}
      {hint && <span className="hb-mute mt-1 block text-[11px]">{hint}</span>}
    </label>
  );
}

export function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div data-lenis-prevent className="hb-panel fixed inset-0 z-[100] flex items-end justify-center bg-[rgb(12_24_18/0.55)] sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className={`hb-card max-h-[92svh] w-full overflow-y-auto !rounded-b-none p-5 sm:!rounded-[var(--hb-r-lg)] sm:p-6 ${wide ? "max-w-3xl" : "max-w-lg"}`}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Tutup" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--hb-surface-2)]"><X className="h-4 w-4" aria-hidden /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

const pagerBtn = "btn min-h-11 rounded-[var(--hb-r-md)] border border-[var(--hb-line)] bg-[var(--hb-surface)] text-[var(--hb-ink)] shadow-none disabled:opacity-40";

export function Pager({ page, last, onPage }: { page: number; last: number; onPage: (p: number) => void }) {
  if (last <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 pt-3 text-sm font-bold">
      <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className={pagerBtn}>Sebelumnya</button>
      <span className="hb-mute">Halaman <span className="hb-num">{page}</span> dari <span className="hb-num">{last}</span></span>
      <button type="button" disabled={page >= last} onClick={() => onPage(page + 1)} className={pagerBtn}>Berikutnya</button>
    </div>
  );
}
