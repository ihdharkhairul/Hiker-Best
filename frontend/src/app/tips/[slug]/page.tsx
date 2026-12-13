"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Eye, Calendar } from "lucide-react";
import { MOCK_TIPS } from "@/lib/mockData";

export default function DetailTipsPage() {
  const { slug } = useParams<{ slug: string }>();
  const tip = MOCK_TIPS.find((t) => t.slug === slug) || MOCK_TIPS[0];
  const related = MOCK_TIPS.filter((t) => t.id !== tip.id && t.category === tip.category).slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <article className="lg:col-span-8 rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 space-y-6">
        <div className="flex items-center justify-between">
          <span className="badge badge-soft badge-warning font-bold">{tip.category}</span>
          <Link href="/tips" className="text-xs font-bold text-slate-500 hover:text-emerald-600 flex items-center gap-1"><ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Tips</Link>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">{tip.title}</h1>
        <div className="flex items-center gap-4 text-xs text-slate-500 pb-4 border-b border-slate-100">
          <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {tip.created_at}</span>
          <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {tip.views} views</span>
        </div>
        <div className="space-y-4 text-slate-700 leading-relaxed">
          <p className="font-medium text-slate-800">{tip.excerpt}</p>
          {tip.content.map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-5 space-y-2.5">
          <h3 className="font-extrabold text-emerald-900 text-sm">Poin Penting:</h3>
          {tip.highlights.map((h) => (
            <div key={h} className="flex items-center gap-2 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> {h}</div>
          ))}
        </div>
      </article>
      <aside className="lg:col-span-4 space-y-4 sticky top-24">
        <div className="liquid-glass rounded-3xl p-5 space-y-3">
          <h3 className="font-extrabold text-slate-900">Artikel Terkait</h3>
          {related.length > 0 ? related.map((r) => (
            <Link key={r.id} href={`/tips/${r.slug}`} className="block rounded-2xl bg-white/80 p-3.5 hover:bg-white border border-slate-100 transition-colors">
              <div className="text-sm font-bold text-slate-900">{r.title}</div>
              <div className="text-xs text-slate-500 mt-1">{r.category}</div>
            </Link>
          )) : <p className="text-xs text-slate-500">Tidak ada artikel terkait.</p>}
        </div>
      </aside>
    </div>
  );
}