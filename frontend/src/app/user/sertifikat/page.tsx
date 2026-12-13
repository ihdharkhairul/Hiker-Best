"use client";

import Link from "next/link";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_CERTIFICATES } from "@/lib/mockData";
import { Award, Printer, ExternalLink } from "lucide-react";

export default function UserSertifikatPage() {
  return (
    <UnifiedSidebar role="user">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6">
          <h1 className="text-2xl font-black text-slate-900">Sertifikat Digital Saya</h1>
          <p className="text-sm text-slate-600">Klik Cetak untuk print atau simpan sebagai PDF.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {MOCK_CERTIFICATES.map((c) => (
            <div key={c.cert_number} className="rounded-3xl bg-white border-2 border-emerald-200 p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="badge badge-success badge-soft font-bold">Terverifikasi</span>
                <Award className="h-7 w-7 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900">{c.mountain_name}</h2>
                <p className="text-xs text-slate-500">{c.altitude} mdpl · {c.hike_date}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5 font-mono text-xs text-emerald-700">{c.cert_number}</div>
              <div className="flex gap-2">
                <button onClick={() => window.print()} className="btn btn-sm rounded-xl bg-emerald-600 text-white border-none"><Printer className="h-3.5 w-3.5" /> Cetak PDF</button>
                <Link href={`/sertifikat/verifikasi/${c.cert_number}`} className="btn btn-sm rounded-xl"><ExternalLink className="h-3.5 w-3.5" /> Verifikasi QR</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </UnifiedSidebar>
  );
}