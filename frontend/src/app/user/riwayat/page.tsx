"use client";

import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_HISTORY } from "@/lib/userMockData";

export default function UserRiwayatPage() {
  return (
    <UnifiedSidebar role="user">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6">
          <h1 className="text-2xl font-black text-slate-900">Riwayat Pendakian</h1>
        </div>
        <div className="space-y-3">
          {MOCK_HISTORY.map((h) => (
            <div key={h.id} className="rounded-3xl bg-white border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-slate-900">{h.mountain} ({h.altitude} mdpl)</h3>
                <p className="text-xs text-slate-500">{h.date} · Jalur {h.trail} · Mode {h.type}</p>
              </div>
              <span className={`badge ${h.cert ? "badge-success badge-soft" : "badge-ghost"}`}>
                {h.cert ? `Sertifikat: ${h.cert}` : "Menunggu Verifikasi"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </UnifiedSidebar>
  );
}