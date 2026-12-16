"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ExternalLink, Home, LayoutGrid, LogOut, Mountain, Search, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/useApi";
import LiveClock from "./LiveClock";
import ThemeSwitcher from "./ThemeSwitcher";
import { ADMIN_MENU, DOCK, USER_MENU, pageMeta, type MenuItem } from "./panel/menus";

const ShellCtx = createContext(false);
/** true bila komponen berada di dalam PanelShell (sidebar sudah dipasang di layout, jangan dipasang lagi). */
export const useInsideShell = () => useContext(ShellCtx);

const HERO_IMAGES = [
  "/assets/uploads/mountains/mountain_1781361958.jpg",
  "/assets/uploads/mountains/mountain_1781362348.jpg",
  "/assets/uploads/mountains/mountain_1781361939.jpg",
  "/assets/uploads/mountains/mountain_1781362533.jpg",
  "/assets/uploads/mountains/mountain_1781362116.jpg",
  "/assets/uploads/mountains/mountain_1781361790.jpg",
];

function heroImage(key: string): string {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return HERO_IMAGES[h % HERO_IMAGES.length];
}

function PanelSearch({ menu }: { menu: MenuItem[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState<{ top: number; left: number; width: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const hits = useMemo(() => (q.trim() ? menu.filter((m) => m.label.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : []), [q, menu]);

  useEffect(() => {
    if (!open) return;
    const h = (e: PointerEvent) => { const el = e.target as Element; if (!box.current?.contains(el) && !el.closest?.("[data-ps-menu]")) setOpen(false); };
    document.addEventListener("pointerdown", h);
    return () => document.removeEventListener("pointerdown", h);
  }, [open]);

  function show() {
    const r = box.current?.getBoundingClientRect();
    if (r) setRect({ top: r.bottom + 8, left: r.left, width: r.width });
    setOpen(true);
  }

  function go(href: string) { setOpen(false); setQ(""); router.push(href); }

  return (
    <div ref={box} className="relative hidden md:block">
      <label className="hb-glass-chip flex h-10 w-56 items-center gap-2 px-3 lg:w-72">
        <Search className="h-4 w-4 shrink-0 opacity-80" />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); show(); }}
          onFocus={show}
          onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) go(hits[0].href); if (e.key === "Escape") setOpen(false); }}
          placeholder="Cari menu..."
          aria-label="Cari menu panel"
          className="w-full bg-transparent text-sm font-medium text-white outline-none placeholder:text-white/70"
        />
      </label>
      {open && rect && hits.length > 0 && createPortal(
        <div data-ps-menu className="hb-panel hb-card fixed z-[300] p-1.5 shadow-2xl" style={{ top: rect.top, left: rect.left, width: Math.max(rect.width, 240) }}>
          {hits.map((m) => (
            <button key={m.href} type="button" onClick={() => go(m.href)} className={`hb-tone-${m.tone} flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold hover:bg-[var(--t-bg)]`}>
              <span className="hb-chip flex h-7 w-7 items-center justify-center rounded-lg"><m.icon className="h-4 w-4" /></span>{m.label}
            </button>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}

export default function PanelShell({ role, children }: { role: "admin" | "user"; children: React.ReactNode }) {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sheetFor, setSheetFor] = useState<string | null>(null);
  const sheet = sheetFor === pathname;
  const alert = useApi<{ total_pending?: number; pending_bookings?: number; pending_proofs?: number }>(ready && user?.role === role ? (role === "admin" ? "/admin/dashboard" : "/dashboard") : null);

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (user.role !== role) router.replace(user.role === "admin" ? "/admin/dashboard" : "/user/dashboard");
  }, [ready, user, role, router, pathname]);

  if (!ready || !user || user.role !== role) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <span className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-emerald-800 text-white"><Mountain className="h-6 w-6" /></span>
          <p className="text-xs font-semibold text-slate-500">Menyiapkan panel</p>
        </div>
      </div>
    );
  }

  const menu = role === "admin" ? ADMIN_MENU : USER_MENU;
  const meta = pageMeta(pathname, role);
  const isActive = (h: string) => pathname === h || (!h.endsWith("/dashboard") && pathname.startsWith(h));
  const dock = menu.filter((m) => DOCK[role].includes(m.href));
  const pending = role === "admin" ? (alert.data?.pending_bookings ?? 0) + (alert.data?.pending_proofs ?? 0) : (alert.data?.total_pending ?? 0);
  const bellHref = role === "admin" ? "/admin/booking" : "/user/booking";
  const initial = user.name.trim().charAt(0).toUpperCase();
  const seg = pathname.split("/").filter(Boolean)[1] ?? "dashboard";

  async function out() { await logout(); router.replace("/login"); }

  return (
    <ShellCtx.Provider value>
      <div className="hb-panel min-h-screen">
        <div className="mx-auto flex max-w-[1680px] gap-5 p-3 sm:p-4 lg:p-5">
          {/* Sidebar desktop: tetap di tempat saat halaman digulir */}
          <aside className="hb-side sticky top-5 hidden h-[calc(100dvh-2.5rem)] w-72 shrink-0 flex-col rounded-[28px] lg:flex">
            <Link href={`/${role}/dashboard`} className="flex items-center gap-3 border-b border-[var(--p-card-b)] px-5 py-5" aria-label="HikerBest dashboard">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-900/25"><Mountain className="h-6 w-6" /></span>
              <span className="leading-tight">
                <span className="block text-xl font-extrabold tracking-tight">Hiker<span className="text-[var(--hb-accent)]">Best</span></span>
                <span className="hb-mute block text-xs font-semibold">{role === "admin" ? "Panel Administrator" : "Panel Pendaki"}</span>
              </span>
            </Link>
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Menu panel">
              {menu.map((m) => (
                <Link key={m.href} href={m.href} data-active={isActive(m.href) ? "1" : "0"} className={`hb-side-link hb-tone-${m.tone}`}>
                  <span className="hb-chip flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"><m.icon className="h-[18px] w-[18px]" /></span>
                  {m.label}
                </Link>
              ))}
            </nav>
            <div className="space-y-2 border-t border-[var(--p-card-b)] p-3">
              <Link href="/" className="hb-side-link hb-tone-sky !py-2 text-xs"><span className="hb-chip flex h-7 w-7 items-center justify-center rounded-lg"><ExternalLink className="h-3.5 w-3.5" /></span>Situs publik</Link>
              <div className="hb-glass-soft flex items-center gap-3 rounded-2xl p-2.5">
                {user.photo_url
                  ? <img src={user.photo_url} alt="" className="h-10 w-10 rounded-full object-cover" />
                  : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-sm font-black text-white">{initial}</span>}
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-sm font-extrabold">{user.name}</span>
                  <span className="hb-mute block truncate text-[11px]">{user.email}</span>
                </span>
                <button type="button" onClick={out} aria-label="Keluar" className="flex h-9 w-9 items-center justify-center rounded-xl text-rose-500 transition hover:bg-rose-500/10"><LogOut className="h-[18px] w-[18px]" /></button>
              </div>
            </div>
          </aside>

          <div className="min-w-0 flex-1 pb-28 lg:pb-6">
            {/* Navbar panel: liquid glass, menempel di atas dan tidak bergerak saat halaman digulir */}
            <header className="hb-bar hb-liquid hb-liquid-warp hb-nav sticky top-3 z-40 mb-4 flex h-14 items-center justify-between gap-2 rounded-full pl-3 pr-2 shadow-xl shadow-emerald-900/10 sm:h-16 sm:pl-4">
              <Link href={`/${role}/dashboard`} className="flex min-w-0 items-center gap-2" aria-label="HikerBest dashboard">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white lg:hidden"><Mountain className="h-5 w-5" /></span>
                <span className="hb-mute hidden truncate text-sm font-extrabold sm:inline">{role === "admin" ? "Panel Administrator" : "Panel Pendaki"}</span>
              </Link>
              <div className="flex items-center gap-2">
                <PanelSearch menu={menu} />
                <Link href={bellHref} aria-label={`Notifikasi, ${pending} menunggu`} className="hb-glass-chip relative flex h-10 w-10 items-center justify-center">
                  <Bell className="h-[18px] w-[18px]" />
                  {pending > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white">{pending > 99 ? "99+" : pending}</span>}
                </Link>
                <LiveClock />
                <ThemeSwitcher dir="down" />
              </div>
            </header>

            {/* Banner: gambar + judul halaman */}
            <section className={`hb-hero relative overflow-hidden rounded-[28px] ${meta.big ? "min-h-[220px] sm:min-h-[280px]" : "min-h-[150px] sm:min-h-[180px]"}`} style={{ backgroundImage: `url(${heroImage(seg)})` }}>
              <div className="hb-hero-shade absolute inset-0" />
              <div className={`relative flex h-full flex-col justify-end p-4 sm:p-6 ${meta.big ? "min-h-[220px] sm:min-h-[280px]" : "min-h-[150px] sm:min-h-[180px]"}`}>
                <h1 className={`font-black tracking-tight text-white drop-shadow ${meta.big ? "text-3xl sm:text-5xl" : "text-2xl sm:text-4xl"}`}>{meta.title}</h1>
                <p className="mt-1.5 max-w-2xl text-sm font-medium text-white/85 sm:text-base">{meta.sub}</p>
              </div>
            </section>

            <main className="mt-4">{children}</main>
          </div>
        </div>

        {/* Dock mobile */}
        <nav aria-label="Navigasi panel" className="fixed inset-x-3 z-50 lg:hidden" style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
          <div className="hb-liquid hb-nav grid grid-cols-5 rounded-[26px] p-1.5 shadow-2xl shadow-emerald-950/20">
            {dock.map((m) => (
              <Link key={m.href} href={m.href} className={`hb-tone-${m.tone} relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[10px] font-bold ${isActive(m.href) ? "text-[var(--p-ink)]" : "hb-mute"}`}>
                {isActive(m.href) && <motion.span layoutId="hb-panel-dock" className="absolute inset-0 rounded-[20px] bg-[var(--t-bg)] ring-1 ring-[var(--t)]/30" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                <m.icon className="hb-ico relative h-5 w-5" /><span className="relative">{m.label}</span>
              </Link>
            ))}
            <button type="button" onClick={() => setSheetFor(pathname)} className="hb-mute flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[10px] font-bold">
              <LayoutGrid className="h-5 w-5" />Menu
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {sheet && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheetFor(null)} className="fixed inset-0 z-[80] bg-emerald-950/50 backdrop-blur-sm lg:hidden" />
              <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }}
                className="hb-liquid hb-nav fixed inset-x-2 z-[90] max-h-[80dvh] overflow-y-auto rounded-[28px] p-4 pb-5 shadow-2xl lg:hidden" style={{ bottom: "max(0.5rem, env(safe-area-inset-bottom))" }}>
                <div className="mb-3 flex items-center justify-between">
                  <div className="min-w-0 leading-tight"><p className="truncate text-sm font-extrabold">{user.name}</p><p className="hb-mute truncate text-[11px]">{role === "admin" ? "Administrator" : "Pendaki"}</p></div>
                  <button type="button" onClick={() => setSheetFor(null)} aria-label="Tutup" className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/10"><X className="h-5 w-5" /></button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {menu.map((m) => (
                    <Link key={m.href} href={m.href} onClick={() => setSheetFor(null)} className={`hb-tone-${m.tone} flex min-h-[74px] flex-col items-center justify-center gap-1.5 rounded-2xl text-[11px] font-bold ${isActive(m.href) ? "bg-[var(--t-bg)] ring-1 ring-[var(--t)]/40" : "bg-white/40"}`}>
                      <m.icon className="hb-ico h-5 w-5" />{m.label}
                    </Link>
                  ))}
                  <Link href="/" onClick={() => setSheetFor(null)} className="hb-tone-sky flex min-h-[74px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/40 text-[11px] font-bold"><Home className="hb-ico h-5 w-5" />Publik</Link>
                  <button type="button" onClick={out} className="flex min-h-[74px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-rose-500/10 text-[11px] font-bold text-rose-600"><LogOut className="h-5 w-5" />Keluar</button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </ShellCtx.Provider>
  );
}