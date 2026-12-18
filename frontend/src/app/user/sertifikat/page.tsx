"use client";

import Link from "next/link";
import { Award, ExternalLink, Printer } from "lucide-react";
import { Card, Empty } from "@/components/panel/ui";
import { btnGhost, btnPrimary } from "@/components/panel/form";
import { MOCK_CERTIFICATES } from "@/lib/mockData";

export default function UserSertifikatPage() {
  if (MOCK_CERTIFICATES.length === 0) {
    return <Card><Empty title="Belum ada sertifikat" text="Sertifikat terbit otomatis setelah bukti pendakianmu diverifikasi admin." icon={Award} action={<Link href="/user/booking" className={btnPrimary}>Lihat booking saya</Link>} /></Card>;
  }
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {MOCK_CERTIFICATES.map((c) => (
        <article key={c.cert_number} className="hb-card hb-contour space-y-4 p-5">
          <div className="flex items-center justify-between">
            <span className="hb-tone-emerald hb-chip inline-flex items-center gap-1.5 rounded-[var(--hb-r-sm)] px-2 py-0.5 text-[11px] font-bold"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />Terverifikasi</span>
            <Award className="h-6 w-6 text-[var(--hb-forest)]" aria-hidden />
          </div>
          <div>
            <h2 className="text-xl font-extrabold">{c.mountain_name}</h2>
            <p className="hb-mute text-xs"><span className="hb-num">{c.altitude} mdpl</span> &middot; {c.hike_date}</p>
          </div>
          <p className="hb-num rounded-[var(--hb-r-md)] bg-[var(--hb-surface-2)] px-3 py-2 text-xs">{c.cert_number}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => window.print()} className={btnPrimary}><Printer className="h-4 w-4" aria-hidden /> Cetak atau simpan PDF</button>
            <Link href={`/sertifikat/verifikasi/${c.cert_number}`} className={btnGhost}><ExternalLink className="h-4 w-4" aria-hidden /> Verifikasi QR</Link>
          </div>
        </article>
      ))}
    </div>
  );
}
