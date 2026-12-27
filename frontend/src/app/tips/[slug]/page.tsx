"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, Eye, UserRound } from "lucide-react";
import { Empty, Skeleton } from "@/components/panel/ui";
import { fmtDate } from "@/components/TipBrowser";
import { useApi } from "@/lib/useApi";
import type { Tip } from "@/lib/types";
import { sanitizeTipHtml } from "@/lib/tipContent";
import TipCover from "@/components/TipCover";

/** Detail tips dari API (/tips/{slug}). Isi artikel ditulis admin dengan baris kosong sebagai pemisah paragraf. */
export default function DetailTipsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, error, loading, reload } = useApi<{ tip: Tip; related: Tip[] }>(`/tips/${encodeURIComponent(slug)}`);
  const back = <Link href="/tips" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--hb-mute)] hover:text-[var(--hb-forest)]"><ArrowLeft className="h-4 w-4" aria-hidden /> Semua tips</Link>;

  if (error && !data) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">{back}
        <Empty kind="error" title="Artikel belum bisa dimuat" text={error}
          action={<div className="flex flex-wrap justify-center gap-2"><button type="button" onClick={reload} className="hb-btn hb-btn-primary">Coba lagi</button><Link href="/tips" className="hb-btn hb-btn-ghost">Kembali ke tips</Link></div>} />
      </div>
    );
  }
  if (loading || !data) return <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">{back}<Skeleton className="h-12" /><Skeleton className="h-96" /></div>;

  const { tip, related } = data;
  const raw = tip.content ?? "";
  const isHtml = /<\/?[a-z][\s\S]*>/i.test(raw);
  const html = isHtml ? sanitizeTipHtml(raw) : "";
  const paras = isHtml ? [] : raw.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12">
      <article className="hb-card space-y-6 p-6 sm:p-10 lg:col-span-8">
        {back}
        <div>
          <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-200">{tip.category}</span>
          <h1 className="mt-3 text-2xl font-black leading-tight sm:text-4xl">{tip.title}</h1>
          <p className="hb-mute mt-3 flex flex-wrap gap-x-4 gap-y-1 border-b border-[var(--hb-line)] pb-4 text-sm">
            {tip.author?.name && <span className="inline-flex items-center gap-1.5"><UserRound className="h-4 w-4" aria-hidden />{tip.author.name}</span>}
            <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" aria-hidden />{fmtDate(tip.created_at)}</span>
            <span className="inline-flex items-center gap-1.5"><Eye className="h-4 w-4" aria-hidden /><span className="tabular-nums">{tip.views.toLocaleString("id-ID")}</span> kali dibaca</span>
          </p>
        </div>
        <div className="h-56 overflow-hidden rounded-2xl sm:h-72"><TipCover title={tip.title} category={tip.category} src={tip.thumbnail_url} /></div>
        {isHtml
          ? <div className="hb-prose" dangerouslySetInnerHTML={{ __html: html }} />
          : <div className="space-y-4 text-base leading-relaxed">{paras.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}</div>}
      </article>

      <aside className="hb-card space-y-3 p-5 lg:sticky lg:top-24 lg:col-span-4">
        <h2 className="font-extrabold">Artikel terkait</h2>
        {related.length > 0 ? related.map((r) => (
          <Link key={r.id} href={`/tips/${r.slug}`} className="block rounded-2xl border border-[var(--hb-line)] p-3.5 transition-colors hover:border-[var(--hb-forest)]">
            <span className="block text-sm font-bold">{r.title}</span>
            <span className="hb-mute mt-1 block text-xs">{r.category}</span>
          </Link>
        )) : <p className="hb-mute text-sm">Belum ada artikel lain di kategori ini.</p>}
      </aside>
    </div>
  );
}
