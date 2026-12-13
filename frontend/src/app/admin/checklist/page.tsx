"use client";

import { useState } from "react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_CHECKLISTS } from "@/lib/userMockData";
import { Plus, Trash2 } from "lucide-react";

export default function AdminChecklistPage() {
  const [type, setType] = useState<"tektok" | "camp">("tektok");
  const [data, setData] = useState(MOCK_CHECKLISTS);
  const [newItem, setNewItem] = useState("");

  function addItem(e: React.FormEvent) {
    e.preventDefault();
    if (!newItem) return;
    const updated = [...data[type]];
    updated[0] = { ...updated[0], items: [...updated[0].items, newItem] };
    setData({ ...data, [type]: updated });
    setNewItem("");
  }

  function removeItem(groupIdx: number, item: string) {
    const updated = data[type].map((g, idx) => idx === groupIdx ? { ...g, items: g.items.filter((x) => x !== item) } : g);
    setData({ ...data, [type]: updated });
  }

  return (
    <UnifiedSidebar role="admin">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-black text-slate-900">Kelola Master Checklist</h1>
          <div className="join">
            <button onClick={() => setType("tektok")} className={`btn btn-sm join-item ${type === "tektok" ? "bg-emerald-600 text-white" : ""}`}>Tektok</button>
            <button onClick={() => setType("camp")} className={`btn btn-sm join-item ${type === "camp" ? "bg-emerald-600 text-white" : ""}`}>Camp</button>
          </div>
        </div>

        <form onSubmit={addItem} className="rounded-3xl bg-white border border-slate-200 p-5 flex gap-3">
          <input value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder={`Tambah item checklist ${type}...`} className="input input-bordered input-sm rounded-xl bg-white flex-1" required />
          <button className="btn btn-sm rounded-xl bg-emerald-600 text-white border-none"><Plus className="h-4 w-4" /> Tambah</button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data[type].map((g, gIdx) => (
            <div key={g.group} className="rounded-3xl bg-white border border-slate-200 p-5 space-y-2.5">
              <h3 className="font-extrabold text-slate-900">{g.group}</h3>
              {g.items.map((item) => (
                <div key={item} className="flex items-center justify-between text-sm rounded-xl bg-slate-50 px-3 py-2">
                  <span>{item}</span>
                  <button onClick={() => removeItem(gIdx, item)} className="text-rose-500 hover:text-rose-700"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </UnifiedSidebar>
  );
}