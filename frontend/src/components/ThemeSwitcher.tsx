"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Moon, Palette, Sun } from "lucide-react";

export type ThemeMode = "light" | "dark" | "fullcolor";

const OPTIONS: { id: ThemeMode; label: string; hint: string; icon: typeof Sun }[] = [
  { id: "light", label: "Terang", hint: "Bersih dan cerah", icon: Sun },
  { id: "dark", label: "Gelap", hint: "Nyaman di malam hari", icon: Moon },
  { id: "fullcolor", label: "Warna", hint: "Gradasi penuh warna", icon: Palette },
];

function readMode(): ThemeMode {
  try {
    const v = localStorage.getItem("hb_theme");
    return v === "dark" || v === "fullcolor" ? v : "light";
  } catch {
    return "light";
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("hb-theme-change", cb);
  return () => window.removeEventListener("hb-theme-change", cb);
}

function applyMode(mode: ThemeMode) {
  const root = document.documentElement;
  root.setAttribute("data-hb-theme", mode);
  root.setAttribute("data-theme", mode === "dark" ? "dark" : "light");
  try { localStorage.setItem("hb_theme", mode); } catch { /* abaikan */ }
  window.dispatchEvent(new Event("hb-theme-change"));
}

type Pos = { right: number; top?: number; bottom?: number };

/**
 * Satu tombol tema yang membuka daftar pilihan. Menu dirender lewat portal ke <body> dengan posisi fixed,
 * supaya tidak terpotong overflow:hidden milik navbar/sheet kaca.
 */
export default function ThemeSwitcher({ dir = "down", className = "" }: { dir?: "down" | "up"; className?: string }) {
  const mode = useSyncExternalStore(subscribe, readMode, () => "light" as ThemeMode);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const dark = mode === "dark";

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (btn.current?.contains(t) || menu.current?.contains(t)) return;
      close();
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  const toggle = useCallback(() => {
    if (open) { setOpen(false); return; }
    const r = btn.current?.getBoundingClientRect();
    if (r) {
      setPos({
        right: Math.max(8, window.innerWidth - r.right),
        ...(dir === "down" ? { top: r.bottom + 8 } : { bottom: window.innerHeight - r.top + 8 }),
      });
    }
    setOpen(true);
  }, [open, dir]);

  const choose = useCallback((m: ThemeMode) => { applyMode(m); setOpen(false); }, []);

  return (
    <div className={`relative ${className}`}>
      <button
        ref={btn}
        type="button"
        aria-label="Ganti tema tampilan"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className={`relative flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition active:scale-95 ${dark ? "border-white/15 bg-white/10 text-slate-100 hover:bg-white/20" : "border-slate-900/10 bg-white/60 text-slate-800 hover:bg-white/90"}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={mode} initial={{ rotate: -90, opacity: 0, scale: 0.6 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 90, opacity: 0, scale: 0.6 }} transition={{ duration: 0.18 }}>
            {mode === "dark" ? <Moon className="h-[18px] w-[18px]" /> : mode === "fullcolor" ? <Palette className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
          </motion.span>
        </AnimatePresence>
      </button>

      {pos && createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={menu}
              role="menu"
              aria-label="Pilih tema"
              initial={{ opacity: 0, y: dir === "down" ? -8 : 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: dir === "down" ? -8 : 8, scale: 0.96 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              style={{ top: pos.top, bottom: pos.bottom, right: pos.right }}
              className={`fixed z-[500] w-56 rounded-2xl p-1.5 shadow-2xl ring-1 backdrop-blur-xl ${dark ? "bg-slate-900/95 text-slate-100 ring-white/10" : "bg-white/95 text-slate-800 ring-slate-900/10"}`}
            >
              {OPTIONS.map((o) => {
                const active = mode === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => choose(o.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${active ? (dark ? "bg-emerald-400/15 text-emerald-300" : "bg-emerald-500/12 text-emerald-800") : (dark ? "hover:bg-white/10" : "hover:bg-slate-900/5")}`}
                  >
                    <o.icon className="h-[18px] w-[18px] shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold leading-tight">{o.label}</span>
                      <span className={`block text-[11px] font-medium ${dark ? "text-slate-400" : "text-slate-500"}`}>{o.hint}</span>
                    </span>
                    {active && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}