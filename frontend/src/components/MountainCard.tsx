"use client";

import Link from "next/link";
import { ArrowRight, Clock, MapPin, Star, Ticket } from "lucide-react";
import type { Mountain } from "@/lib/types";
import { rupiah } from "@/lib/api";

/** Data yang dibutuhkan kartu; cocok dengan MountainResource dari API. */
export type MountainCardData = Pick<Mountain, "slug" | "name" | "city" | "altitude" | "difficulty" | "status" | "est_duration" | "ticket_price" | "thumbnail_url"> &
  Partial<Pick<Mountain, "rating_avg" | "rating_count">>;

const DIFF: Record<string, string> = {
  Mudah: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Sedang: "bg-amber-50 text-amber-700 ring-amber-200",
  Sulit: "bg-rose-50 text-rose-700 ring-rose-200",
  "Sangat Sulit": "bg-purple-50 text-purple-700 ring-purple-200",
};
const STATUS: Record<string, [string, string]> = {
  open: ["Buka", "bg-emerald-600 text-white"],
  closed: ["Tutup", "bg-rose-600 text-white"],
  maintenance: ["Perbaikan jalur", "bg-amber-500 text-amber-950"],
};

/**
 * Kartu gunung untuk daftar destinasi (publik dan panel pendaki).
 * Satu tautan utuh ke detail; hover sama dengan kartu "Mau Ngapain Hari Ini?" di landing.
 */
export default function MountainCard({ mountain: m, base = "/destinasi" }: { mountain: MountainCardData; base?: string }) {
  const [label, tone] = STATUS[m.status] ?? STATUS.open;
  return (
    <Link href={`${base}/${m.slug}`}
      className="hb-mt-card group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white p-2 shadow-sm ring-1 ring-slate-200 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-900/20 hover:ring-2 hover:ring-lime-300 focus-visible:-translate-y-2">
      <div className="relative h-48 overflow-hidden rounded-2xl bg-slate-100">
        {m.thumbnail_url && <img src={m.thumbnail_url} alt={m.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.1]" />}
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <span aria-hidden className="hb-mt-shine absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-white/0 via-white/40 to-white/0" />
        <span className="absolute left-3 top-3 rounded-lg bg-black/55 px-2.5 py-1 text-[11px] font-bold tabular-nums text-white backdrop-blur">{m.altitude.toLocaleString("id-ID")} mdpl</span>
        <span className={`absolute right-3 top-3 rounded-lg px-2.5 py-1 text-[11px] font-bold ${tone}`}>{label}</span>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-2 pb-1 pt-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-emerald-700">{m.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500"><MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden />{m.city}</p>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${DIFF[m.difficulty] ?? DIFF.Sedang}`}>{m.difficulty}</span>
        </div>

        <dl className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-2.5 text-xs">
          <div className="flex items-center gap-1.5 text-slate-700"><Clock className="h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden /><dt className="sr-only">Estimasi</dt><dd className="truncate font-semibold">{m.est_duration || "-"}</dd></div>
          <div className="flex items-center gap-1.5 text-slate-700"><Star className="h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden /><dt className="sr-only">Rating</dt><dd className="font-semibold tabular-nums">{m.rating_count ? `${Number(m.rating_avg ?? 0).toFixed(1)} (${m.rating_count})` : "Baru"}</dd></div>
          <div className="flex items-center justify-end gap-1.5 text-slate-900"><Ticket className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden /><dt className="sr-only">Tiket</dt><dd className="font-extrabold tabular-nums">{m.ticket_price > 0 ? rupiah(m.ticket_price) : "Gratis"}</dd></div>
        </dl>

        <span className="mt-auto inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 text-sm font-bold text-emerald-700 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
          Lihat Detail <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
