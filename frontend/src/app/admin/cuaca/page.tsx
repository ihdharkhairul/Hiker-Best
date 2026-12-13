"use client";

import { useState } from "react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_MOUNTAINS } from "@/lib/mockData";

export default function AdminCuacaPage() {
  const [items, setItems] = useState(MOCK_MOUNTAINS.map((m) => ({ id: m.id, name: m.name, ...m.weather })));

  function toggleSafe(id: number) {
    setItems(items.map((w) => w.id === id ? { ...w, is_safe: !w.is_safe } : w));
  }

  return (
    <UnifiedSidebar role="admin">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6">
          <h1 className="text-2xl font-black text-slate-900">Kelola Data Cuaca Gunung</h1>
        </div>
        <div className="rounded-3xl bg-white border border-slate-200 p-5 overflow-x-auto">
          <table className="table">
            <thead><tr><th>Gunung</th><th>Suhu</th><th>Kondisi</th><th>Kelembaban</th><th>Status Aman</th></tr></thead>
            <tbody>
              {items.map((w) => (
                <tr key={w.id}>
                  <td className="font-bold">{w.name}</td>
                  <td>{w.temperature}°C</td>
                  <td>{w.condition}</td>
                  <td>{w.humidity}%</td>
                  <td>
                    <button onClick={() => toggleSafe(w.id)} className={`badge cursor-pointer ${w.is_safe ? "badge-success badge-soft" : "badge-error badge-soft"}`}>
                      {w.is_safe ? "Aman Didaki" : "Tidak Aman"}
                    </button>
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