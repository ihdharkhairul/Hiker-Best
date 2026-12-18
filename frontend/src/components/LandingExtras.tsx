"use client";

import SplitWords from "@/components/motion/SplitWords";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Star, Mountain } from "lucide-react";
import { MOCK_MOUNTAINS } from "@/lib/mockData";

const MOODS = [
  { key: "Semua", levels: null as string[] | null },
  { key: "Santai", levels: ["Mudah"] },
  { key: "Menantang", levels: ["Sedang"] },
  { key: "Ekstrem", levels: ["Sulit", "Sangat Sulit"] },
];

export function ActivitySection() {
  const [mood, setMood] = useState("Semua");
  const lv = MOODS.find((m) => m.key === mood)?.levels;
  const list = MOCK_MOUNTAINS.filter((m) => !lv || lv.includes(m.difficulty)).slice(0, 6);
  return (
    <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"><SplitWords text="Mau Ngapain Hari Ini?" /></h2>
        <p className="mt-3 text-sm text-slate-500 sm:text-base">Pilih suasana pendakianmu, kami tunjukkan gunung yang cocok.</p>
        <div className="mt-6 inline-flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200">
          {MOODS.map((m) => (
            <button key={m.key} onClick={() => setMood(m.key)}
              className={`shrink-0 rounded-xl px-5 py-2 text-xs font-bold transition-colors ${mood === m.key ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}>{m.key}</button>
          ))}
        </div>
      </div>
      <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((m) => (
            <motion.div key={m.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
              <Link href={`/destinasi/${m.slug}`} className="hb-mt-card group relative block overflow-hidden rounded-3xl bg-white p-2 shadow-sm ring-1 ring-slate-200 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-900/20 hover:ring-2 hover:ring-lime-300 focus-visible:-translate-y-2">
                <div data-img-reveal className="relative h-44 overflow-hidden rounded-2xl">
                  <img src={m.thumbnail_url} alt={m.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.12] group-hover:rotate-[0.6deg]" />
                  {/* Gelap lembut + kilau kaca yang menyapu foto saat disorot */}
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <span aria-hidden className="hb-mt-shine absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-white/0 via-white/40 to-white/0" />
                  <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-lg bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur transition-colors duration-300 group-hover:bg-lime-300 group-hover:text-lime-950"><Mountain className="h-3 w-3" /> {m.difficulty}</span>
                  <span className="absolute bottom-3 left-3 inline-flex translate-y-4 items-center gap-1.5 rounded-full border border-white/40 bg-white/20 px-3.5 py-1.5 text-xs font-bold text-white opacity-0 shadow-[inset_0_1px_0_rgba(255,255,255,.4)] backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0 group-hover:opacity-100">
                    Lihat detail <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </div>
                <div className="flex items-center justify-between px-3 py-3.5">
                  <h3 className="font-extrabold text-slate-900 transition-colors duration-300 group-hover:text-emerald-700">{m.name}</h3>
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">{m.altitude.toLocaleString("id-ID")} mdpl</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

const REVIEWS = [
  { n: "Rani Anggraini", r: "Pendaki Ciremai", t: "Booking-nya gampang, tiketnya langsung terbit. Info cuaca sangat membantu saat memutuskan berangkat." },
  { n: "Dimas Pratama", r: "Pendaki Papandayan", t: "Sertifikat QR-nya keren dan bisa langsung dicek. Tampilan di HP juga nyaman dipakai." },
  { n: "Salsa Nur", r: "Pendaki Cikuray", t: "Checklist peralatannya membantu banget buat saya yang baru pertama kali camping di gunung." },
];

export function ReviewSection() {
  return (
    <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Cerita dari Para Pendaki</h2>
        <p className="mt-2 text-sm text-slate-500">Apa kata mereka yang sudah mendaki bersama HikerBest.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {REVIEWS.map((r, i) => (
          <motion.div key={r.n} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5, delay: i * 0.08 }}
            className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex gap-0.5 text-amber-400">{[0, 1, 2, 3, 4].map((x) => <Star key={x} className="h-4 w-4 fill-current" />)}</div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">&ldquo;{r.t}&rdquo;</p>
            <div className="mt-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-xs font-extrabold text-emerald-700">{r.n.split(" ").map((x) => x[0]).join("")}</span>
              <div><div className="text-sm font-bold text-slate-900">{r.n}</div><div className="text-[11px] text-slate-500">{r.r}</div></div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}