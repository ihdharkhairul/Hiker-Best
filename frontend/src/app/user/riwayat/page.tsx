"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Compass, Mountain } from "lucide-react";
import { Card, Empty, LoadError, Skeleton } from "@/components/panel/ui";
import { btnPrimary } from "@/components/panel/form";
import { useApi } from "@/lib/useApi";
import type { Booking, Certificate, Paged } from "@/lib/types";

const date = (d?: string | null) => (d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-");

/** Riwayat = booking berstatus selesai (/bookings), dicocokkan dengan sertifikatnya (/history) lewat booking_id. */
export default function UserRiwayatPage() {
  const bk = useApi<Paged<Booking>>("/bookings?per_page=100");
  const ct = useApi<{ data: Certificate[] }>("/history");

  const rows = useMemo(() => {
    const byBooking = new Map((ct.data?.data ?? []).map((c) => [c.booking_id, c]));
    return (bk.data?.data ?? []).filter((b) => b.status === "completed").map((b) => ({ b, cert: byBooking.get(b.id) }));
  }, [bk.data, ct.data]);

  const error = bk.error || ct.error;
  if (error && !(bk.data && ct.data)) return <Card><LoadError what="Riwayat pendakian" error={error} onRetry={() => { bk.reload(); ct.reload(); }} /></Card>;
  if (!bk.data || !ct.data) return <div className="space-y-3"><Skeleton className="h-20" /><Skeleton className="h-20" /></div>;
  if (rows.length === 0) {
    return <Card><Empty title="Belum ada pendakian selesai" text="Riwayat muncul setelah admin menandai pendakianmu selesai." icon={Mountain} action={<Link href="/user/destinasi" className={btnPrimary}><Compass className="h-4 w-4" aria-hidden /> Pilih gunung</Link>} /></Card>;
  }
  return (
    <ol className="space-y-3">
      {rows.map(({ b, cert }) => (
        <li key={b.id}>
          <Link href={`/user/booking/${b.id}`} className="hb-card flex flex-wrap items-center justify-between gap-4 p-5 transition-shadow hover:shadow-[var(--hb-shadow-2)]">
            <div className="flex items-center gap-4">
              <span className="hb-icon-tile"><Mountain className="h-5 w-5" aria-hidden /></span>
              <div>
                <h3 className="font-extrabold">{b.mountain?.name ?? "Gunung"} {b.mountain && <span className="hb-mute hb-num text-sm font-semibold">{b.mountain.altitude.toLocaleString("id-ID")} mdpl</span>}</h3>
                <p className="hb-mute text-xs">{date(b.hike_date)}{b.trail ? <> &middot; Jalur {b.trail}</> : null} &middot; {b.hiking_type === "camp" ? "Berkemah" : "Tektok (pulang hari)"}</p>
              </div>
            </div>
            <span className={`${cert ? "hb-tone-emerald" : "hb-tone-amber"} hb-chip inline-flex items-center gap-1.5 rounded-[var(--hb-r-sm)] px-2 py-0.5 text-[11px] font-bold`}>
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />{cert ? <>Sertifikat <span className="hb-num">{cert.cert_number}</span></> : "Sertifikat belum terbit"}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
