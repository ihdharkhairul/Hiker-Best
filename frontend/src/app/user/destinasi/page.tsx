"use client";

import UnifiedSidebar from "@/components/UnifiedSidebar";
import MountainCard from "@/components/MountainCard";
import { MOCK_MOUNTAINS } from "@/lib/mockData";

export default function UserDestinasiPage() {
  return (
    <UnifiedSidebar role="user">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6">
          <h1 className="text-2xl font-black text-slate-900">Destinasi Gunung (Panel Pendaki)</h1>
          <p className="text-sm text-slate-600">Pilih gunung tujuan dan langsung lanjutkan ke pemesanan tiket.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {MOCK_MOUNTAINS.map((m) => <MountainCard key={m.id} mountain={m} base="/user/destinasi" />)}
        </div>
      </div>
    </UnifiedSidebar>
  );
}