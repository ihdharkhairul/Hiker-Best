"use client";

import { useState } from "react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_EQUIPMENT } from "@/lib/userMockData";

export default function UserEquipmentPage() {
  const [cat, setCat] = useState("Semua");
  const cats = ["Semua", "Wajib", "Pakaian", "Logistik", "Obat-obatan", "Darurat"];
  const list = cat === "Semua" ? MOCK_EQUIPMENT : MOCK_EQUIPMENT.filter((e) => e.category === cat);

  return (
    <UnifiedSidebar role="user">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6">
          <h1 className="text-2xl font-black text-slate-900">Referensi Peralatan Mendaki</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={`btn btn-sm rounded-full ${cat === c ? "bg-emerald-600 text-white border-none" : "bg-white"}`}>{c}</button>)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((e) => (
            <div key={e.id} className="rounded-3xl bg-white border border-slate-200 p-5 flex justify-between items-start">
              <div>
                <span className="badge badge-soft badge-success text-xs font-bold mb-1">{e.category}</span>
                <h3 className="font-extrabold text-slate-900">{e.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{e.desc}</p>
              </div>
              {e.essential && <span className="badge badge-warning badge-outline text-xs">Wajib</span>}
            </div>
          ))}
        </div>
      </div>
    </UnifiedSidebar>
  );
}