"use client";

import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { fmtDate } from "@/components/TipBrowser";
import { useApi } from "@/lib/useApi";
import type { Paged, Tip } from "@/lib/types";

/** Tiga tips terbaru dari API untuk landing. Tampilan kartu sama seperti sebelumnya; disembunyikan bila API belum tersedia. */
export default function LandingTips() {
  const { data, error } = useApi<Paged<Tip>>("/tips?per_page=3");
  if (error && !data) return <p className="text-sm font-medium text-slate-500">Tips belum bisa dimuat. Coba buka halaman Tips beberapa saat lagi.</p>;
  if (!data) return <div className="grid grid-cols-1 gap-6 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-52 animate-pulse rounded-3xl bg-white/70" />)}</div>;
  if (data.data.length === 0) return <p className="text-sm font-medium text-slate-500">Belum ada tips yang diterbitkan.</p>;
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {data.data.slice(0, 3).map((t) => (
        <Link key={t.id} href={`/tips/${t.slug}`} className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:shadow-xl">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600"><BookOpen className="h-6 w-6" aria-hidden /></div>
          <span className="badge badge-soft badge-warning mb-2 text-xs font-bold">{t.category}</span>
          <h3 className="text-lg font-extrabold text-slate-900 transition-colors group-hover:text-emerald-600">{t.title}</h3>
          <p className="mt-2 text-sm text-slate-500">{fmtDate(t.created_at)}</p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-600">Baca selengkapnya <ArrowRight className="h-3.5 w-3.5" aria-hidden /></span>
        </Link>
      ))}
    </div>
  );
}
