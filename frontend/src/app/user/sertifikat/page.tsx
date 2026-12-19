"use client";

import Link from "next/link";
import { Award, ExternalLink, Printer } from "lucide-react";
import { Card, Empty, LoadError, Skeleton } from "@/components/panel/ui";
import { btnGhost, btnPrimary } from "@/components/panel/form";
import { useApi } from "@/lib/useApi";
import type { Certificate } from "@/lib/types";

const date = (d?: string | null) => (d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-");

/** Sertifikat milik pendaki dari API (/certificates). */
export default function UserSertifikatPage() {
  const { data, error, loading, reload } = useApi<{ data: Certificate[] }>("/certificates");

  if (error && !data) return <Card><LoadError what="Sertifikat" error={error} onRetry={reload} /></Card>;
  if (loading || !data) return <div className="grid grid-cols-1 gap-4 md:grid-cols-2"><Skeleton className="h-56" /><Skeleton className="h-56" /></div>;
  if (data.data.length === 0) {
    return <Card><Empty title="Belum ada sertifikat" text="Sertifikat terbit otomatis setelah bukti pendakianmu diverifikasi admin." icon={Award} action={<Link href="/user/booking" className={btnPrimary}>Lihat booking saya</Link>} /></Card>;
  }
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {data.data.map((c) => (
        <article key={c.id} className="hb-card space-y-4 p-5">
          <div className="flex items-center justify-between">
            <span className={`${c.is_valid ? "hb-tone-emerald" : "hb-tone-rose"} hb-chip inline-flex items-center gap-1.5 rounded-[var(--hb-r-sm)] px-2 py-0.5 text-[11px] font-bold`}><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />{c.is_valid ? "Terverifikasi" : "Dicabut"}</span>
            <Award className="h-6 w-6 text-[var(--hb-forest)]" aria-hidden />
          </div>
          <div>
            <h2 className="text-xl font-extrabold">{c.mountain?.name ?? "Gunung"}</h2>
            <p className="hb-mute text-xs">{c.mountain && <><span className="hb-num">{c.mountain.altitude.toLocaleString("id-ID")} mdpl</span> &middot; </>}Mendaki {date(c.hike_date)}</p>
          </div>
          <p className="hb-num rounded-[var(--hb-r-md)] bg-[var(--hb-surface-2)] px-3 py-2 text-xs">{c.cert_number}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => window.print()} className={btnPrimary}><Printer className="h-4 w-4" aria-hidden /> Cetak atau simpan PDF</button>
            <Link href={`/sertifikat/verifikasi/${encodeURIComponent(c.cert_number)}`} className={btnGhost}><ExternalLink className="h-4 w-4" aria-hidden /> Halaman verifikasi</Link>
          </div>
        </article>
      ))}
    </div>
  );
}
