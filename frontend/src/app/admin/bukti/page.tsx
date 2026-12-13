"use client";

import { useState } from "react";
import UnifiedSidebar from "@/components/UnifiedSidebar";

const INITIAL_PROOFS = [
  {
    id: 1,
    bookingCode: "HB2F8444A0",
    userName: "Muhammad Khairul Ihdhar",
    mountain: "Gunung Ciremai",
    peakPhoto: "/assets/uploads/proofs/photo_peak_2_1781840611.png",
    actPhoto: "/assets/uploads/proofs/photo_act_2_1781840611.png",
    desc: "MANTAP BANGAT",
    status: "pending",
  },
];

export default function AdminBuktiPage() {
  const [proofs, setProofs] = useState(INITIAL_PROOFS);

  function verify(id: number, status: "approved" | "rejected") {
    setProofs(proofs.map((p) => p.id === id ? { ...p, status } : p));
  }

  return (
    <UnifiedSidebar role="admin">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6">
          <h1 className="text-2xl font-black text-slate-900">Verifikasi Bukti Pendakian</h1>
          <p className="text-sm text-slate-600">Approve bukti untuk menerbitkan sertifikat digital pendaki.</p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {proofs.map((p) => (
            <div key={p.id} className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-extrabold text-slate-900">{p.userName} · {p.mountain}</h3>
                  <p className="text-xs text-slate-500">Kode Booking: {p.bookingCode} — "{p.desc}"</p>
                </div>
                <span className={`badge ${p.status === "approved" ? "badge-success" : p.status === "rejected" ? "badge-error" : "badge-warning"}`}>{p.status}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-bold text-slate-500 mb-1">Foto di Puncak</div>
                  <img src={p.peakPhoto} alt="puncak" className="h-48 w-full object-cover rounded-2xl border" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-500 mb-1">Foto Aktivitas</div>
                  <img src={p.actPhoto} alt="aktivitas" className="h-48 w-full object-cover rounded-2xl border" />
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => verify(p.id, "approved")} className="btn btn-sm rounded-xl bg-emerald-600 text-white border-none">Approve & Terbitkan Sertifikat</button>
                <button onClick={() => verify(p.id, "rejected")} className="btn btn-sm rounded-xl bg-rose-600 text-white border-none">Tolak Bukti</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </UnifiedSidebar>
  );
}