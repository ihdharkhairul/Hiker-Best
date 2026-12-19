"use client";

import { useState } from "react";
import { Backpack } from "lucide-react";
import { Card, Empty, LoadError, Segmented, Skeleton } from "@/components/panel/ui";
import { useApi } from "@/lib/useApi";

type Eq = { id: number; name: string; category: string; description: string | null; is_essential: boolean };

/** Daftar peralatan dari API (/equipment, dikelompokkan per kategori). Kategori mengikuti data yang diisi admin. */
export default function UserEquipmentPage() {
  const { data, error, loading, reload } = useApi<Record<string, Eq[]>>("/equipment");
  const [cat, setCat] = useState("Semua");

  if (error && !data) return <Card><LoadError what="Peralatan" error={error} onRetry={reload} /></Card>;
  if (loading || !data) return <div className="grid grid-cols-1 gap-3 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>;

  const cats = ["Semua", ...Object.keys(data)];
  const list = cat === "Semua" ? Object.values(data).flat() : data[cat] ?? [];

  return (
    <div className="space-y-4">
      {cats.length > 2 && <Segmented label="Kategori peralatan" options={cats} value={cat} onChange={setCat} />}
      {list.length === 0 ? <Card><Empty text={cat === "Semua" ? "Daftar peralatan belum diisi admin." : `Belum ada peralatan di kategori ${cat}.`} icon={Backpack} /></Card> : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {list.map((e) => (
            <li key={e.id} className="hb-card flex items-start justify-between gap-3 p-5">
              <div>
                <span className="hb-mute text-xs font-bold">{e.category}</span>
                <h3 className="font-extrabold">{e.name}</h3>
                {e.description && <p className="hb-mute mt-1 text-sm">{e.description}</p>}
              </div>
              {e.is_essential && <span className="hb-tone-amber hb-chip shrink-0 rounded-[var(--hb-r-sm)] px-2 py-0.5 text-[11px] font-bold">Wajib dibawa</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
