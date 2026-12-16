"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, Plus, Users } from "lucide-react";
import { Card, Empty, Skeleton, StatusBadge } from "@/components/panel/ui";
import { Pager, allErrors, btnPrimary } from "@/components/panel/form";
import { api, formatDate, rupiah } from "@/lib/api";
import { pageInfo, type Booking, type Paged } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export default function UserBookingsPage() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<Paged<Booking>>(`/bookings?page=${page}&per_page=10`);
  const [msg, setMsg] = useState<string | null>(null);
  const info = pageInfo(data);

  async function cancel(id: number) {
    if (!window.confirm("Batalkan booking ini?")) return;
    try { await api(`/bookings/${id}/cancel`, { method: "PATCH" }); reload(); } catch (e) { setMsg(allErrors(e)); }
  }

  return (
    <div className="space-y-4">
      <Card title="Booking Saya" sub={`${info.total} pemesanan`} action={<Link href="/user/booking/buat" className={`${btnPrimary} btn-sm`}><Plus className="h-4 w-4" /> Booking baru</Link>}>
        {msg && <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm font-semibold text-rose-600">{msg}</p>}
      </Card>
      {loading ? <Skeleton className="h-48" /> : error ? <Empty text={error} /> : !data?.data.length ? <Card><Empty text="Belum ada booking." /></Card> : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.data.map((b) => (
            <Card key={b.id} className="space-y-3">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {b.mountain?.thumbnail_url && <img src={b.mountain.thumbnail_url} alt="" className="h-16 w-16 rounded-2xl object-cover" />}
                <div className="min-w-0 flex-1"><p className="truncate text-base font-black">{b.mountain?.name}</p><p className="hb-mute text-[11px]">{b.booking_code} &middot; {b.hiking_type === "camp" ? "Camp" : "Tektok"}</p></div>
                <StatusBadge status={b.status} />
              </div>
              <p className="hb-mute flex flex-wrap gap-x-4 gap-y-1 text-xs"><span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{formatDate(b.hike_date)}</span><span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{b.participants} peserta</span><span className="font-bold text-[var(--p-ink)]">{rupiah(b.total_price)}</span></p>
              <div className="flex gap-2"><Link href={`/user/booking/${b.id}`} className="btn btn-sm flex-1 rounded-full border-none bg-emerald-700 text-white">Detail</Link>{b.status === "pending" && <button type="button" onClick={() => cancel(b.id)} className="btn btn-sm rounded-full border border-rose-400 bg-transparent text-rose-600">Batalkan</button>}</div>
            </Card>
          ))}
        </div>
      )}
      <Pager page={info.page} last={info.last} onPage={setPage} />
    </div>
  );
}