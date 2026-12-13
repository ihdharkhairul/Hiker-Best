"use client";

import dynamic from "next/dynamic";
import { Map as MapIcon } from "lucide-react";

const MountainMap = dynamic(() => import("./MountainMap"), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-[28px] bg-emerald-900/5 sm:h-[520px]" />,
});

export default function LandingMapSection() {
  return (
    <section id="peta" className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
      <div className="mb-6">
        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700"><MapIcon className="h-3.5 w-3.5" /> Peta Interaktif</span>
        <h2 className="text-2xl font-black text-slate-900 sm:text-4xl">Semua gunung <span className="text-emerald-600">dalam satu peta</span></h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">Arahkan kursor ke titik untuk melihat nama, ketinggian, dan rating. Aktifkan lokasi untuk tahu seberapa jauh gunung incaranmu.</p>
      </div>
      <MountainMap />
    </section>
  );
}