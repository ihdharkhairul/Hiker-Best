"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";

const WORD = "HikerBest".split("");

/** Intro landing page: logo tergambar, nama muncul halus, lalu layar terangkat. Tanpa angka persen, sekali per sesi. */
export default function IntroLoader() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<"play" | "leave" | "done">(pathname === "/" ? "play" : "done");

  useEffect(() => {
    if (phase === "done") return;
    let seen = false;
    try { seen = sessionStorage.getItem("hb_intro") === "1"; } catch { /* abaikan */ }
    if (seen) { const t0 = setTimeout(() => setPhase("done"), 0); return () => clearTimeout(t0); }

    const root = document.documentElement;
    root.style.overflow = "hidden";
    const t1 = setTimeout(() => setPhase("leave"), reduce ? 250 : 1900);
    const t2 = setTimeout(() => {
      setPhase("done");
      try { sessionStorage.setItem("hb_intro", "1"); } catch { /* abaikan */ }
    }, reduce ? 600 : 2750);
    return () => { clearTimeout(t1); clearTimeout(t2); root.style.overflow = ""; };
  }, [phase === "done"]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (phase === "done") document.documentElement.style.overflow = ""; }, [phase]);
  if (phase === "done") return null;

  return (
    <motion.div
      id="hb-intro"
      aria-hidden
      className="fixed inset-0 z-[300] flex items-center justify-center overflow-hidden bg-[#04140f]"
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      animate={{ clipPath: phase === "leave" ? "inset(0% 0% 100% 0%)" : "inset(0% 0% 0% 0%)" }}
      transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_55%,rgba(16,185,129,0.28),transparent_70%)]" />
      <motion.div className="relative flex flex-col items-center" animate={{ opacity: phase === "leave" ? 0 : 1, y: phase === "leave" ? -16 : 0 }} transition={{ duration: 0.4 }}>
        <svg viewBox="0 0 64 48" className="h-16 w-20 text-lime-300" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <motion.path d="M4 42 L22 14 L31 28 L39 18 L60 42 Z" initial={{ pathLength: 0, fillOpacity: 0 }} animate={{ pathLength: 1, fillOpacity: 0.14 }} fill="currentColor"
            transition={{ pathLength: { duration: 1.1, ease: "easeInOut" }, fillOpacity: { delay: 0.9, duration: 0.5 } }} />
          <motion.path d="M22 14 L26 21 L19 21" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.8, duration: 0.4 }} />
        </svg>
        <div className="mt-4 flex text-3xl font-black tracking-tight text-white sm:text-4xl">
          {WORD.map((c, i) => (
            <motion.span key={i} className={i >= 5 ? "text-lime-300" : ""} initial={{ opacity: 0, y: 22, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.45 + i * 0.05, duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}>{c}</motion.span>
          ))}
        </div>
        <motion.p className="mt-2 text-xs font-medium tracking-[0.28em] text-emerald-200/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.6 }}>
          PUNCAK JAWA BARAT
        </motion.p>
      </motion.div>
    </motion.div>
  );
}