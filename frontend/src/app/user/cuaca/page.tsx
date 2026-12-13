"use client";

import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_MOUNTAINS } from "@/lib/mockData";
import { CloudSun } from "lucide-react";

export default function UserCuacaPage() {
  return (
    <UnifiedSidebar role="user">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6">
          <h1 className="text-2xl font-black text-slate-900">Info Cuaca Gunung</h1>
          <p className="text-sm text-slate-600">Status cuaca terkini di 12 gunung Jawa Barat.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {MOCK_MOUNTAINS.map((m) => (
            <div key={m.id} className="rounded-3xl bg-white border border-slate-200 p-5">
              <div className="flex justify-between items-start">
                <div><h3 className="font-extrabold text-slate-900">{m.name}</h3><p className="text-xs text-slate-500">{m.weather.record_date}</p></div>
                <CloudSun className="h-6 w-6 text-sky-500" />
              </div>
              <div className="mt-3 text-3xl font-black text-slate-900">{m.weather.temperature}°C</div>
              <div className="mt-1 text-xs text-slate-600">{m.weather.condition} · Kelembaban {m.weather.humidity}%</div>
              <span className={`mt-3 inline-block badge ${m.weather.is_safe ? "badge-success badge-soft" : "badge-error badge-soft"}`}>
                {m.weather.is_safe ? "Aman Didaki" : "Tidak Aman"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </UnifiedSidebar>
  );
}