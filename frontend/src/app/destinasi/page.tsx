"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import MountainCard from "@/components/MountainCard";
import { MOCK_MOUNTAINS } from "@/lib/mockData";

export default function DestinasiPage() {
  const [q, setQ] = useState("");
  const [difficulty, setDifficulty] = useState("");

  const filtered = useMemo(() => {
    return MOCK_MOUNTAINS.filter((m) => {
      const matchQ = !q || m.name.toLowerCase().includes(q.toLowerCase()) || m.city.toLowerCase().includes(q.toLowerCase());
      const matchD = !difficulty || m.difficulty === difficulty;
      return matchQ && matchD;
    });
  }, [q, difficulty]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="liquid-glass rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Semua Destinasi Gunung</h1>
          <p className="text-sm text-slate-600 mt-1">12 Gunung Jawa Barat — hover kartu untuk mengaktifkan Exploded View.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="input input-bordered rounded-xl bg-white flex items-center gap-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari gunung atau kota..." className="grow text-sm" />
          </label>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="select select-bordered rounded-xl bg-white text-sm">
            <option value="">Semua Tingkat</option>
            <option value="Mudah">Mudah</option>
            <option value="Sedang">Sedang</option>
            <option value="Sulit">Sulit</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((m) => <MountainCard key={m.id} mountain={m} />)}
      </div>
    </div>
  );
}