"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, MessageSquare, Search, Star, Trash2 } from "lucide-react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import Stars from "@/components/reviews/Stars";
import { api, errMsg, formatDate } from "@/lib/api";

interface AdminReview {
  id: number; type: "mountain" | "platform"; category: string | null; rating: number; title: string | null; body: string;
  photos: string[]; author: string; verified: boolean; created_at: string; is_hidden: boolean;
  user: { id: number; name: string; email: string } | null; mountain: { id: number; name: string; slug: string } | null;
}
interface Res {
  data: AdminReview[]; meta: { current_page: number; last_page: number; total: number };
  stats: { total: number; hidden: number; average: number; by_type: Record<string, number>; by_category: { type: string; category: string; total: number }[] };
  categories: { mountain: string[]; platform: string[] };
}

const TABS = [{ id: "", label: "Semua" }, { id: "mountain", label: "Ulasan Gunung" }, { id: "platform", label: "Ulasan Platform" }] as const;

export default function AdminReviewsPage() {
  const [type, setType] = useState<"" | "mountain" | "platform">("");
  const [category, setCategory] = useState("");
  const [rating, setRating] = useState("");
  const [hidden, setHidden] = useState("");
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const [res, setRes] = useState<Res | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => { const t = setTimeout(() => { setTerm(q); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);

  const load = useCallback(async () => {
    setLoading(true);
    const p = new URLSearchParams({ page: String(page), per_page: "10" });
    if (type) p.set("type", type);
    if (category) p.set("category", category);
    if (rating) p.set("rating", rating);
    if (hidden) p.set("hidden", hidden);
    if (term) p.set("q", term);
    try { setRes(await api<Res>(`/admin/reviews?${p}`)); setMsg(""); } catch (e) { setMsg(errMsg(e)); } finally { setLoading(false); }
  }, [page, type, category, rating, hidden, term]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function toggle(r: AdminReview) {
    try { await api(`/admin/reviews/${r.id}/toggle`, { method: "PATCH" }); await load(); } catch (e) { setMsg(errMsg(e)); }
  }
  async function remove(r: AdminReview) {
    if (!confirm(`Hapus ulasan dari ${r.author}? Tindakan ini tidak bisa dibatalkan.`)) return;
    try { await api(`/admin/reviews/${r.id}`, { method: "DELETE" }); await load(); } catch (e) { setMsg(errMsg(e)); }
  }

  const cats = type === "mountain" ? res?.categories.mountain : type === "platform" ? res?.categories.platform : [];
  const count = (c: string) => res?.stats.by_category.filter((x) => x.category === c && (!type || x.type === type)).reduce((s, x) => s + x.total, 0) ?? 0;

  return (
    <UnifiedSidebar role="admin">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 sm:text-2xl">Ulasan Pendaki</h1>
          <p className="text-xs text-slate-500">Moderasi semua ulasan gunung dan ulasan platform. Admin melihat nama asli penulis.</p>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { l: "Total ulasan", v: res?.stats.total ?? 0 },
            { l: "Rata-rata rating", v: res ? res.stats.average.toFixed(1) : "0.0" },
            { l: "Ulasan gunung", v: res?.stats.by_type.mountain ?? 0 },
            { l: "Disembunyikan", v: res?.stats.hidden ?? 0 },
          ].map((c) => (
            <div key={c.l} className="rounded-3xl border border-slate-200 bg-white p-4"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{c.l}</p><p className="mt-1 text-2xl font-black text-slate-900">{c.v}</p></div>
          ))}
        </div>

        <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-3 sm:p-4">
          <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1">
            {TABS.map((t) => (
              <button key={t.id} type="button" onClick={() => { setType(t.id); setCategory(""); setPage(1); }} className={`rounded-xl px-2 py-2 text-xs font-bold ${type === t.id ? "bg-white text-emerald-800 shadow-sm" : "text-slate-500"}`}>{t.label}</button>
            ))}
          </div>
          {cats && cats.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {["", ...cats].map((c) => (
                <button key={c || "all"} type="button" onClick={() => { setCategory(c); setPage(1); }} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${category === c ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 bg-white text-slate-600"}`}>
                  {c || "Semua kategori"}{c ? ` (${count(c)})` : ""}
                </button>
              ))}
            </div>
          )}
          <div className="grid gap-2 sm:grid-cols-[1fr_140px_150px]">
            <label className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari isi ulasan atau nama penulis" className="input input-bordered w-full rounded-xl bg-white pl-9" /></label>
            <select value={rating} onChange={(e) => { setRating(e.target.value); setPage(1); }} aria-label="Filter rating" className="select select-bordered rounded-xl bg-white"><option value="">Semua rating</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} bintang</option>)}</select>
            <select value={hidden} onChange={(e) => { setHidden(e.target.value); setPage(1); }} aria-label="Filter status" className="select select-bordered rounded-xl bg-white"><option value="">Semua status</option><option value="0">Tampil</option><option value="1">Disembunyikan</option></select>
          </div>
        </div>

        {msg && <p role="alert" className="rounded-2xl bg-rose-500/10 p-3 text-xs font-semibold text-rose-600">{msg}</p>}
        {loading && !res && <p className="text-center text-xs font-semibold text-slate-400">Memuat ulasan...</p>}
        {res && res.data.length === 0 && <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500"><MessageSquare className="mx-auto mb-2 h-6 w-6 text-slate-400" />Tidak ada ulasan untuk filter ini.</div>}

        <ul className="space-y-3">
          {res?.data.map((r) => (
            <li key={r.id} className={`rounded-3xl border bg-white p-4 sm:p-5 ${r.is_hidden ? "border-amber-300/60 opacity-75" : "border-slate-200"}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-slate-900">{r.user?.name ?? "Pengguna dihapus"} <span className="font-medium text-slate-400">{r.user?.email}</span></p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{formatDate(r.created_at)} | {r.type === "platform" ? "Platform HikerBest" : r.mountain?.name ?? "Gunung"}{r.category ? ` | ${r.category}` : ""}</p>
                </div>
                <div className="flex items-center gap-2"><Stars value={r.rating} />{r.is_hidden && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">Disembunyikan</span>}</div>
              </div>
              {r.title && <p className="mt-2 text-sm font-extrabold text-slate-900">{r.title}</p>}
              <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{r.body}</p>
              {r.photos.length > 0 && <div className="mt-2 flex gap-2">{r.photos.map((s) => (
                <a key={s} href={s} target="_blank" rel="noreferrer" className="h-16 w-16 overflow-hidden rounded-lg border border-slate-200">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={s} alt="Foto ulasan" className="h-full w-full object-cover" /></a>
              ))}</div>}
              <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <button type="button" onClick={() => toggle(r)} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50">{r.is_hidden ? <><Eye className="h-3.5 w-3.5" /> Tampilkan</> : <><EyeOff className="h-3.5 w-3.5" /> Sembunyikan</>}</button>
                <button type="button" onClick={() => remove(r)} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-rose-200 px-4 text-xs font-bold text-rose-600 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /> Hapus</button>
              </div>
            </li>
          ))}
        </ul>

        {res && res.meta.last_page > 1 && (
          <div className="flex items-center justify-center gap-3">
            <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn btn-sm rounded-full disabled:opacity-40">Sebelumnya</button>
            <span className="text-xs font-bold text-slate-500">{res.meta.current_page} dari {res.meta.last_page}</span>
            <button type="button" disabled={page >= res.meta.last_page} onClick={() => setPage(page + 1)} className="btn btn-sm rounded-full disabled:opacity-40">Berikutnya</button>
          </div>
        )}
        <p className="flex items-center gap-1.5 text-[11px] text-slate-400"><Star className="h-3 w-3" /> Ulasan disembunyikan tidak tampil di halaman publik dan tidak dihitung dalam rating gunung.</p>
      </div>
    </UnifiedSidebar>
  );
}