"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, Compass, Plus, Ticket, Users } from "lucide-react";
import { Card, Empty, Skeleton, StatusBadge } from "@/components/panel/ui";
import { Pager, allErrors, btnGhost, btnPrimary } from "@/components/panel/form";
import { api, formatDate, rupiah } from "@/lib/api";
import { pageInfo, type Booking, type Paged } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { useConfirm, useToast } from "@/components/ui/Feedback";

export default function UserBookingsPage() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<Paged<Booking>>(`/bookings?page=${page}&per_page=10`);
  const [msg, setMsg] = useState<string | null>(null);
  const info = pageInfo(data);
  const confirm = useConfirm();
  const toast = useToast();

  async function cancel(id: number) {
    if (!(await confirm({ title: "Batalkan booking?", message: "Booking ini akan dibatalkan dan tidak dapat dikembalikan.", confirmLabel: "Ya, batalkan", cancelLabel: "Kembali", danger: true }))) return;
    try { await api(`/bookings/${id}/cancel`, { method: "PATCH" }); reload(); toast.success("Booking dibatalkan."); } catch (e) { setMsg(allErrors(e)); }
  }

  return (
    <div className="space-y-4">
      {/* Judul ada di banner. Di sini hanya ringkasan jumlah dan satu aksi utama. */}
      <section className="hb-card flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="hb-mute text-sm">{loading ? "Memuat pemesanan" : error ? "Daftar pemesanan belum bisa dimuat" : <><span className="hb-num font-bold text-[var(--hb-ink)]">{info.total}</span> pemesanan</>}</p>
        <Link href="/user/booking/buat" className={btnPrimary}><Plus className="h-4 w-4" aria-hidden /> Booking baru</Link>
      </section>
      {msg && <p role="alert" className="hb-tone-rose hb-chip rounded-[var(--hb-r-md)] p-3 text-sm font-semibold">{msg}</p>}
      {loading ? <Skeleton className="h-48" /> : error ? <Card><Empty kind="error" text={error} action={<button type="button" onClick={reload} className={btnGhost}>Coba lagi</button>} /></Card> : !data?.data.length ? <Card><Empty title="Belum ada booking" text="Mulai dari memilih gunung tujuan, lalu ikuti empat langkah booking." icon={Ticket} action={<Link href="/user/destinasi" className={btnPrimary}><Compass className="h-4 w-4" aria-hidden /> Pilih gunung</Link>} /></Card> : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.data.map((b) => (
            <Card key={b.id} className="space-y-3">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {b.mountain?.thumbnail_url && <img src={b.mountain.thumbnail_url} alt="" className="h-16 w-16 rounded-[var(--hb-r-md)] object-cover" />}
                <div className="min-w-0 flex-1"><p className="truncate text-base font-extrabold">{b.mountain?.name}</p><p className="hb-mute text-[11px]"><span className="hb-num">{b.booking_code}</span> &middot; {b.hiking_type === "camp" ? "Camp" : "Tektok"}</p></div>
                <StatusBadge status={b.status} />
              </div>
              <p className="hb-mute flex flex-wrap gap-x-4 gap-y-1 text-xs"><span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" aria-hidden />{formatDate(b.hike_date)}</span><span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" aria-hidden />{b.participants} peserta</span><span className="hb-num font-bold text-[var(--hb-ink)]">{rupiah(b.total_price)}</span></p>
              <div className="flex gap-2"><Link href={`/user/booking/${b.id}`} className={`${btnGhost} flex-1`}>Lihat detail</Link>{b.status === "pending" && <button type="button" onClick={() => cancel(b.id)} className={`${btnGhost} text-[var(--hb-danger)]`}>Batalkan</button>}</div>
            </Card>
          ))}
        </div>
      )}
      <Pager page={info.page} last={info.last} onPage={setPage} />
    </div>
  );
}