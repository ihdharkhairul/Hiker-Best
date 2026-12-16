"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import { MapPin, ArrowUpRight, Layers, Clock, Ticket } from "lucide-react";
import type { Mountain } from "@/lib/mockData";

const DIFF_BADGE: Record<string, string> = {
  Mudah: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Sedang: "bg-amber-50 text-amber-700 border-amber-200",
  Sulit: "bg-rose-50 text-rose-700 border-rose-200",
  "Sangat Sulit": "bg-purple-50 text-purple-700 border-purple-200",
};

export default function MountainCard({ mountain, base = "/destinasi" }: { mountain: Mountain; base?: string }) {
  const [exploded, setExploded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      onHoverStart={() => setExploded(true)}
      onHoverEnd={() => setExploded(false)}
      className="group relative rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:shadow-emerald-900/10 transition-shadow overflow-visible p-3"
    >
      <div className="relative h-52 w-full overflow-hidden rounded-2xl bg-slate-100">
        <motion.img
          src={mountain.thumbnail_url}
          alt={mountain.name}
          animate={{ scale: exploded ? 1.08 : 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="h-full w-full object-cover"
        />
        <motion.div
          aria-hidden="true"
          initial={{ x: "-130%", opacity: 0 }}
          animate={{ x: ["-130%", "150%"], opacity: [0, 0.75, 0] }}
          transition={{ repeat: Infinity, repeatDelay: 2.8, duration: 1.5, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-20 bg-gradient-to-r from-transparent via-white/65 to-transparent"
        />
        <motion.div
          animate={{ y: exploded ? -8 : 0, x: exploded ? -4 : 0, scale: exploded ? 1.05 : 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="absolute top-3 left-3 liquid-glass rounded-full px-3 py-1 text-xs font-extrabold text-slate-900"
        >
          {mountain.altitude.toLocaleString("id-ID")} mdpl
        </motion.div>
        <motion.button
          type="button"
          onClick={(e) => { e.preventDefault(); setExploded((v) => !v); }}
          animate={{ y: exploded ? -8 : 0, x: exploded ? 4 : 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-white/90 backdrop-blur px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-sm border border-emerald-200 cursor-pointer"
        >
          <Layers className="h-3.5 w-3.5" />
          {mountain.status === "open" ? "Buka" : "Tutup"}
        </motion.button>
        <motion.div
          animate={{ y: exploded ? -10 : 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 18 }}
          className="absolute bottom-3 right-3 liquid-glass rounded-xl px-2.5 py-1 text-xs font-bold text-slate-800"
        >
          {mountain.weather.temperature}°C · {mountain.weather.condition}
        </motion.div>
      </div>

      <motion.div animate={{ y: exploded ? -4 : 0 }} className="px-2 pt-4 pb-2 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 leading-snug">{mountain.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              {mountain.city}
            </p>
          </div>
          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${DIFF_BADGE[mountain.difficulty]}`}>
            {mountain.difficulty}
          </span>
        </div>

        <motion.div
          animate={{
            y: exploded ? -4 : 0,
            boxShadow: exploded ? "0 14px 28px -8px rgba(16, 185, 129, 0.18)" : "0 0 0 0 rgba(0,0,0,0)",
          }}
          className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 border border-slate-100 p-2.5 text-xs"
        >
          <div className="flex items-center gap-2 text-slate-700">
            <Clock className="h-3.5 w-3.5 text-amber-500" />
            <span className="font-semibold">{mountain.est_duration}</span>
          </div>
          <div className="flex items-center gap-2 justify-end text-slate-900">
            <Ticket className="h-3.5 w-3.5 text-emerald-600" />
            <span className="font-extrabold">Rp{Math.round(mountain.ticket_price / 1000)}K</span>
          </div>
        </motion.div>

        <Link
          href={`${base}/${mountain.slug}`}
          className="btn btn-sm w-full h-10 rounded-xl border border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all font-bold"
        >
          Lihat Detail & Exploded View
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </motion.div>
    </motion.div>
  );
}