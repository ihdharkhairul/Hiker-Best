"use client";

import Link from "next/link";
import { Compass, Mountain } from "lucide-react";
import { Card, Empty } from "@/components/panel/ui";
import { btnPrimary } from "@/components/panel/form";
import { MOCK_HISTORY } from "@/lib/userMockData";

export default function UserRiwayatPage() {
  if (MOCK_HISTORY.length === 0) {
    return <Card><Empty title="Belum ada pendakian" text="Riwayat muncul setelah pendakianmu selesai." icon={Mountain} action={<Link href="/user/destinasi" className={btnPrimary}><Compass className="h-4 w-4" aria-hidden /> Pilih gunung</Link>} /></Card>;
  }
  return (
    <ol className="space-y-3">
      {MOCK_HISTORY.map((h) => (
        <li key={h.id} className="hb-card flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-4">
            <span className="hb-icon-tile"><Mountain className="h-5 w-5" aria-hidden /></span>
            <div>
              <h3 className="font-extrabold">{h.mountain} <span className="hb-mute hb-num text-sm font-semibold">{h.altitude} mdpl</span></h3>
              <p className="hb-mute text-xs">{h.date} &middot; Jalur {h.trail} &middot; Mode {h.type}</p>
            </div>
          </div>
          <span className={`${h.cert ? "hb-tone-emerald" : "hb-tone-amber"} hb-chip inline-flex items-center gap-1.5 rounded-[var(--hb-r-sm)] px-2 py-0.5 text-[11px] font-bold`}>
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />{h.cert ? <>Sertifikat <span className="hb-num">{h.cert}</span></> : "Menunggu verifikasi"}
          </span>
        </li>
      ))}
    </ol>
  );
}
