"use client";

import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import MountainCard from "@/components/MountainCard";
import { Empty, Segmented, Skeleton } from "@/components/panel/ui";
import { useApi } from "@/lib/useApi";
import type { Mountain, Paged } from "@/lib/types";

const LEVELS = ["Semua", "Mudah", "Sedang", "Sulit", "Sangat Sulit"] as const;
type Level = (typeof LEVELS)[number];

/**
 * Daftar gunung dari API (/mountains), dengan cari dan filter tingkat kesulitan.
 * Dipakai halaman publik /destinasi dan panel /user/destinasi supaya tampil dan perilakunya sama.
 */
export default function MountainBrowser({ base = "/destinasi" }: { base?: string }) {
  const { data, error, loading, reload } = useApi<Paged<Mountain>>("/mountains?per_page=50");
  const [q, setQ] = useState("");
  const [level, setLevel] = useState<Level>("Semua");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data?.data ?? []).filter((m) =>
      (level === "Semua" || m.difficulty === level) &&
      (!s || m.name.toLowerCase().includes(s) || m.city.toLowerCase().includes(s) || m.location.toLowerCase().includes(s)));
  }, [data, q, level]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <label className="flex h-12 w-full items-center gap-2 rounded-2xl border border-[var(--hb-line)] bg-[var(--hb-surface)] px-4 md:max-w-sm">
          <Search className="h-4 w-4 shrink-0 text-[var(--hb-mute)]" aria-hidden />
          <span className="sr-only">Cari gunung</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama gunung atau kota" className="h-full w-full bg-transparent text-sm outline-none" />
        </label>
        <Segmented label="Tingkat kesulitan" options={LEVELS} value={level} onChange={setLevel} />
      </div>

      {error && !data ? (
        <Empty kind="error" title="Daftar gunung belum bisa dimuat" text={error}
          action={<button type="button" onClick={reload} className="hb-btn hb-btn-primary">Coba lagi</button>} />
      ) : loading || !data ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-[22rem] rounded-3xl" />)}</div>
      ) : list.length === 0 ? (
        <Empty icon={SearchX} title="Gunung tidak ditemukan" text={data.data.length === 0 ? "Belum ada gunung yang terdaftar." : "Coba kata kunci lain atau pilih tingkat kesulitan \u201cSemua\u201d."}
          action={data.data.length > 0 ? <button type="button" onClick={() => { setQ(""); setLevel("Semua"); }} className="hb-btn hb-btn-ghost">Hapus filter</button> : undefined} />
      ) : (
        <>
          <p className="hb-mute text-sm font-semibold" aria-live="polite">{list.length} gunung</p>
          <div data-stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((m) => <MountainCard key={m.id} mountain={m} base={base} />)}
          </div>
        </>
      )}
    </div>
  );
}
