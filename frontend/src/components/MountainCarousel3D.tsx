"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { diffDot } from "@/lib/difficulty";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, Pause, Play } from "lucide-react";

export interface CarouselMountain { slug: string; name: string; city: string; altitude: number; difficulty: string; img: string }

/** Selisih melingkar antara indeks kartu dan kartu aktif: -2, -1, 0, 1, 2, ... */
function offset(i: number, active: number, n: number) {
  let d = i - active;
  if (d > n / 2) d -= n;
  if (d < -n / 2) d += n;
  return d;
}

const AUTOPLAY_MS = 5000;
/** Kurva gerak bersama: cepat di awal, mendarat lembut (tidak kaku). */
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Carousel gunung 3D (kartu melengkung, kartu tengah menghadap depan).
 * Bisa digeser dengan tombol, panah keyboard, usap (sentuh), atau klik kartu samping.
 * Putar otomatis berhenti saat kursor/fokus di dalamnya, bisa dijeda, dan mati bila pengguna memilih gerak dikurangi.
 */
export default function MountainCarousel3D({ items, active, onChange, introDelay = 0 }: { items: CarouselMountain[]; active: number; onChange: (i: number) => void; introDelay?: number }) {
  const reduce = useReducedMotion();
  const n = items.length;
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);
  const startX = useRef<number | null>(null);

  const go = useCallback((dir: number) => onChange((active + dir + n) % n), [active, n, onChange]);

  useEffect(() => {
    if (reduce || paused || hold || n < 2) return;
    const t = window.setTimeout(() => go(1), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [reduce, paused, hold, n, go]);

  if (n === 0) return null;
  const cur = items[active];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Gunung pilihan di Jawa Barat"
      className="relative w-full select-none"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={() => setHold(false)}
      onKeyDown={(e) => { if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } if (e.key === "ArrowRight") { e.preventDefault(); go(1); } }}
    >
      {/* Panggung 3D */}
      <div
        className="relative mx-auto h-[15.5rem] w-full overflow-clip [perspective:1100px] sm:h-[20rem] lg:h-[23rem]"
        onPointerDown={(e) => { startX.current = e.clientX; }}
        onPointerUp={(e) => { if (startX.current == null) return; const dx = e.clientX - startX.current; startX.current = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}
        style={{
          touchAction: "pan-y",
          // Kartu terluar memudar di tepi dan tidak keluar dari panggung (tidak menimpa teks di sebelahnya).
          maskImage: "linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%)",
          maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskSize: "100% 100%", WebkitMaskSize: "100% 100%",
        }}
      >
        {items.map((m, i) => {
          const d = offset(i, active, n);
          const a = Math.abs(d);
          const hidden = a > 2;
          const isCur = d === 0;
          return (
            <div
              key={m.slug}
              aria-hidden={!isCur}
              className="absolute left-1/2 top-0 h-full w-[10.5rem] sm:w-[13rem] lg:w-[15rem]"
              style={{
                transform: `translateX(-50%) translateX(${d * 62}%) translateZ(${-a * 150}px) rotateY(${-d * 32}deg)`,
                zIndex: 10 - a,
                opacity: hidden ? 0 : a === 2 ? 0.55 : 1,
                pointerEvents: hidden ? "none" : "auto",
                transition: reduce ? "none" : "transform .9s cubic-bezier(.22,1,.36,1), opacity .6s ease",
              }}
            >
              <button
                type="button"
                tabIndex={isCur || hidden ? -1 : 0}
                onClick={() => !isCur && onChange(i)}
                aria-label={isCur ? undefined : `Tampilkan ${m.name}`}
                className={`group relative block h-full w-full overflow-hidden rounded-[28px] border shadow-2xl shadow-black/50 outline-none transition-[border-color,filter,transform,box-shadow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] focus-visible:ring-2 focus-visible:ring-lime-300 ${isCur ? "cursor-default border-white/60 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-12px_rgba(0,0,0,.6)]" : "cursor-pointer border-white/20 brightness-[.72] hover:-translate-y-1 hover:brightness-95"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.img} alt="" draggable={false} loading={a <= 1 ? "eager" : "lazy"} decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.08]" />
                {/* Kilau kaca di tepi atas kartu */}
                <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[28px] bg-[linear-gradient(160deg,rgba(255,255,255,.28)_0%,rgba(255,255,255,0)_38%)] opacity-80 transition-opacity duration-700 group-hover:opacity-100" />
                <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
                <span className="absolute inset-x-3 bottom-3 text-left">
                  <span className="block truncate text-sm font-extrabold text-white drop-shadow sm:text-base">{m.name.replace(/^Gunung /, "")}</span>
                  <span className="block text-[11px] font-semibold tabular-nums text-white/80">{m.altitude.toLocaleString("id-ID")} mdpl</span>
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Keterangan kartu aktif: panel kaca, di bawah kartu (tidak menumpuk), muncul bertahap */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.9, delay: introDelay + 0.5, ease: EASE }}
        className="relative z-20 mx-auto mt-6 w-full max-w-[22rem] sm:mt-8"
      >
        <div className="rounded-[26px] border border-white/25 bg-white/10 p-3.5 pl-5 text-white shadow-[0_18px_50px_rgba(0,0,0,.35),inset_0_1px_0_rgba(255,255,255,.35)] backdrop-blur-xl backdrop-saturate-150 transition-[background-color,transform] duration-500 hover:bg-white/15 sm:p-4 sm:pl-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={cur.slug} initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={reduce ? undefined : { opacity: 0, y: -10, filter: "blur(4px)" }} transition={{ duration: 0.45, ease: EASE }}
              className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p aria-live={paused || hold ? "polite" : "off"} className="truncate text-lg font-black leading-tight sm:text-xl">{cur.name}</p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-white/80"><MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />{cur.city} &middot; <span aria-hidden className={`inline-block h-2 w-2 shrink-0 rounded-full ${diffDot(cur.difficulty)}`} />{cur.difficulty}</p>
              </div>
              <Link href={`/destinasi/${cur.slug}`} className="hb-fx inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-lime-300 px-4 text-sm font-bold text-lime-950 shadow-lg shadow-black/25 hover:bg-lime-200">
                Detail <ArrowRight className="h-4 w-4" aria-hidden /><span className="sr-only"> {cur.name}</span>
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Kontrol */}
        <motion.div initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: introDelay + 0.7, ease: EASE }} className="mt-4 flex items-center justify-center gap-2">
          <button type="button" onClick={() => go(-1)} aria-label="Gunung sebelumnya" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-md transition-[background-color,transform] duration-300 ease-out hover:scale-105 hover:bg-white/20 active:scale-95"><ChevronLeft className="h-5 w-5" aria-hidden /></button>
          <div className="flex items-center gap-1.5 px-1" aria-hidden>
            {items.map((m, i) => <span key={m.slug} className={`h-1.5 rounded-full transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${i === active ? "w-5 bg-lime-300" : "w-1.5 bg-white/45"}`} />)}
          </div>
          <button type="button" onClick={() => go(1)} aria-label="Gunung berikutnya" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-md transition-[background-color,transform] duration-300 ease-out hover:scale-105 hover:bg-white/20 active:scale-95"><ChevronRight className="h-5 w-5" aria-hidden /></button>
          {!reduce && (
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Putar otomatis" : "Jeda putar otomatis"} aria-pressed={paused} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-md transition-[background-color,transform] duration-300 ease-out hover:scale-105 hover:bg-white/20 active:scale-95">
              {paused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
            </button>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
