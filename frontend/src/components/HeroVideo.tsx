"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Compass } from "lucide-react";
import { API_URL } from "@/lib/api";
import { MOCK_MOUNTAINS } from "@/lib/mockData";

/** Video dan poster disajikan dari backend (storage/app/public/videos). ?v= supaya browser memuat versi 30 fps yang baru. */
const ORIGIN = API_URL.replace(/\/api(\/v\d+)?$/, "");
const VIDEO = `${ORIGIN}/storage/videos/landing.mp4?v=30fps`;
const POSTER = `${ORIGIN}/storage/videos/landing-poster.jpg`;
const FALLBACK = MOCK_MOUNTAINS.find((m) => m.slug === "ciremai")?.thumbnail_url ?? MOCK_MOUNTAINS[0]?.thumbnail_url ?? "";

/** Bagian bawah hero memudar ke latar halaman (berlaku untuk tema terang, gelap, dan warna). */
/** Lama gerak masuk teks hero (detik). Sebelumnya 0.8; ubah di sini bila ingin lebih cepat atau lambat. */
const MOVE = 0.6;

const FADE = "linear-gradient(to bottom, #000 0%, #000 60%, transparent 100%)";

type SaveDataNav = Navigator & { connection?: { saveData?: boolean } };

/** Hero video setinggi sekitar satu layar penuh dikurangi sedikit; tanpa parallax, scroll seperti halaman biasa. */
export default function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [poster, setPoster] = useState(POSTER);
  const [ready, setReady] = useState(false);

  /** Teks menunggu intro selesai (hanya kunjungan pertama dalam sesi). */
  const b = typeof document !== "undefined" && !document.documentElement.hasAttribute("data-hb-seen") ? 1.9 : 0.1;

  // Video dimuat dan diputar hanya bila boleh (bukan hemat data / gerak dikurangi), dan dijeda saat keluar layar.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const saveData = (navigator as SaveDataNav).connection?.saveData;
    if (reduce || saveData) return;
    v.muted = true;
    v.src = VIDEO;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => { /* autoplay ditolak: tetap tampil gambar */ });
      else v.pause();
    }, { threshold: 0.05 });
    io.observe(v);
    return () => { io.disconnect(); v.pause(); };
  }, [reduce]);

  return (
    <section className="relative lg:-mt-[76px]">
      <div className="relative h-[78svh] min-h-[540px] max-h-[720px] overflow-hidden sm:h-[72svh] sm:min-h-[560px] sm:max-h-[700px]">
        <div className="absolute inset-0" style={{ WebkitMaskImage: FADE, maskImage: FADE }}>
          <div className="absolute inset-0 bg-[#04140f]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={poster} alt="" draggable={false} onError={() => { if (FALLBACK) setPoster(FALLBACK); }} className="absolute inset-0 h-full w-full object-cover" />
            <video
              ref={video}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden
              onPlaying={() => setReady(true)}
              style={{ transform: "translateZ(0)" }}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/45" />
        </div>

        <div className="relative z-10 flex h-full flex-col items-center justify-end px-5 pb-20 pt-28 text-center sm:pb-24 sm:pt-36 lg:pt-40">
          <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: b }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-4 py-1.5 text-[11px] font-bold text-white/90 sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-lime-300" /> Platform Pendakian Jawa Barat
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: MOVE, delay: b + 0.08 }}
            className="max-w-3xl text-[2rem] font-black leading-[1.08] tracking-tight text-white drop-shadow-lg sm:text-5xl lg:text-6xl">
            Jelajahi Puncak <span className="text-lime-300">Jawa Barat</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: MOVE, delay: b + 0.18 }}
            className="mt-4 max-w-xl text-sm font-medium leading-relaxed text-white/90 sm:text-base">
            Booking izin pendakian resmi, cuaca langsung dari BMKG, peta semua gunung, ulasan pendaki asli, dan sertifikat digital summit.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: MOVE, delay: b + 0.28 }}
            className="mt-7 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
            <Link href="/destinasi" className="btn h-12 rounded-full border-none bg-lime-300 px-8 text-lime-950 shadow-xl shadow-black/30 hover:bg-lime-200"><Compass className="h-4 w-4" /> Jelajahi Gunung</Link>
            <Link href="/registrasi" className="btn h-12 rounded-full border border-white/40 bg-black/25 px-8 text-white hover:bg-white/20">Daftar Gratis <ArrowRight className="h-4 w-4" /></Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}