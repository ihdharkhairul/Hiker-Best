"use client";

import Link from "next/link";
import { useState } from "react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_CERTIFICATES } from "@/lib/mockData";
import { Award, Trash2 } from "lucide-react";

export default function AdminSertifikatPage() {
  const [certs, setCerts] = useState(MOCK_CERTIFICATES);

  return (
    <UnifiedSidebar role="admin">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6 flex items-center justify-between">
          <h1 className="text-2xl font-black text-slate-900">Kelola Sertifikat Digital</h1>
          <Award className="h-7 w-7 text-emerald-600" />
        </div>
        <div className="rounded-3xl bg-white border border-slate-200 p-5 overflow-x-auto">
          <table className="table">
            <thead><tr><th>No. Sertifikat</th><th>Pendaki</th><th>Gunung</th><th>Tanggal</th><th>Aksi</th></tr></thead>
            <tbody>
              {certs.map((c) => (
                <tr key={c.cert_number}>
                  <td className="font-mono font-bold text-emerald-700">{c.cert_number}</td>
                  <td>{c.full_name}</td>
                  <td>{c.mountain_name}</td>
                  <td>{c.hike_date}</td>
                  <td className="flex gap-2">
                    <Link href={`/sertifikat/verifikasi/${c.cert_number}`} className="btn btn-xs rounded-lg">Verifikasi</Link>
                    <button onClick={() => setCerts(certs.filter((x) => x.cert_number !== c.cert_number))} className="btn btn-xs btn-ghost text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </UnifiedSidebar>
  );
}