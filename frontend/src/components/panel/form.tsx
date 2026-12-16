"use client";

import { X } from "lucide-react";
import { ApiError, errMsg } from "@/lib/api";

export const inputCls = "h-11 w-full rounded-xl border border-[var(--p-card-b)] bg-[var(--p-card)] px-3 text-sm text-[var(--p-ink)] outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/25";
export const areaCls = "min-h-24 w-full rounded-xl border border-[var(--p-card-b)] bg-[var(--p-card)] p-3 text-sm text-[var(--p-ink)] outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/25";
export const btnPrimary = "btn rounded-xl border-none bg-emerald-700 text-white hover:bg-emerald-600";
export const btnGhost = "btn rounded-xl border border-[var(--p-card-b)] bg-transparent text-[var(--p-ink)]";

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
    <div className="hb-panel fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/55 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className={`hb-card max-h-[92svh] w-full overflow-y-auto !rounded-b-none p-5 sm:!rounded-3xl sm:p-6 ${wide ? "max-w-3xl" : "max-w-lg"}`}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Tutup" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-500/15"><X className="h-4 w-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Pager({ page, last, onPage }: { page: number; last: number; onPage: (p: number) => void }) {
  if (last <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 pt-3 text-sm font-bold">
      <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className="btn btn-sm rounded-full disabled:opacity-40">Sebelumnya</button>
      <span className="hb-mute">Halaman {page} dari {last}</span>
      <button type="button" disabled={page >= last} onClick={() => onPage(page + 1)} className="btn btn-sm rounded-full disabled:opacity-40">Berikutnya</button>
    </div>
  );
}