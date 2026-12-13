"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Compass } from "lucide-react";
import { MOCK_MOUNTAINS } from "@/lib/mockData";

const SLIDE_MS = 6500;
const SLIDES = MOCK_MOUNTAINS.filter((m) => m.thumbnail_url).map((m) => ({ slug: m.slug, name: m.name, altitude: m.altitude, src: m.thumbnail_url }));

/** Hero: foto gunung bergantian dengan crossfade halus + zoom lambat. Jeda saat kursor di atas hero atau tab tidak aktif. */
export default function HeroParallax() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const k = reduce ? 0 : 1;
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [hidden, setHidden] = useState(false);
  /** Teks menunggu intro selesai (hanya kunjungan pertama dalam sesi). */
  const b = typeof document !== "undefined" && !document.documentElement.hasAttribute("data-hb-seen") ? 1.9 : 0.1;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 140 * k]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -70 * k]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.65], [1, reduce ? 1 : 0]);
  const paused = hover || hidden || !!reduce;
  const slide = SLIDES[index];

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), SLIDE_MS);
    return () => window.clearInterval(id);
  }, [paused, index]);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Muat foto berikutnya lebih dulu supaya pergantian tidak tersendat
  useEffect(() => {
    [1, 2].forEach((n) => { const img = new window.Image(); img.src = SLIDES[(index + n) % SLIDES.length].src; });
  }, [index]);

  return (
    <section ref={ref} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} className="relative lg:-mt-[76px]">
      <div className="relative min-h-[calc(100svh-36px)] overflow-hidden rounded-b-[2rem] bg-[#04140f] sm:rounded-b-[3rem]">
        <motion.div style={{ y: bgY }} className="absolute inset-x-0 -top-40 bottom-0">
          <AnimatePresence initial={false}>
            <motion.div key={slide.src} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }} transition={{ duration: 1.6, ease: "easeInOut" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <motion.img src={slide.src} alt="" draggable={false} className="h-full w-full object-cover"
                initial={{ scale: reduce ? 1 : 1.14 }} animate={{ scale: 1 }} transition={{ duration: SLIDE_MS / 1000 + 2, ease: "linear" }} />
            </motion.div>
          </AnimatePresence>
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/25 to-black/70" />
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_45%,transparent,rgba(0,0,0,0.35))]" />

        <motion.div style={{ y: textY, opacity: textOpacity }} className="relative z-10 flex min-h-[calc(100svh-36px)] flex-col items-center justify-center px-5 pb-40 pt-24 text-center sm:pb-32">
          <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: b }} className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-bold text-white/90 backdrop-blur-md sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-lime-300" /> Platform Pendakian Jawa Barat
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: b + 0.1 }} className="max-w-4xl text-[2.5rem] font-black leading-[1.04] tracking-tight text-white drop-shadow-lg sm:text-6xl lg:text-7xl">
            Jelajahi Puncak <span className="text-lime-300">Jawa Barat</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: b + 0.22 }} className="mt-4 max-w-xl text-sm font-medium leading-relaxed text-white/90 sm:text-base">
            Booking izin pendakian resmi, cuaca langsung dari BMKG, peta semua gunung, ulasan pendaki asli, dan sertifikat digital summit.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: b + 0.34 }} className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
            <Link href="/destinasi" className="btn h-12 rounded-full border-none bg-lime-300 px-8 text-lime-950 shadow-xl shadow-black/30 hover:bg-lime-200"><Compass className="h-4 w-4" /> Jelajahi Gunung</Link>
            <Link href="/registrasi" className="btn h-12 rounded-full border border-white/40 bg-white/10 px-8 text-white backdrop-blur-md hover:bg-white/20">Daftar Gratis <ArrowRight className="h-4 w-4" /></Link>
          </motion.div>
        </motion.div>

        <div className="absolute inset-x-5 bottom-28 z-10 flex flex-col gap-3 text-white sm:bottom-8 sm:flex-row sm:items-end sm:justify-between">
          <Link href={`/destinasi/${slide.slug}`} className="block min-h-[3.25rem] max-w-xs" aria-label={`Lihat ${slide.name}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={slide.slug} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }}>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-lime-300">Sedang tampil</p>
                <p className="text-lg font-extrabold leading-tight drop-shadow">{slide.name}</p>
                <p className="text-xs font-medium text-white/80">{slide.altitude.toLocaleString("id-ID")} mdpl</p>
              </motion.div>
            </AnimatePresence>
          </Link>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Pilih foto gunung">
            {SLIDES.map((s, i) => (
              <button key={s.slug} type="button" role="tab" aria-selected={i === index} aria-label={s.name} onClick={() => setIndex(i)} className="py-2">
                <span className="relative block h-1.5 w-4 overflow-hidden rounded-full bg-white/30 sm:w-6">
                  {i === index && <motion.span key={index} className="absolute inset-y-0 left-0 bg-lime-300" initial={{ width: reduce ? "100%" : "0%" }} animate={{ width: "100%" }} transition={{ duration: reduce ? 0 : SLIDE_MS / 1000, ease: "linear" }} />}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}