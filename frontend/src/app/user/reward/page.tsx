"use client";

import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_REWARDS } from "@/lib/userMockData";

export default function UserRewardPage() {
  const myCertCount = 1;
  return (
    <UnifiedSidebar role="user">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6">
          <h1 className="text-2xl font-black text-slate-900">Sistem Reward Pendakian</h1>
          <p className="text-sm text-slate-600">Kumpulkan sertifikat pendakian untuk naik level (saat ini: <b>{myCertCount} sertifikat</b>).</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MOCK_REWARDS.map((r) => {
            const unlocked = myCertCount >= r.min;
            return (
              <div key={r.name} className={`rounded-3xl bg-white border p-6 space-y-2 ${unlocked ? "border-emerald-400 shadow-md" : "border-slate-200 opacity-75"}`}>
                <div className="text-4xl">{r.icon}</div>
                <h3 className="text-lg font-black text-slate-900">{r.label}</h3>
                <p className="text-xs text-slate-600">{r.desc}</p>
                <div className="pt-2">
                  <span className={`badge ${unlocked ? "badge-success" : "badge-ghost"}`}>
                    {unlocked ? "Terbuka" : `Butuh ${r.min} sertifikat`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </UnifiedSidebar>
  );
}