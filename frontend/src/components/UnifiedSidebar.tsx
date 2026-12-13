"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { useState } from "react";
import {
  LayoutDashboard, Compass, Ticket, CloudSun, BookOpen, ListChecks, Backpack, UserCircle, Award,
  History, Trophy, Users, Mountain, Image as ImageIcon, LogOut, LayoutGrid, X, Home, MessageSquareText,
} from "lucide-react";

const ADMIN = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Pengguna", icon: Users },
  { href: "/admin/gunung", label: "Gunung", icon: Mountain },
  { href: "/admin/booking", label: "Booking", icon: Ticket },
  { href: "/admin/bukti", label: "Bukti", icon: ImageIcon },
  { href: "/admin/sertifikat", label: "Sertifikat", icon: Award },
  { href: "/admin/ulasan", label: "Ulasan", icon: MessageSquareText },
  { href: "/admin/cuaca", label: "Cuaca", icon: CloudSun },
  { href: "/admin/tips", label: "Tips", icon: BookOpen },
  { href: "/admin/peralatan", label: "Peralatan", icon: Backpack },
  { href: "/admin/checklist", label: "Checklist", icon: ListChecks },
];
const USER = [
  { href: "/user/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/user/destinasi", label: "Destinasi", icon: Compass },
  { href: "/user/cuaca", label: "Cuaca", icon: CloudSun },
  { href: "/user/tips", label: "Tips", icon: BookOpen },
  { href: "/user/booking", label: "Booking", icon: Ticket },
  { href: "/user/checklist", label: "Checklist", icon: ListChecks },
  { href: "/user/peralatan", label: "Peralatan", icon: Backpack },
  { href: "/user/profil", label: "Profil", icon: UserCircle },
  { href: "/user/sertifikat", label: "Sertifikat", icon: Award },
  { href: "/user/riwayat", label: "Riwayat", icon: History },
  { href: "/user/reward", label: "Reward", icon: Trophy },
  { href: "/user/ulasan", label: "Ulasan", icon: MessageSquareText },
];

export default function UnifiedSidebar({ role, children }: { role: "admin" | "user"; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sheet, setSheet] = useState(false);
  const { logout: signOut } = useAuth();

  const menu = role === "admin" ? ADMIN : USER;
  const primary = role === "admin"
    ? ["/admin/dashboard", "/admin/gunung", "/admin/booking", "/admin/bukti"]
    : ["/user/dashboard", "/user/destinasi", "/user/booking", "/user/sertifikat"];
  const bottom = menu.filter((m) => primary.includes(m.href));
  const isActive = (h: string) => pathname === h || (!h.endsWith("/dashboard") && pathname.startsWith(h));

  async function logout() {
    await signOut();
    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex max-w-7xl gap-6 px-3 py-4 sm:px-6 sm:py-6">
        <aside className="liquid-sidebar-surface sticky top-[4.5rem] hidden h-[calc(100vh-6rem)] w-64 shrink-0 flex-col rounded-3xl p-4 lg:flex">
          <div className="liquid-sidebar-blob" />
          <div className="relative z-10 mb-4 flex items-center justify-between px-2">
            <span className="rounded-full bg-lime-200/90 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-900">
              {role === "admin" ? "Panel Admin" : "Panel Pendaki"}
            </span>
          </div>
          <nav className="relative z-10 flex-1 space-y-1 overflow-y-auto pr-1">
            {menu.map((m) => (
              <Link key={m.href} href={m.href} className={`relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all ${isActive(m.href) ? "text-emerald-900" : "text-slate-600 hover:bg-white/60 hover:text-slate-900"}`}>
                {isActive(m.href) && <motion.span layoutId="sidebar-active" className="absolute inset-0 -z-10 rounded-2xl border border-lime-400/50 bg-lime-200/60 shadow-sm" transition={{ type: "spring", stiffness: 360, damping: 28 }} />}
                <m.icon className={`h-4 w-4 ${isActive(m.href) ? "text-emerald-700" : "text-slate-500"}`} /> {m.label}
              </Link>
            ))}
          </nav>
          <div className="relative z-10 space-y-1 border-t border-slate-200/60 pt-3">
            <Link href="/" className="flex items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-white/60"><Home className="h-4 w-4" /> Website Publik</Link>
            <button onClick={logout} className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50/90"><LogOut className="h-4 w-4" /> Keluar</button>
          </div>
        </aside>
        <main className="min-w-0 flex-1 pb-28 lg:pb-8">{children}</main>
      </div>

      {/* Bottom nav mobile */}
      <nav className="liquid-glass fixed inset-x-3 bottom-3 z-50 grid grid-cols-5 rounded-[26px] p-1.5 shadow-2xl lg:hidden" style={{ marginBottom: "env(safe-area-inset-bottom, 0px)" }}>
        {bottom.map((m) => (
          <Link key={m.href} href={m.href} className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[10px] font-bold transition-colors ${isActive(m.href) ? "bg-lime-300/70 text-emerald-950" : "text-slate-600"}`}>
            <m.icon className="h-5 w-5" /> {m.label}
          </Link>
        ))}
        <button onClick={() => setSheet(true)} className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[10px] font-bold text-slate-600">
          <LayoutGrid className="h-5 w-5" /> Menu
        </button>
      </nav>

      <AnimatePresence>
        {sheet && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)} className="fixed inset-0 z-[80] bg-emerald-950/45 backdrop-blur-sm" />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="liquid-glass fixed inset-x-2 bottom-2 z-[90] rounded-[28px] p-4 pb-6 shadow-2xl">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-extrabold">{role === "admin" ? "Menu Admin" : "Menu Pendaki"}</span>
                <button onClick={() => setSheet(false)} aria-label="Tutup" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5"><X className="h-4 w-4" /></button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {menu.map((m) => (
                  <Link key={m.href} href={m.href} onClick={() => setSheet(false)} className={`flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl text-[11px] font-bold ${isActive(m.href) ? "bg-lime-300/70 text-emerald-950" : "bg-slate-900/5 text-slate-700"}`}>
                    <m.icon className="h-5 w-5" /> {m.label}
                  </Link>
                ))}
                <Link href="/" onClick={() => setSheet(false)} className="flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-slate-900/5 text-[11px] font-bold text-slate-700"><Home className="h-5 w-5" /> Publik</Link>
                <button onClick={logout} className="flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-rose-500/10 text-[11px] font-bold text-rose-600"><LogOut className="h-5 w-5" /> Keluar</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}