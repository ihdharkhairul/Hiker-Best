"use client";

import { useState } from "react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_CHECKLISTS } from "@/lib/userMockData";

export default function UserChecklistPage() {
  const [type, setType] = useState<"tektok" | "camp">("tektok");
  const [done, setDone] = useState<string[]>([]);

  const groups = MOCK_CHECKLISTS[type];
  const total = groups.reduce((acc, g) => acc + g.items.length, 0);
  const pct = Math.round((done.length / total) * 100);

  return (
    <UnifiedSidebar role="user">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Checklist Kesiapan Mendaki</h1>
            <p className="text-sm text-slate-600">Progress persiapan Anda: <b>{pct}%</b></p>
          </div>
          <div className="join">
            <button onClick={() => { setType("tektok"); setDone([]); }} className={`btn btn-sm join-item ${type === "tektok" ? "bg-emerald-600 text-white" : ""}`}>Tektok</button>
            <button onClick={() => { setType("camp"); setDone([]); }} className={`btn btn-sm join-item ${type === "camp" ? "bg-emerald-600 text-white" : ""}`}>Camp</button>
          </div>
        </div>
        <progress className="progress progress-success w-full h-3" value={pct} max="100"></progress>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {groups.map((g) => (
            <div key={g.group} className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
              <h3 className="font-extrabold text-slate-900">{g.group}</h3>
              {g.items.map((item) => (
                <label key={item} className="flex items-center gap-3 text-sm cursor-pointer">
                  <input type="checkbox" className="checkbox checkbox-success checkbox-sm" checked={done.includes(item)} onChange={() => setDone((p) => p.includes(item) ? p.filter((x) => x !== item) : [...p, item])} />
                  <span className={done.includes(item) ? "line-through text-slate-400" : ""}>{item}</span>
                </label>
              ))}
            </div>
          ))}
        </div>
      </div>
    </UnifiedSidebar>
  );
}