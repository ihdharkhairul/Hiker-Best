"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, CloudSun, Compass, House, LayoutDashboard, LogIn, Mountain, ScrollText, UserRound, X } from "lucide-react";
import ThemeSwitcher from "./ThemeSwitcher";
import { useAuth } from "@/lib/auth";

const NAV = [
  { href: "/", label: "Beranda", icon: House },
  { href: "/destinasi", label: "Destinasi", icon: Compass },
  { href: "/cuaca", label: "Cuaca", icon: CloudSun },
  { href: "/tips", label: "Tips", icon: BookOpen },
  { href: "/syarat", label: "Syarat", icon: ScrollText },
];
const DOCK = NAV.slice(0, 4);

export default function NavbarLiquid() {
  const pathname = usePathname();
  const { user, ready } = useAuth();
  const [sheetFor, setSheetFor] = useState<string | null>(null);
  const sheet = sheetFor === pathname;
  const setSheet = (v: boolean) => setSheetFor(v ? pathname : null);
  const [hover, setHover] = useState<string | null>(null);
  // Navbar fixed: tinggi tetap dan tidak berubah saat digulir

  const dash = user?.role === "admin" ? "/admin/dashboard" : "/user/dashboard";
  const isActive = (h: string) => (h === "/" ? pathname === "/" : pathname.startsWith(h));
  const pill = hover ?? NAV.find((n) => isActive(n.href))?.href ?? null;

  return (
    <>
      {/* Desktop: pil kaca cair melayang di atas */}
      <header className="fixed inset-x-0 top-0 z-50 hidden px-6 pt-3 lg:block">
        <motion.nav
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
          className="hb-liquid hb-liquid-warp hb-nav mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full pl-4 pr-2 shadow-xl shadow-emerald-900/10"
        >
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="HikerBest beranda">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-white"><Mountain className="h-[18px] w-[18px]" /></span>
            <span className="hb-ink-strong text-lg font-extrabold tracking-tight">Hiker<span className="text-emerald-700">Best</span></span>
          </Link>

          <ul className="flex items-center gap-1" onMouseLeave={() => setHover(null)}>
            {NAV.map((n) => (
              <li key={n.href} onMouseEnter={() => setHover(n.href)} className="relative">
                {pill === n.href && (
                  <motion.span layoutId="hb-nav-pill" className="absolute inset-0 rounded-full bg-white/80 shadow-sm ring-1 ring-white" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                )}
                <Link href={n.href} className={`relative block px-4 py-2 text-sm font-semibold transition-colors ${isActive(n.href) ? "text-emerald-800" : "text-slate-700 hover:text-emerald-800"}`}>{n.label}</Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <ThemeSwitcher dir="down" />
            {!ready ? <span className="h-10 w-28 animate-pulse rounded-full bg-slate-900/5" /> : user ? (
              <Link href={dash} className="btn btn-sm h-10 rounded-full border-none bg-emerald-800 px-5 text-white hover:bg-emerald-700"><LayoutDashboard className="h-4 w-4" /> Dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="btn btn-sm h-10 rounded-full border border-slate-300 bg-white/50 px-5 text-slate-800 hover:bg-white/80">Masuk</Link>
                <Link href="/registrasi" className="btn btn-sm h-10 rounded-full border-none bg-emerald-800 px-5 text-white hover:bg-emerald-700">Daftar</Link>
              </>
            )}
          </div>
        </motion.nav>
      </header>
      {/* Penyangga setinggi navbar: navbar fixed tidak ikut bergeser atau mengecil saat digulir */}
      <div aria-hidden className="hidden h-[76px] lg:block" />

      {/* Mobile: bar atas kaca cair, tombol tema dan masuk selalu terlihat */}
      <header className="fixed inset-x-0 top-0 z-50 px-3 lg:hidden" style={{ paddingTop: "max(0.5rem, env(safe-area-inset-top))" }}>
        <div className="hb-liquid hb-nav flex h-14 items-center justify-between rounded-full pl-3 pr-2 shadow-xl shadow-emerald-900/10">
          <Link href="/" className="flex min-w-0 items-center gap-2" aria-label="HikerBest beranda">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-white"><Mountain className="h-[18px] w-[18px]" /></span>
            <span className="hb-ink-strong truncate text-base font-extrabold tracking-tight">Hiker<span className="text-emerald-700">Best</span></span>
          </Link>
          <div className="flex items-center gap-1.5">
            <ThemeSwitcher dir="down" />
            {ready && user
              ? <Link href={dash} aria-label="Dashboard" className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-800 text-white"><LayoutDashboard className="h-[18px] w-[18px]" /></Link>
              : <Link href="/login" className="flex h-10 items-center gap-1.5 rounded-full bg-emerald-800 px-4 text-sm font-bold text-white"><LogIn className="h-4 w-4" /> Masuk</Link>}
          </div>
        </div>
      </header>
      <div aria-hidden className="h-[68px] lg:hidden" />

      {/* Mobile: dock kaca cair melayang di bawah */}
      <nav aria-label="Navigasi utama" className="fixed inset-x-3 z-50 lg:hidden" style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <div className="hb-liquid hb-nav grid grid-cols-5 rounded-[26px] p-1.5 shadow-2xl shadow-emerald-950/20">
          {DOCK.map((n) => (
            <Link key={n.href} href={n.href} className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[10px] font-bold ${isActive(n.href) ? "text-emerald-900" : "text-slate-600"}`}>
              {isActive(n.href) && <motion.span layoutId="hb-dock-pill" className="absolute inset-0 rounded-[20px] bg-lime-300/70" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
              <n.icon className="relative h-5 w-5" /><span className="relative">{n.label}</span>
            </Link>
          ))}
          <button type="button" onClick={() => setSheet(true)} className="flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[10px] font-bold text-slate-600">
            <UserRound className="h-5 w-5" />{user ? "Akun" : "Masuk"}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {sheet && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)} className="fixed inset-0 z-[80] bg-emerald-950/45 backdrop-blur-sm lg:hidden" />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="hb-liquid fixed inset-x-2 z-[90] rounded-[28px] p-4 pb-5 shadow-2xl lg:hidden" style={{ bottom: "max(0.5rem, env(safe-area-inset-bottom))" }}>
              <div className="mb-3 flex items-center justify-between">
                <span className="hb-ink-strong text-base font-extrabold">Hiker<span className="text-emerald-700">Best</span></span>
                <div className="flex items-center gap-2">
                  <ThemeSwitcher dir="down" />
                  <button type="button" onClick={() => setSheet(false)} aria-label="Tutup" className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/5"><X className="h-5 w-5" /></button>
                </div>
              </div>
              <div className="grid gap-2">
                {user ? (
                  <Link href={dash} className="btn h-12 rounded-2xl border-none bg-emerald-800 text-white"><LayoutDashboard className="h-4 w-4" /> Buka Dashboard</Link>
                ) : (
                  <>
                    <Link href="/login" className="btn h-12 rounded-2xl border border-slate-300 bg-white/60 text-slate-800"><LogIn className="h-4 w-4" /> Masuk</Link>
                    <Link href="/registrasi" className="btn h-12 rounded-2xl border-none bg-emerald-800 text-white">Daftar Gratis</Link>
                  </>
                )}
                <Link href="/syarat" className="btn h-12 rounded-2xl border border-slate-300/70 bg-white/40 text-slate-700"><ScrollText className="h-4 w-4" /> Syarat dan Ketentuan</Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}