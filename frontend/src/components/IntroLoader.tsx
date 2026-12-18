"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Mountain } from "lucide-react";

/** Total durasi intro (detik). Tidak ada proses yang ditunggu: ini murni pembuka, bukan loading palsu. */
const DRAW = 0.85;   // siluet gunung tergambar
const LOGO = 0.45;   // logo mulai muncul
const REVEAL = 1.15; // mulai zoom + bukaan ke hero
const END = 1.8;     // intro dilepas

/** Siluet punggungan depan dan belakang (viewBox 320x120). */
const FRONT = "M0 104 L40 80 L60 89 L98 50 L124 72 L152 30 L180 60 L200 47 L236 84 L262 69 L292 93 L320 84";
const BACK = "M0 92 L30 74 L66 84 L110 58 L140 66 L176 44 L214 70 L250 54 L284 76 L320 64";

/**
 * Pembuka saat situs dibuka pertama kali dalam satu sesi tab.
 * Tidak tampil saat pindah halaman, saat refresh di sesi yang sama, atau di panel /user dan /admin (lihat BOOT di layout).
 * Urutan: siluet gunung tergambar → logo muncul → zoom + bukaan melingkar memperlihatkan hero.
 */
export default function IntroLoader() {
  const reduce = useReducedMotion();
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.hasAttribute("data-hb-seen")) { const t0 = setTimeout(() => setDone(true), 0); return () => clearTimeout(t0); }
    root.style.overflow = "hidden";
    const finish = () => {
      try { sessionStorage.setItem("hb_intro", "1"); } catch {}
      root.setAttribute("data-hb-seen", "1");
      root.style.overflow = "";
      setDone(true);
      window.dispatchEvent(new Event("hb-intro-done"));
    };
    const t = setTimeout(finish, (reduce ? 0.5 : END) * 1000);
    return () => { clearTimeout(t); root.style.overflow = ""; };
  }, [reduce]);

  if (done) return null;

  const ease = [0.65, 0, 0.35, 1] as const;

  return (
    <motion.div
      id="hb-intro"
      aria-hidden
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,#0f3d2b_0%,#062018_55%,#04140f_100%)]"
      initial={{ ["--hb-hole" as string]: "-1%", opacity: 1 }}
      animate={reduce ? { opacity: 0 } : { ["--hb-hole" as string]: "150%" }}
      transition={reduce ? { delay: 0.3, duration: 0.2 } : { delay: REVEAL, duration: END - REVEAL, ease }}
      style={{
        WebkitMaskImage: "radial-gradient(circle at 50% 52%, transparent var(--hb-hole), #000 calc(var(--hb-hole) + 0.5%))",
        maskImage: "radial-gradient(circle at 50% 52%, transparent var(--hb-hole), #000 calc(var(--hb-hole) + 0.5%))",
      }}
    >
      <motion.div
        className="flex w-full max-w-[22rem] flex-col items-center px-8"
        initial={{ scale: 1, opacity: 1 }}
        animate={reduce ? {} : { scale: 1.9, opacity: 0 }}
        transition={{ delay: REVEAL, duration: END - REVEAL, ease }}
      >
        <svg viewBox="0 0 320 120" className="w-full" fill="none">
          <defs>
            <linearGradient id="hb-intro-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bef264" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#bef264" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path d={BACK} stroke="#bef264" strokeOpacity="0.35" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: DRAW, ease }} />
          <motion.path d={`${FRONT} L320 120 L0 120 Z`} fill="url(#hb-intro-fill)" stroke="none"
            initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: DRAW * 0.7, duration: 0.4 }} />
          <motion.path d={FRONT} stroke="#bef264" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: DRAW, ease, delay: 0.05 }} />
        </svg>
        <motion.div className="mt-5 flex items-center gap-3"
          initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: LOGO, duration: 0.5, ease: "easeOut" }}>
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-300 text-emerald-950 shadow-lg shadow-black/30"><Mountain className="h-5 w-5" /></span>
          <span className="hb-display text-3xl font-extrabold tracking-tight text-white">Hiker<span className="text-lime-300">Best</span></span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
