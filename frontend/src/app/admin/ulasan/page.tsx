"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, MessageSquare, Search, Star, Trash2 } from "lucide-react";
import Stars from "@/components/reviews/Stars";
import { api, errMsg, formatDate } from "@/lib/api";
import { useConfirm, useToast } from "@/components/ui/Feedback";
import { Empty, Skeleton } from "@/components/panel/ui";
import { Pager, inputCls } from "@/components/panel/form";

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
  const confirm = useConfirm();
  const toast = useToast();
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
    if (!(await confirm({ title: "Hapus ulasan?", message: `Hapus ulasan dari ${r.author}? Tindakan ini tidak bisa dibatalkan.`, danger: true }))) return;
    try { await api(`/admin/reviews/${r.id}`, { method: "DELETE" }); await load(); toast.success("Ulasan dihapus."); } catch (e) { setMsg(errMsg(e)); }
  }

  const cats = type === "mountain" ? res?.categories.mountain : type === "platform" ? res?.categories.platform : [];
  const count = (c: string) => res?.stats.by_category.filter((x) => x.category === c && (!type || x.type === type)).reduce((s, x) => s + x.total, 0) ?? 0;

  return (
      <div className="space-y-4">
        <p className="hb-mute text-sm">Moderasi semua ulasan gunung dan ulasan platform. Admin melihat nama asli penulis.</p>

        {res && <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { l: "Total ulasan", v: res?.stats.total ?? 0 },
            { l: "Rata-rata rating", v: res ? res.stats.average.toFixed(1) : "0.0" },
            { l: "Ulasan gunung", v: res?.stats.by_type.mountain ?? 0 },
            { l: "Disembunyikan", v: res?.stats.hidden ?? 0 },
          ].map((c) => (
            <div key={c.l} className="hb-card p-4"><p className="hb-mute text-xs font-bold">{c.l}</p><p className="hb-num mt-1 text-2xl font-bold">{c.v}</p></div>
          ))}
        </div>}

        <div className="hb-card space-y-3 p-3 sm:p-4">
          <div role="group" aria-label="Jenis ulasan" className="grid grid-cols-3 gap-1 rounded-[var(--hb-r-lg)] border border-[var(--hb-line)] p-1">
            {TABS.map((t) => (
              <button key={t.id} type="button" aria-pressed={type === t.id} onClick={() => { setType(t.id); setCategory(""); setPage(1); }} className={`min-h-11 rounded-[var(--hb-r-md)] px-2 text-sm font-bold ${type === t.id ? "bg-[var(--hb-forest)] text-[var(--hb-surface)]" : "hb-mute hover:bg-[var(--hb-surface-2)]"}`}>{t.label}</button>
            ))}
          </div>
          {cats && cats.length > 0 && (
            <div role="group" aria-label="Kategori" className="flex flex-wrap gap-2">
              {["", ...cats].map((c) => (
                <button key={c || "all"} type="button" aria-pressed={category === c} onClick={() => { setCategory(c); setPage(1); }} className={`min-h-11 rounded-[var(--hb-r-md)] border px-3 text-xs font-bold ${category === c ? "border-[var(--hb-forest)] bg-[var(--hb-forest)] text-[var(--hb-surface)]" : "hb-mute border-[var(--hb-line)] hover:bg-[var(--hb-surface-2)]"}`}>
                  {c || "Semua kategori"}{c ? ` (${count(c)})` : ""}
                </button>
              ))}
            </div>
          )}
          <div className="grid gap-2 sm:grid-cols-[1fr_140px_150px]">
            <label className="relative"><Search className="hb-mute pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari isi ulasan atau nama penulis" aria-label="Cari ulasan" className={`${inputCls} pl-9`} /></label>
            <select value={rating} onChange={(e) => { setRating(e.target.value); setPage(1); }} aria-label="Filter rating" className={inputCls}><option value="">Semua rating</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} bintang</option>)}</select>
            <select value={hidden} onChange={(e) => { setHidden(e.target.value); setPage(1); }} aria-label="Filter status" className={inputCls}><option value="">Semua status</option><option value="0">Tampil</option><option value="1">Disembunyikan</option></select>
          </div>
        </div>

        {msg && <p role="alert" className="hb-tone-rose hb-chip rounded-[var(--hb-r-md)] p-3 text-sm font-semibold">{msg}</p>}
        {loading && !res && <div className="space-y-3"><Skeleton className="h-32" /><Skeleton className="h-32" /></div>}
        {res && res.data.length === 0 && <div className="hb-card p-4"><Empty text="Tidak ada ulasan untuk filter ini." icon={MessageSquare} /></div>}

        <ul className="space-y-3">
          {res?.data.map((r) => (
            <li key={r.id} className={`hb-card p-4 sm:p-5 ${r.is_hidden ? "border-l-[3px] border-l-[var(--hb-warn)]" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold">{r.user?.name ?? "Pengguna dihapus"} <span className="hb-mute font-medium">{r.user?.email}</span></p>
                  <p className="hb-mute mt-0.5 text-[11px]">{formatDate(r.created_at)} &middot; {r.type === "platform" ? "Platform HikerBest" : r.mountain?.name ?? "Gunung"}{r.category ? ` · ${r.category}` : ""}</p>
                </div>
                <div className="flex items-center gap-2"><Stars value={r.rating} />{r.is_hidden && <span className="hb-tone-amber hb-chip rounded-[var(--hb-r-sm)] px-2 py-0.5 text-[11px] font-bold">Disembunyikan</span>}</div>
              </div>
              {r.title && <p className="mt-2 text-sm font-extrabold">{r.title}</p>}
              <p className="mt-1 whitespace-pre-line text-sm">{r.body}</p>
              {r.photos.length > 0 && <div className="mt-2 flex gap-2">{r.photos.map((s) => (
                <a key={s} href={s} target="_blank" rel="noreferrer" className="h-16 w-16 overflow-hidden rounded-[var(--hb-r-sm)] border border-[var(--hb-line)]">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={s} alt="Foto ulasan" className="h-full w-full object-cover" /></a>
              ))}</div>}
              <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--hb-line)] pt-3">
                <button type="button" onClick={() => toggle(r)} className="hb-btn hb-btn-ghost text-xs">{r.is_hidden ? <><Eye className="h-3.5 w-3.5" aria-hidden /> Tampilkan</> : <><EyeOff className="h-3.5 w-3.5" aria-hidden /> Sembunyikan</>}</button>
                <button type="button" onClick={() => remove(r)} className="hb-btn hb-btn-ghost text-xs text-[var(--hb-danger)]"><Trash2 className="h-3.5 w-3.5" aria-hidden /> Hapus</button>
              </div>
            </li>
          ))}
        </ul>

        {res && <Pager page={res.meta.current_page} last={res.meta.last_page} onPage={setPage} />}
        <p className="hb-mute flex items-center gap-1.5 text-xs"><Star className="h-3 w-3" aria-hidden /> Ulasan disembunyikan tidak tampil di halaman publik dan tidak dihitung dalam rating gunung.</p>
      </div>
  );
}