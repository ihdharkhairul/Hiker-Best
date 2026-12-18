"use client";

import { useState } from "react";
import { Segmented } from "@/components/panel/ui";
import { MOCK_CHECKLISTS } from "@/lib/userMockData";

const TYPES = [{ v: "tektok", l: "Tektok" }, { v: "camp", l: "Camp" }] as { v: "tektok" | "camp"; l: string }[];

export default function UserChecklistPage() {
  const [type, setType] = useState<"tektok" | "camp">("tektok");
  const [done, setDone] = useState<string[]>([]);

  const groups = MOCK_CHECKLISTS[type];
  const total = groups.reduce((acc, g) => acc + g.items.length, 0);
  const pct = total ? Math.round((done.length / total) * 100) : 0;

  return (
    <div className="space-y-4">
      <section className="hb-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-[12rem] flex-1">
          <p className="hb-mute text-sm font-semibold">Kesiapanmu</p>
          <p className="flex items-baseline gap-2"><span className="hb-num text-3xl font-bold">{pct}%</span><span className="hb-mute text-sm"><span className="hb-num">{done.length}</span> dari <span className="hb-num">{total}</span> item</span></p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--hb-surface-2)]" role="progressbar" aria-label="Progres checklist" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-[var(--hb-forest)] transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <Segmented label="Jenis pendakian" options={TYPES} value={type} onChange={(v) => { setType(v); setDone([]); }} />
      </section>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {groups.map((g) => (
          <fieldset key={g.group} className="hb-card space-y-1 p-5">
            <legend className="sr-only">{g.group}</legend>
            <h3 className="mb-2 font-extrabold" aria-hidden>{g.group}</h3>
            {g.items.map((item) => (
              <label key={item} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--hb-r-md)] px-2 text-sm hover:bg-[var(--hb-surface-2)]">
                <input type="checkbox" className="checkbox checkbox-sm" checked={done.includes(item)} onChange={() => setDone((p) => p.includes(item) ? p.filter((x) => x !== item) : [...p, item])} />
                <span className={done.includes(item) ? "hb-mute line-through" : ""}>{item}</span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </div>
  );
}
