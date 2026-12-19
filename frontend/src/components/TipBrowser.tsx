"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BookOpen, Eye } from "lucide-react";
import { Empty, Segmented, Skeleton } from "@/components/panel/ui";
import { useApi } from "@/lib/useApi";
import type { Paged, Tip } from "@/lib/types";

/** Sama dengan pilihan kategori di form admin dan validasi backend (Admin\TipController::CATEGORIES). */
export const TIP_CATEGORIES = ["Semua", "Persiapan", "Peralatan", "Survival", "Kesehatan", "Darurat"] as const;
type Cat = (typeof TIP_CATEGORIES)[number];

export const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-");

/** Kartu satu artikel tips. */
export function TipCard({ t }: { t: Tip }) {
  return (
    <Link href={`/tips/${t.slug}`} className="hb-mt-card group flex h-full flex-col overflow-hidden rounded-3xl bg-white p-2 shadow-sm ring-1 ring-slate-200 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1.5 hover:shadow-xl hover:shadow-emerald-900/15 hover:ring-2 hover:ring-lime-300">
      <div className="relative h-40 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 to-amber-50">
        {t.thumbnail_url
          ? <img src={t.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.08]" />
          : <span className="flex h-full items-center justify-center text-emerald-700/40"><BookOpen className="h-10 w-10" aria-hidden /></span>}
        <span className="absolute left-3 top-3 rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-bold text-amber-700 backdrop-blur">{t.category}</span>
      </div>
      <div className="flex flex-1 flex-col px-3 pb-2 pt-3.5">
        <h2 className="text-base font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-emerald-700 sm:text-lg">{t.title}</h2>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-xs text-slate-500">
          <span>{fmtDate(t.created_at)}<span className="inline-flex items-center gap-1 pl-2"><Eye className="h-3.5 w-3.5" aria-hidden /><span className="tabular-nums">{t.views.toLocaleString("id-ID")}</span><span className="sr-only">kali dibaca</span></span></span>
          <span className="inline-flex items-center gap-1 font-bold text-emerald-700">Baca <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
        </div>
      </div>
    </Link>
  );
}

/** Daftar tips dari API (/tips) dengan filter kategori. Dipakai /tips (publik) dan /user/tips (panel). */
export default function TipBrowser() {
  const [cat, setCat] = useState<Cat>("Semua");
  const path = `/tips?per_page=50${cat === "Semua" ? "" : `&category=${encodeURIComponent(cat)}`}`;
  const { data, error, loading, reload } = useApi<Paged<Tip>>(path);

  return (
    <div className="space-y-5">
      <Segmented label="Kategori tips" options={TIP_CATEGORIES} value={cat} onChange={setCat} />
      {error && !data ? (
        <Empty kind="error" title="Tips belum bisa dimuat" text={error} action={<button type="button" onClick={reload} className="hb-btn hb-btn-primary">Coba lagi</button>} />
      ) : loading || !data ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-72 rounded-3xl" />)}</div>
      ) : data.data.length === 0 ? (
        <Empty title="Belum ada tips" text={cat === "Semua" ? "Artikel tips belum diterbitkan." : `Belum ada tips di kategori ${cat}.`} />
      ) : (
        <div data-stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.data.map((t) => <TipCard key={t.id} t={t} />)}</div>
      )}
    </div>
  );
}
