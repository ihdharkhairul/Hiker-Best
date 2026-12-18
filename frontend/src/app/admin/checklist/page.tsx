"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Segmented } from "@/components/panel/ui";
import { btnPrimary, inputCls } from "@/components/panel/form";
import { MOCK_CHECKLISTS } from "@/lib/userMockData";

const TYPES = [{ v: "tektok", l: "Tektok" }, { v: "camp", l: "Camp" }] as { v: "tektok" | "camp"; l: string }[];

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
    <div className="space-y-4">
      <section className="hb-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <Segmented label="Jenis pendakian" options={TYPES} value={type} onChange={setType} />
        <form onSubmit={addItem} className="flex flex-1 gap-2">
          <input value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder={`Item checklist ${type} baru`} aria-label={`Item checklist ${type} baru`} className={inputCls} required />
          <button className={btnPrimary}><Plus className="h-4 w-4" aria-hidden /> Tambah</button>
        </form>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {data[type].map((g, gIdx) => (
          <section key={g.group} className="hb-card p-5">
            <h3 className="mb-2 font-extrabold">{g.group} <span className="hb-mute hb-num text-xs font-semibold">{g.items.length}</span></h3>
            <ul className="divide-y divide-[var(--hb-line)]">
              {g.items.map((item) => (
                <li key={item} className="flex min-h-11 items-center justify-between gap-2 text-sm">
                  <span>{item}</span>
                  <button type="button" onClick={() => removeItem(gIdx, item)} aria-label={`Hapus ${item}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--hb-r-md)] text-[var(--hb-danger)] hover:bg-[var(--hb-surface-2)]"><Trash2 className="h-4 w-4" aria-hidden /></button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
