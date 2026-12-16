"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, FileDown, Map as MapIcon, MapPinned } from "lucide-react";
import { Card, Empty, Skeleton, StatusBadge } from "@/components/panel/ui";
import { api, errMsg, formatDate } from "@/lib/api";
import { useApi } from "@/lib/useApi";

interface Booking { id: number; booking_code: string; hike_date: string; status: string; mountain?: { name: string; slug: string; thumbnail_url: string | null } }
interface OfflineMap { available: boolean; url: string | null; filename: string | null; note: string; mountain: { name: string } }

export default function PetaOfflinePage() {
  const { data, error, loading } = useApi<{ data: Booking[] }>("/bookings?per_page=50");
  const [maps, setMaps] = useState<Record<number, OfflineMap | string>>({});
  const [busy, setBusy] = useState<number | null>(null);

  async function open(id: number) {
    setBusy(id);
    try { const m = await api<OfflineMap>(`/bookings/${id}/offline-map`); setMaps((s) => ({ ...s, [id]: m })); }
    catch (e) { setMaps((s) => ({ ...s, [id]: errMsg(e) })); }
    finally { setBusy(null); }
  }

  if (loading) return <Skeleton className="h-64" />;
  if (error) return <Empty text={error} />;
  const list = (data?.data ?? []).filter((b) => ["approved", "ongoing", "completed"].includes(b.status));

  return (
    <div className="space-y-4">
      <Card title="Peta untuk dibawa mendaki" sub="Peta offline terbuka setelah booking disetujui admin. Unduh saat masih ada sinyal.">
        <div className="hb-glass-soft hb-tone-sky flex items-start gap-3 rounded-2xl p-3.5 text-sm">
          <MapPinned className="hb-ico mt-0.5 h-5 w-5 shrink-0" />
          <p className="hb-mute">Simpan berkas peta ke ponsel, lalu buka lewat aplikasi galeri atau pembaca PDF. Untuk berkas GPX, gunakan aplikasi peta yang mendukung GPX seperti OsmAnd atau Organic Maps.</p>
        </div>
      </Card>

      {list.length === 0 ? (
        <Card><Empty text="Belum ada booking yang disetujui." /><div className="mt-3 text-center"><Link href="/user/destinasi" className="btn rounded-full border-none bg-emerald-700 text-white">Pilih gunung</Link></div></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((b) => {
            const m = maps[b.id];
            return (
              <Card key={b.id} className="space-y-3">
                <div className="flex items-center gap-3">
                  {b.mountain?.thumbnail_url ? <img src={b.mountain.thumbnail_url} alt="" className="h-16 w-16 rounded-2xl object-cover" /> : <span className="hb-chip hb-tone-sky flex h-16 w-16 items-center justify-center rounded-2xl"><MapIcon className="h-7 w-7" /></span>}
                  <div className="min-w-0 flex-1"><p className="truncate text-base font-black">{b.mountain?.name}</p><p className="hb-mute text-xs">{formatDate(b.hike_date)} &middot; {b.booking_code}</p></div>
                  <StatusBadge status={b.status} />
                </div>
                {typeof m === "string" && <p className="rounded-2xl bg-rose-500/10 p-3 text-sm font-semibold text-rose-600">{m}</p>}
                {m && typeof m !== "string" && (
                  <div className="space-y-2">
                    <p className="hb-mute text-sm">{m.note}</p>
                    {m.available && m.url && <a href={m.url} target="_blank" rel="noopener noreferrer" download className="btn w-full rounded-full border-none bg-emerald-700 text-white hover:bg-emerald-600"><Download className="h-4 w-4" /> Unduh {m.filename}</a>}
                  </div>
                )}
                {!m && <button type="button" onClick={() => open(b.id)} disabled={busy === b.id} className="btn w-full rounded-full border-none bg-sky-600 text-white hover:bg-sky-500"><FileDown className="h-4 w-4" /> {busy === b.id ? "Memeriksa" : "Buka peta offline"}</button>}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}