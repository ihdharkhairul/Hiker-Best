"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Camera, MessageSquarePlus, ShieldAlert, Trash2, X } from "lucide-react";
import { api, errMsg, formatDate } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useConfirm, useToast } from "@/components/ui/Feedback";
import Stars from "./Stars";
import ReviewForm, { MOUNTAIN_CATEGORIES } from "./ReviewForm";

export interface PublicReview {
  id: number; category: string | null; rating: number; title: string | null; body: string;
  photos: string[]; author: string; verified: boolean; created_at: string;
}
interface Summary { average: number; count: number; distribution: Record<string, number> }
interface ListRes { summary: Summary; data: PublicReview[]; meta: { current_page: number; last_page: number; total: number } }
interface MineRes { data: { id: number; mountain: { slug: string } | null }[] }
interface ReviewableRes { data: { booking_id: number; booking_code: string; hike_date: string; mountain: { slug: string; name: string } }[] }

export default function ReviewSection({ slug, mountainName }: { slug: string; mountainName: string }) {
  const { user, ready } = useAuth();
  const confirm = useConfirm();
  const [list, setList] = useState<PublicReview[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [page, setPage] = useState(1);
  const [last, setLast] = useState(1);
  const [category, setCategory] = useState("");
  const [rating, setRating] = useState(0);
  const [withPhoto, setWithPhoto] = useState(false);
  const [sort, setSort] = useState<"latest" | "top">("latest");
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [writing, setWriting] = useState(false);
  const [eligible, setEligible] = useState<ReviewableRes["data"][number] | null>(null);
  const [mineId, setMineId] = useState<number | null>(null);
  const [flash, setFlash] = useState("");

  const load = useCallback(async (p: number, append: boolean) => {
    setLoading(true);
    setFailed(false);
    const q = new URLSearchParams({ page: String(p), per_page: "6", sort });
    if (category) q.set("category", category);
    if (rating) q.set("rating", String(rating));
    if (withPhoto) q.set("with_photo", "1");
    try {
      const res = await api<ListRes>(`/mountains/${slug}/reviews?${q}`);
      setSummary(res.summary);
      setList((prev) => (append ? [...prev, ...res.data] : res.data));
      setPage(res.meta.current_page);
      setLast(res.meta.last_page);
    } catch { setFailed(true); } finally { setLoading(false); }
  }, [slug, category, rating, withPhoto, sort]);

  useEffect(() => { void Promise.resolve().then(() => load(1, false)); }, [load]);

  const loadMine = useCallback(async () => {
    if (!user || user.role !== "user") { setEligible(null); setMineId(null); return; }
    try {
      const [r, m] = await Promise.all([api<ReviewableRes>("/my/reviewable"), api<MineRes>("/my/reviews")]);
      setEligible(r.data.find((b) => b.mountain.slug === slug) ?? null);
      setMineId(m.data.find((x) => x.mountain?.slug === slug)?.id ?? null);
    } catch { /* tidak kritis */ }
  }, [user, slug]);
  useEffect(() => { void Promise.resolve().then(loadMine); }, [loadMine]);

  async function removeMine() {
    if (!mineId) return;
    if (!(await confirm({ title: "Hapus ulasanmu?", message: "Hapus ulasanmu untuk gunung ini? Tindakan ini tidak bisa dibatalkan.", danger: true }))) return;
    try { await api(`/reviews/${mineId}`, { method: "DELETE" }); setFlash("Ulasanmu dihapus."); await Promise.all([load(1, false), loadMine()]); } catch (e) { setFlash(errMsg(e)); }
  }

  const dist = summary?.distribution ?? {};
  const total = summary?.count ?? 0;

  return (
    <section aria-labelledby="ulasan-title" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="ulasan-title" className="text-xl font-black text-slate-900">Ulasan Pendaki</h2>
          <p className="text-xs text-slate-500">Dari pendaki yang sudah menyelesaikan pendakian {mountainName}. Nama disensor demi privasi.</p>
        </div>
        {ready && user?.role === "user" && eligible && !writing && (
          <button type="button" onClick={() => setWriting(true)} className="btn h-10 rounded-full border-none bg-emerald-700 px-5 text-white hover:bg-emerald-600"><MessageSquarePlus className="h-4 w-4" /> Tulis ulasan</button>
        )}
      </div>

      {flash && <p role="status" className="rounded-xl bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700">{flash}</p>}

      {writing && eligible && (
        <ReviewForm type="mountain" bookingId={eligible.booking_id} heading={`Ulasanmu untuk ${mountainName}`}
          onCancel={() => setWriting(false)} onDone={async () => { setWriting(false); setFlash("Terima kasih! Ulasanmu sudah terbit."); await Promise.all([load(1, false), loadMine()]); }} />
      )}

      {ready && !user && (
        <p className="rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-600">Ingin berbagi pengalaman? <Link href="/login" className="font-bold text-emerald-700 underline">Masuk</Link> lalu tulis ulasan setelah pendakianmu selesai.</p>
      )}
      {ready && user?.role === "user" && !eligible && !mineId && (
        <p className="rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-600">Ulasan gunung bisa ditulis setelah pendakianmu ke {mountainName} berstatus selesai.</p>
      )}
      {ready && user?.role === "admin" && (
        <p className="flex items-center gap-2 rounded-2xl border border-amber-300/50 bg-amber-50 p-3 text-xs text-amber-800"><ShieldAlert className="h-4 w-4 shrink-0" /> Moderasi ulasan dilakukan di <Link href="/admin/ulasan" className="font-bold underline">Panel Admin, menu Ulasan</Link>.</p>
      )}
      {mineId && (
        <p className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3 text-xs text-emerald-800">
          Kamu sudah mengulas gunung ini.
          <button type="button" onClick={removeMine} className="inline-flex items-center gap-1 font-bold text-rose-600"><Trash2 className="h-3.5 w-3.5" /> Hapus ulasanku</button>
        </p>
      )}

      {summary && total > 0 && (
        <div className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-4 sm:grid-cols-[170px_1fr] sm:p-5">
          <div className="text-center sm:border-r sm:border-slate-100 sm:pr-4">
            <p className="text-5xl font-black text-slate-900">{summary.average.toFixed(1)}</p>
            <div className="mt-1 flex justify-center"><Stars value={summary.average} size={18} /></div>
            <p className="mt-1 text-xs text-slate-500">{total} ulasan</p>
          </div>
          <div className="space-y-1.5">
            {[5, 4, 3, 2, 1].map((s) => (
              <button key={s} type="button" onClick={() => setRating(rating === s ? 0 : s)} className={`flex w-full items-center gap-2 rounded-lg px-1 py-0.5 text-xs ${rating === s ? "bg-amber-50" : ""}`}>
                <span className="w-9 font-bold text-slate-600">{s} bintang</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-amber-400" style={{ width: `${total ? ((dist[s] ?? 0) / total) * 100 : 0}%` }} /></span>
                <span className="w-7 text-right text-slate-500">{dist[s] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {["", ...MOUNTAIN_CATEGORIES].map((c) => (
          <button key={c || "all"} type="button" onClick={() => setCategory(c)} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${category === c ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 bg-white text-slate-600"}`}>{c || "Semua"}</button>
        ))}
        <button type="button" onClick={() => setWithPhoto((v) => !v)} className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold ${withPhoto ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 bg-white text-slate-600"}`}><Camera className="h-3.5 w-3.5" /> Dengan foto</button>
        <select value={sort} onChange={(e) => setSort(e.target.value as "latest" | "top")} aria-label="Urutkan" className="select select-sm ml-auto rounded-full border-slate-200 bg-white text-xs font-bold">
          <option value="latest">Terbaru</option><option value="top">Rating tertinggi</option>
        </select>
      </div>

      {failed && <p className="rounded-2xl bg-rose-500/10 p-3 text-xs font-semibold text-rose-600">Ulasan belum bisa dimuat. Pastikan server API berjalan.</p>}
      {!failed && !loading && list.length === 0 && <p className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">Belum ada ulasan yang cocok. Jadilah pendaki pertama yang berbagi cerita.</p>}

      <ul className="space-y-3">
        {list.map((r) => (
          <li key={r.id} className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 text-sm font-black text-white">{r.author.charAt(0).toUpperCase()}</span>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">{r.author}</p>
                  {r.verified && <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" /> Pendaki terverifikasi</p>}
                </div>
              </div>
              <p className="text-[11px] font-medium text-slate-400">{formatDate(r.created_at)}</p>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2"><Stars value={r.rating} />{r.category && <span className="rounded-full bg-slate-900/5 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">{r.category}</span>}</div>
            {r.title && <p className="mt-2 text-sm font-extrabold text-slate-900">{r.title}</p>}
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-700">{r.body}</p>
            {r.photos.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {r.photos.map((src, i) => (
                  <button key={src} type="button" onClick={() => setLightbox(src)} aria-label={`Lihat foto ${i + 1}`} className="h-20 w-20 overflow-hidden rounded-xl border border-slate-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Foto ulasan ${i + 1}`} loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />
                  </button>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>

      {loading && <p className="text-center text-xs font-semibold text-slate-400">Memuat ulasan...</p>}
      {!loading && page < last && <button type="button" onClick={() => load(page + 1, true)} className="btn btn-outline mx-auto flex h-11 rounded-full px-8">Muat lebih banyak</button>}

      {lightbox && (
        <div role="dialog" aria-modal="true" aria-label="Foto ulasan" onClick={() => setLightbox(null)} className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 p-4">
          <button type="button" aria-label="Tutup" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white"><X className="h-5 w-5" /></button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lightbox} alt="Foto ulasan diperbesar" className="max-h-full max-w-full rounded-2xl object-contain" />
        </div>
      )}
    </section>
  );
}