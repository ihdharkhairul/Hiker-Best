"use client";

import Link from "next/link";
import { useState } from "react";
import { BookOpen, ArrowRight } from "lucide-react";
import { MOCK_TIPS } from "@/lib/mockData";

const CATEGORIES = ["Semua", "Persiapan", "Peralatan", "Survival", "Kesehatan", "Darurat"];

export default function TipsPage() {
  const [cat, setCat] = useState("Semua");
  const filtered = cat === "Semua" ? MOCK_TIPS : MOCK_TIPS.filter((t) => t.category === cat);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="liquid-glass rounded-3xl p-8 text-center">
        <span className="badge badge-soft badge-warning font-bold mb-2">Panduan Mendaki</span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900">Tips <span className="text-amber-600">Pendakian</span></h1>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {CATEGORIES.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`btn btn-sm rounded-full ${cat === c ? "bg-emerald-600 text-white border-none" : "bg-white border-slate-200 text-slate-600"}`}>{c}</button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((t) => (
          <Link key={t.id} href={`/tips/${t.slug}`} className="group rounded-3xl bg-white border border-slate-200 p-6 shadow-xs hover:shadow-xl transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4"><span className="badge badge-soft badge-warning font-bold">{t.category}</span><BookOpen className="h-5 w-5 text-amber-500" /></div>
              <h2 className="text-lg font-extrabold text-slate-900 group-hover:text-emerald-700">{t.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{t.excerpt}</p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400">{t.created_at} · {t.views} views</span>
              <span className="font-bold text-emerald-600 flex items-center gap-1">Baca <ArrowRight className="h-3.5 w-3.5" /></span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}