"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MessageSquarePlus, Trash2 } from "lucide-react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import Stars from "@/components/reviews/Stars";
import ReviewForm from "@/components/reviews/ReviewForm";
import { api, errMsg, formatDate } from "@/lib/api";

interface Reviewable { data: { booking_id: number; booking_code: string; hike_date: string; mountain: { name: string; slug: string } }[]; has_platform_review: boolean }
interface Mine { data: { id: number; type: string; category: string | null; rating: number; title: string | null; body: string; created_at: string; is_hidden: boolean; mountain: { name: string; slug: string } | null }[] }

export default function UserReviewsPage() {
  const [todo, setTodo] = useState<Reviewable | null>(null);
  const [mine, setMine] = useState<Mine["data"]>([]);
  const [form, setForm] = useState<{ type: "mountain" | "platform"; bookingId?: number; heading: string } | null>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([api<Reviewable>("/my/reviewable"), api<Mine>("/my/reviews")]);
      setTodo(a); setMine(b.data);
    } catch (e) { setMsg(errMsg(e)); }
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function remove(id: number) {
    if (!confirm("Hapus ulasan ini?")) return;
    try { await api(`/reviews/${id}`, { method: "DELETE" }); await load(); } catch (e) { setMsg(errMsg(e)); }
  }

  return (
    <UnifiedSidebar role="user">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 sm:text-2xl">Ulasan Saya</h1>
          <p className="text-xs text-slate-500">Bagikan pengalamanmu dengan foto agar pendaki lain bisa menilai gunung dengan lebih yakin. Namamu disensor di halaman publik.</p>
        </div>
        {msg && <p role="status" className="rounded-2xl bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-700">{msg}</p>}

        {form && <ReviewForm type={form.type} bookingId={form.bookingId} heading={form.heading} onCancel={() => setForm(null)} onDone={async () => { setForm(null); setMsg("Terima kasih! Ulasanmu sudah terbit."); await load(); }} />}

        <section className="space-y-2">
          <h2 className="text-sm font-extrabold text-slate-900">Pendakian yang belum diulas</h2>
          {todo && todo.data.length === 0 && <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center text-xs text-slate-500">Belum ada pendakian selesai yang menunggu ulasan. Selesaikan pendakianmu dulu, lalu ulasanmu bisa ditulis di sini.</p>}
          {todo?.data.map((b) => (
            <div key={b.booking_id} className="flex flex-wrap items-center justify-between gap-2 rounded-3xl border border-slate-200 bg-white p-4">
              <div><p className="text-sm font-extrabold text-slate-900">{b.mountain.name}</p><p className="text-[11px] text-slate-500">{b.booking_code} | {formatDate(b.hike_date)}</p></div>
              <button type="button" onClick={() => setForm({ type: "mountain", bookingId: b.booking_id, heading: `Ulasanmu untuk ${b.mountain.name}` })} className="btn h-10 rounded-full border-none bg-emerald-700 px-5 text-white hover:bg-emerald-600"><MessageSquarePlus className="h-4 w-4" /> Tulis ulasan</button>
            </div>
          ))}
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-extrabold text-slate-900">Ulasan platform HikerBest</h2>
          {todo?.has_platform_review ? (
            <p className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">Kamu sudah mengirim ulasan platform. Terima kasih!</p>
          ) : (
            <button type="button" onClick={() => setForm({ type: "platform", heading: "Bagaimana pengalamanmu memakai HikerBest?" })} className="btn h-10 rounded-full border border-emerald-600 bg-white px-5 text-emerald-800"><MessageSquarePlus className="h-4 w-4" /> Beri ulasan platform</button>
          )}
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-extrabold text-slate-900">Ulasan yang sudah kamu tulis</h2>
          {mine.length === 0 && <p className="text-xs text-slate-500">Belum ada.</p>}
          {mine.map((r) => (
            <div key={r.id} className="rounded-3xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-slate-900">{r.type === "platform" ? "Platform HikerBest" : r.mountain ? <Link href={`/user/destinasi/${r.mountain.slug}`} className="hover:underline">{r.mountain.name}</Link> : "Gunung"}</p>
                <Stars value={r.rating} />
              </div>
              <p className="mt-1 text-[11px] text-slate-500">{formatDate(r.created_at)}{r.category ? ` | ${r.category}` : ""}{r.is_hidden ? " | Disembunyikan admin" : ""}</p>
              <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{r.body}</p>
              <button type="button" onClick={() => remove(r.id)} className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-rose-600"><Trash2 className="h-3.5 w-3.5" /> Hapus</button>
            </div>
          ))}
        </section>
      </div>
    </UnifiedSidebar>
  );
}