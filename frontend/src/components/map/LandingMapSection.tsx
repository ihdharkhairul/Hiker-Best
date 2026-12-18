"use client";

import SplitWords from "@/components/motion/SplitWords";
import dynamic from "next/dynamic";

const MountainMap = dynamic(() => import("./MountainMap"), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-[28px] bg-emerald-900/5 sm:h-[520px]" />,
});

export default function LandingMapSection() {
  return (
    <section id="peta" className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
      <div className="mb-6">
        <h2 className="text-2xl font-black text-slate-900 sm:text-4xl"><SplitWords text="Semua gunung" /> <SplitWords text="dalam satu peta" className="text-emerald-600" delay={0.15} /></h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">Arahkan kursor ke titik untuk melihat nama, ketinggian, dan rating. Aktifkan lokasi untuk tahu seberapa jauh gunung incaranmu.</p>
      </div>
      <MountainMap />
    </section>
  );
}