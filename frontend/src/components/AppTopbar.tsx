"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ExternalLink, LogOut, Mountain, UserCircle } from "lucide-react";
import ThemeSwitcher from "./ThemeSwitcher";
import { useAuth } from "@/lib/auth";

const TITLES: Record<string, string> = {
  dashboard: "Dashboard", users: "Pengguna", gunung: "Kelola Gunung", destinasi: "Destinasi", booking: "Booking", bukti: "Bukti Pendakian",
  sertifikat: "Sertifikat", cuaca: "Cuaca", tips: "Tips", peralatan: "Peralatan", checklist: "Checklist", profil: "Profil", riwayat: "Riwayat",
  reward: "Reward", ulasan: "Ulasan", buat: "Booking Baru",
};

export default function AppTopbar({ role }: { role: "admin" | "user" }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const setOpen = (fn: boolean | ((v: boolean) => boolean)) => setOpenFor((cur) => ((typeof fn === "function" ? fn(cur === pathname) : fn) ? pathname : null));
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpenFor(null); };
    document.addEventListener("pointerdown", h);
    return () => document.removeEventListener("pointerdown", h);
  }, [open]);

  const parts = pathname.split("/").filter(Boolean).slice(1);
  const section = TITLES[parts[0]] ?? "Panel";
  const initial = (user?.name ?? "?").trim().charAt(0).toUpperCase();

  async function out() { await logout(); router.replace("/login"); }

  return (
    <div className="hb-appbar sticky top-0 z-40">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link href={role === "admin" ? "/admin/dashboard" : "/user/dashboard"} className="flex shrink-0 items-center gap-2" aria-label="HikerBest dashboard">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-800 text-white"><Mountain className="h-4 w-4" /></span>
            <span className="hidden text-sm font-extrabold tracking-tight text-slate-900 sm:inline">Hiker<span className="text-emerald-700">Best</span></span>
          </Link>
          <span className="hidden h-5 w-px bg-slate-300 sm:block" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-extrabold text-slate-900">{section}</p>
            <p className="truncate text-[11px] font-medium text-slate-500">{role === "admin" ? "Panel Administrator" : "Panel Pendaki"}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/" className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-900/5 md:inline-flex">Situs publik <ExternalLink className="h-3.5 w-3.5" /></Link>
          <ThemeSwitcher dir="down" />
          <div ref={box} className="relative">
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex items-center gap-2 rounded-full border border-slate-900/10 bg-white/60 py-1 pl-1 pr-2.5 hover:bg-white/90">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 text-xs font-black text-white">{initial}</span>
              <span className="hidden max-w-[9rem] truncate text-xs font-bold text-slate-800 sm:block">{user?.name}</span>
              <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {open && (
                <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.14 }}
                  className="hb-liquid absolute right-0 top-12 z-50 w-60 rounded-2xl p-2 shadow-xl">
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-extrabold text-slate-900">{user?.name}</p>
                    <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <div className="my-1 h-px bg-slate-900/10" />
                  {role === "user" && <Link href="/user/profil" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-900/5"><UserCircle className="h-4 w-4" /> Profil saya</Link>}
                  <Link href="/" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-900/5 md:hidden"><ExternalLink className="h-4 w-4" /> Situs publik</Link>
                  <button type="button" onClick={out} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-500/10"><LogOut className="h-4 w-4" /> Keluar</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}