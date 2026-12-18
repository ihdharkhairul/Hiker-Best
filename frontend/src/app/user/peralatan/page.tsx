"use client";

import { useState } from "react";
import { Backpack } from "lucide-react";
import { Card, Empty, Segmented } from "@/components/panel/ui";
import { MOCK_EQUIPMENT } from "@/lib/userMockData";

const CATS = ["Semua", "Wajib", "Pakaian", "Logistik", "Obat-obatan", "Darurat"] as const;

export default function UserEquipmentPage() {
  const [cat, setCat] = useState<(typeof CATS)[number]>("Semua");
  const list = cat === "Semua" ? MOCK_EQUIPMENT : MOCK_EQUIPMENT.filter((e) => e.category === cat);

  return (
    <div className="space-y-4">
      <Segmented label="Kategori peralatan" options={CATS} value={cat} onChange={setCat} />
      {list.length === 0 ? <Card><Empty text={`Belum ada peralatan di kategori ${cat}.`} icon={Backpack} /></Card> : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {list.map((e) => (
            <li key={e.id} className="hb-card flex items-start justify-between gap-3 p-5">
              <div>
                <span className="hb-mute text-xs font-bold">{e.category}</span>
                <h3 className="font-extrabold">{e.name}</h3>
                <p className="hb-mute mt-1 text-sm">{e.desc}</p>
              </div>
              {e.essential && <span className="hb-tone-amber hb-chip shrink-0 rounded-[var(--hb-r-sm)] px-2 py-0.5 text-[11px] font-bold">Wajib</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
