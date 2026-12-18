"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MessageSquarePlus, MessageSquareText, Trash2 } from "lucide-react";
import Stars from "@/components/reviews/Stars";
import ReviewForm from "@/components/reviews/ReviewForm";
import { Card, Empty, Skeleton } from "@/components/panel/ui";
import { btnGhost, btnPrimary } from "@/components/panel/form";
import { api, errMsg, formatDate } from "@/lib/api";
import { useConfirm, useToast } from "@/components/ui/Feedback";

interface Reviewable { data: { booking_id: number; booking_code: string; hike_date: string; mountain: { name: string; slug: string } }[]; has_platform_review: boolean }
interface Mine { data: { id: number; type: string; category: string | null; rating: number; title: string | null; body: string; created_at: string; is_hidden: boolean; mountain: { name: string; slug: string } | null }[] }

export default function UserReviewsPage() {
  const confirm = useConfirm();
  const toast = useToast();
  const [todo, setTodo] = useState<Reviewable | null>(null);
  const [mine, setMine] = useState<Mine["data"] | null>(null);
  const [form, setForm] = useState<{ type: "mountain" | "platform"; bookingId?: number; heading: string } | null>(null);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([api<Reviewable>("/my/reviewable"), api<Mine>("/my/reviews")]);
      setTodo(a); setMine(b.data); setErr("");
    } catch (e) { setErr(errMsg(e)); }
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function remove(id: number) {
    if (!(await confirm({ title: "Hapus ulasan?", message: "Hapus ulasan ini? Tindakan ini tidak bisa dibatalkan.", danger: true }))) return;
    try { await api(`/reviews/${id}`, { method: "DELETE" }); await load(); toast.success("Ulasan dihapus."); } catch (e) { setErr(errMsg(e)); }
  }

  if (err && !todo) return <Card><Empty kind="error" text={err} action={<button type="button" onClick={() => void load()} className={btnGhost}>Coba lagi</button>} /></Card>;
  if (!todo || !mine) return <div className="space-y-3"><Skeleton className="h-24" /><Skeleton className="h-40" /></div>;

  return (
    <div className="space-y-4">
      <p className="hb-mute text-sm">Bagikan pengalamanmu dengan foto agar pendaki lain bisa menilai gunung dengan lebih yakin. Namamu disensor di halaman publik.</p>
      {err && <p role="alert" className="hb-tone-rose hb-chip rounded-[var(--hb-r-md)] p-3 text-sm font-semibold">{err}</p>}

      {form && <ReviewForm type={form.type} bookingId={form.bookingId} heading={form.heading} onCancel={() => setForm(null)} onDone={async () => { setForm(null); toast.success("Terima kasih! Ulasanmu sudah terbit."); await load(); }} />}

      <Card title="Menunggu ulasanmu" sub="Pendakian selesai yang belum kamu ulas">
        {todo.data.length === 0 ? <Empty text="Belum ada pendakian selesai yang menunggu ulasan. Setelah pendakianmu selesai, ulasannya bisa ditulis di sini." icon={MessageSquareText} /> : (
          <ul className="divide-y divide-[var(--hb-line)]">
            {todo.data.map((b) => (
              <li key={b.booking_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div><p className="text-sm font-extrabold">{b.mountain.name}</p><p className="hb-mute text-[11px]"><span className="hb-num">{b.booking_code}</span> &middot; {formatDate(b.hike_date)}</p></div>
                <button type="button" onClick={() => setForm({ type: "mountain", bookingId: b.booking_id, heading: `Ulasanmu untuk ${b.mountain.name}` })} className={btnPrimary}><MessageSquarePlus className="h-4 w-4" aria-hidden /> Tulis ulasan</button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Ulasan platform HikerBest">
        {todo.has_platform_review
          ? <p className="hb-mute text-sm">Kamu sudah mengirim ulasan platform. Terima kasih!</p>
          : <button type="button" onClick={() => setForm({ type: "platform", heading: "Bagaimana pengalamanmu memakai HikerBest?" })} className={btnGhost}><MessageSquarePlus className="h-4 w-4" aria-hidden /> Beri ulasan platform</button>}
      </Card>

      <Card title="Ulasan yang sudah kamu tulis" sub={`${mine.length} ulasan`}>
        {mine.length === 0 ? <Empty text="Kamu belum menulis ulasan." /> : (
          <ul className="space-y-3">
            {mine.map((r) => (
              <li key={r.id} className="rounded-[var(--hb-r-md)] border border-[var(--hb-line)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-extrabold">{r.type === "platform" ? "Platform HikerBest" : r.mountain ? <Link href={`/user/destinasi/${r.mountain.slug}`} className="hover:underline">{r.mountain.name}</Link> : "Gunung"}</p>
                  <Stars value={r.rating} />
                </div>
                <p className="hb-mute mt-1 text-[11px]">{formatDate(r.created_at)}{r.category ? ` · ${r.category}` : ""}{r.is_hidden ? " · Disembunyikan admin" : ""}</p>
                <p className="mt-2 whitespace-pre-line text-sm">{r.body}</p>
                <button type="button" onClick={() => remove(r.id)} className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-[var(--hb-danger)]"><Trash2 className="h-3.5 w-3.5" aria-hidden /> Hapus ulasan</button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
