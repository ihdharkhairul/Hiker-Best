"use client";

import SplitWords from "@/components/motion/SplitWords";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Star, Mountain } from "lucide-react";
import { MOCK_MOUNTAINS } from "@/lib/mockData";
import { useApi } from "@/lib/useApi";
import { pickPhoto, usePhotoCheck } from "@/lib/mountainPhoto";
import type { Mountain as ApiMountain, Paged } from "@/lib/types";

/** Foto unggulan per slug (sama dengan hero); data gunung sendiri dari API, mock hanya cadangan saat API mati. */
const PHOTO = new Map(MOCK_MOUNTAINS.map((m) => [m.slug, m.thumbnail_url]));

const MOODS = [
  { key: "Semua", levels: null as string[] | null },
  { key: "Santai", levels: ["Mudah"] },
  { key: "Menantang", levels: ["Sedang"] },
  { key: "Ekstrem", levels: ["Sulit", "Sangat Sulit"] },
];

export function ActivitySection() {
  const [mood, setMood] = useState("Semua");
  const lv = MOODS.find((m) => m.key === mood)?.levels;
  const { data } = useApi<Paged<ApiMountain>>("/mountains?per_page=50");
  const ok = usePhotoCheck(data?.data.map((m) => m.thumbnail_url) ?? []);
  const all = useMemo(() => {
    const api = data?.data ?? [];
    if (!api.length) return MOCK_MOUNTAINS.map((m) => ({ id: m.id, slug: m.slug, name: m.name, difficulty: m.difficulty as string, altitude: m.altitude, thumbnail_url: m.thumbnail_url as string | null }));
    return api.map((m) => ({ id: m.id, slug: m.slug, name: m.name, difficulty: m.difficulty as string, altitude: m.altitude, thumbnail_url: pickPhoto(m.thumbnail_url, PHOTO.get(m.slug), ok) }));
  }, [data, ok]);
  const list = all.filter((m) => !lv || lv.includes(m.difficulty)).slice(0, 6);
  return (
    <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"><SplitWords text="Mau Ngapain Hari Ini?" /></h2>
        <div role="group" aria-label="Pilih suasana pendakian" className="hb-glass-track mt-6 inline-flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5">
          {MOODS.map((m) => (
            <button key={m.key} type="button" aria-pressed={mood === m.key} onClick={() => setMood(m.key)}
              className={`relative isolate min-h-11 shrink-0 rounded-full px-5 text-sm font-bold transition-colors duration-300 ${mood === m.key ? "text-emerald-800" : "text-slate-600 hover:text-emerald-800"}`}>
              {mood === m.key && <motion.span layoutId="hb-mood-pill" aria-hidden className="hb-glass-pill absolute inset-0 -z-10 rounded-full" transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.8 }} />}
              {m.key}
            </button>
          ))}
        </div>
      </div>
      <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((m, i) => (
            <motion.div key={m.id} layout initial={{ opacity: 0, y: 32, filter: "blur(6px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }} viewport={{ once: true, amount: 0.25 }} exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}>
              <Link href={`/destinasi/${m.slug}`} className="hb-mt-card group relative block overflow-hidden rounded-3xl bg-white p-2 shadow-sm ring-1 ring-slate-200 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-900/20 hover:ring-2 hover:ring-lime-300 focus-visible:-translate-y-2">
                <div data-img-reveal className="relative h-44 overflow-hidden rounded-2xl">
                  <img src={m.thumbnail_url ?? undefined} alt={m.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.12] group-hover:rotate-[0.6deg]" />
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