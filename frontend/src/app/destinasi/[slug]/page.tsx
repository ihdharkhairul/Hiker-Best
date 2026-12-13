"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Layers, MapPin, Mountain as MountainIcon, Wind, Route, Images, Ticket } from "lucide-react";
import { MOCK_MOUNTAINS } from "@/lib/mockData";
import MountainCard from "@/components/MountainCard";
import ReviewSection from "@/components/reviews/ReviewSection";

export default function DetailGunungPage() {
  const { slug } = useParams<{ slug: string }>();
  const mountain = MOCK_MOUNTAINS.find((m) => m.slug === slug) || MOCK_MOUNTAINS[0];
  const related = MOCK_MOUNTAINS.filter((m) => m.id !== mountain.id && m.difficulty === mountain.difficulty).slice(0, 3);
  const [explode, setExplode] = useState(true);
  const [activePhoto, setActivePhoto] = useState(mountain.thumbnail_url);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-slate-500 mb-1"><Link href="/destinasi" className="hover:text-emerald-600">Destinasi</Link> › {mountain.name}</div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900">{mountain.name}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600"><MapPin className="h-4 w-4 text-emerald-600" /> {mountain.location} ({mountain.city})</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setExplode((v) => !v)} className="btn rounded-2xl bg-white border border-slate-200 text-slate-800"><Layers className="h-4 w-4 text-emerald-600" /> {explode ? "Satukan Layer" : "Exploded View"}</button>
          <Link href="/user/dashboard" className="btn rounded-2xl bg-emerald-600 text-white border-none shadow-md"><Ticket className="h-4 w-4" /> Booking Sekarang</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <motion.div animate={{ x: explode ? -10 : 0, rotateY: explode ? 4 : 0 }} transition={{ type: "spring", stiffness: 200, damping: 22 }} className="lg:col-span-7 relative h-80 sm:h-[420px] rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-white">
          <img src={activePhoto} alt={mountain.name} className="h-full w-full object-cover" />
          <motion.div animate={{ x: ["-130%", "150%"] }} transition={{ repeat: Infinity, repeatDelay: 3, duration: 1.6 }} className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-20 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
        </motion.div>

        <div className="lg:col-span-5 space-y-4">
          <motion.div animate={{ x: explode ? 12 : 0, y: explode ? -8 : 0 }} className="liquid-glass rounded-3xl p-5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-emerald-700"><MountainIcon className="h-4 w-4" /> Layer 1 · Elevasi, Kuota & Tiket</div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-white/80 p-2.5"><div className="text-lg font-black text-slate-900">{mountain.altitude}</div><div className="text-[11px] text-slate-500">mdpl</div></div>
              <div className="rounded-2xl bg-white/80 p-2.5"><div className="text-lg font-black text-emerald-600">Rp{mountain.ticket_price / 1000}K</div><div className="text-[11px] text-slate-500">tiket</div></div>
              <div className="rounded-2xl bg-white/80 p-2.5"><div className="text-lg font-black text-sky-600">{mountain.quota}</div><div className="text-[11px] text-slate-500">kuota</div></div>
            </div>
          </motion.div>
          <motion.div animate={{ x: explode ? 18 : 0 }} className="liquid-glass rounded-3xl p-5">
            <div className="text-xs font-extrabold uppercase text-sky-700 flex items-center gap-2"><Wind className="h-4 w-4" /> Layer 2 · Cuaca & Deskripsi</div>
            <p className="mt-2 text-sm text-slate-700">{mountain.description}</p>
            <div className="mt-3 text-xs font-bold text-slate-700">Cuaca: {mountain.weather.temperature}°C · {mountain.weather.condition} · Angin {mountain.weather.wind_speed} km/jam</div>
          </motion.div>
          <motion.div animate={{ x: explode ? 10 : 0, y: explode ? 8 : 0 }} className="liquid-glass rounded-3xl p-5">
            <div className="text-xs font-extrabold uppercase text-amber-700 flex items-center gap-2 mb-2"><Route className="h-4 w-4" /> Layer 3 · Jalur Pendakian</div>
            <div className="flex flex-wrap gap-2">{mountain.trails.map((t) => <span key={t} className="badge badge-outline border-emerald-300 text-emerald-800 font-semibold">{t}</span>)}</div>
          </motion.div>
        </div>
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-6">
        <h3 className="font-extrabold text-slate-900 flex items-center gap-2 mb-4"><Images className="h-4 w-4 text-emerald-600" /> Galeri Foto Gunung</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {mountain.gallery.map((img, i) => (
            <button key={i} onClick={() => setActivePhoto(img)} className={`overflow-hidden rounded-2xl h-28 border-2 cursor-pointer transition-all ${activePhoto === img ? "border-emerald-500 scale-[1.02]" : "border-transparent opacity-80 hover:opacity-100"}`}>
              <img src={img} alt="galeri" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {related.length > 0 && (
        <div>
          <h3 className="text-xl font-black text-slate-900 mb-4">Gunung dengan Tingkat Kesulitan Serupa</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">{related.map((r) => <MountainCard key={r.id} mountain={r} />)}</div>
        </div>
      )}

      <ReviewSection slug={mountain.slug} mountainName={mountain.name} />
    </div>
  );
}