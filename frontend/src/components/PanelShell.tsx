"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ExternalLink, LayoutGrid, LogOut, Search, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/useApi";
import LogoMark from "@/components/brand/LogoMark";
import AccountMenu from "./panel/AccountMenu";
import SplitWords from "./motion/SplitWords";
import LiveClock from "./LiveClock";
import ThemeSwitcher from "./ThemeSwitcher";
import { ADMIN_MENU, DOCK, USER_MENU, groupMenu, pageMeta, type MenuItem } from "./panel/menus";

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

/** Logo HikerBest (matahari berkacamata di atas gunung). */
function Mark({ size = "h-10 w-10" }: { size?: string }) {
  return <LogoMark className={`${size} drop-shadow-sm`} />;
}

function Count({ n, label }: { n: number; label: string }) {
  if (n <= 0) return null;
  return <span className="hb-count ml-auto" aria-label={`${n} ${label}`}>{n > 99 ? "99+" : n}</span>;
}

function PanelSearch({ menu }: { menu: MenuItem[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState<{ top: number; left: number; width: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const hits = useMemo(() => (q.trim() ? menu.filter((m) => `${m.label} ${m.group}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : []), [q, menu]);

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
    <div ref={box} className="relative hidden lg:block">
      <label className="hb-bar-chip h-11 w-64 gap-2 px-3 xl:w-80">
        <Search className="hb-mute h-4 w-4 shrink-0" aria-hidden />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); show(); }}
          onFocus={show}
          onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) go(hits[0].href); if (e.key === "Escape") setOpen(false); }}
          placeholder="Cari menu, misalnya cuaca"
          aria-label="Cari menu panel"
          className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-[var(--hb-mute)]"
        />
      </label>
      {open && rect && q.trim() !== "" && createPortal(
        <div data-ps-menu data-hb-nav className="hb-panel hb-menu fixed z-[300] p-1.5" style={{ top: rect.top, left: rect.left, width: Math.max(rect.width, 260) }}>
          {hits.length === 0 && <p className="hb-mute px-3 py-2.5 text-sm">Tidak ada menu yang cocok.</p>}
          {hits.map((m) => (
            <button key={m.href} type="button" onClick={() => go(m.href)} className={`hb-tone-${m.tone} flex min-h-11 w-full items-center gap-2.5 rounded-[var(--hb-r-md)] px-3 text-left text-sm font-semibold hover:bg-[var(--hb-surface-2)]`}>
              <m.icon className="hb-ico h-4 w-4 shrink-0" aria-hidden />
              <span className="flex-1">{m.label}</span>
              <span className="hb-mute text-[11px] font-medium">{m.group}</span>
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
  /** Menu yang sedang disorot; pil kaca meluncur ke sini, kembali ke menu aktif saat kursor keluar. */
  const [hoverHref, setHoverHref] = useState<string | null>(null);
  const alert = useApi<{ total_pending?: number; pending_bookings?: number; pending_proofs?: number }>(ready && user?.role === role ? (role === "admin" ? "/admin/dashboard" : "/dashboard") : null);

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (user.role !== role) router.replace(user.role === "admin" ? "/admin/dashboard" : "/user/dashboard");
    else if (role === "admin" && !user.is_super_admin && ADMIN_MENU.some((m) => m.superOnly && (pathname === m.href || pathname.startsWith(m.href + "/")))) router.replace("/admin/dashboard");
  }, [ready, user, role, router, pathname]);

  // Sheet menu mobile: tutup dengan Escape
  useEffect(() => {
    if (!sheet) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setSheetFor(null); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [sheet]);

  if (!ready || !user || user.role !== role) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center" role="status">
        <div className="flex flex-col items-center gap-3">
          <span className="animate-pulse"><Mark size="h-12 w-12" /></span>
          <p className="hb-mute text-xs font-semibold">Menyiapkan panel</p>
        </div>
      </div>
    );
  }

  const isSuper = !!user.is_super_admin;
  const menu = role === "admin" ? ADMIN_MENU.filter((m) => !m.superOnly || isSuper) : USER_MENU;
  const groups = groupMenu(menu);
  const meta = pageMeta(pathname, role);
  const isActive = (h: string) => pathname === h || (!h.endsWith("/dashboard") && pathname.startsWith(h));
  const current = menu.find((m) => isActive(m.href));
  const dock = DOCK[role].map((h) => menu.find((m) => m.href === h)).filter((m): m is MenuItem => !!m);
  const pendingBookings = alert.data?.pending_bookings ?? 0;
  const pendingProofs = alert.data?.pending_proofs ?? 0;
  const pending = role === "admin" ? pendingBookings + pendingProofs : (alert.data?.total_pending ?? 0);
  const bellHref = role === "admin" ? (pendingBookings === 0 && pendingProofs > 0 ? "/admin/bukti" : "/admin/booking") : "/user/booking";
  const bellLabel = role === "admin" ? `${pending} booking dan bukti menunggu tindakan` : `${pending} booking menunggu persetujuan`;
  const seg = pathname.split("/").filter(Boolean)[1] ?? "dashboard";
  const roleName = role === "admin" ? (isSuper ? "Panel Super Admin" : "Panel Admin Gunung") : "Panel Pendaki";

  /** Jumlah antrean per menu (hanya admin: itulah tugas yang perlu dikerjakan). */
  const countFor = (href: string) => role !== "admin" ? 0 : href === "/admin/booking" ? pendingBookings : href === "/admin/bukti" ? pendingProofs : 0;

  async function out() { await logout(); router.replace("/login"); }

  return (
    <ShellCtx.Provider value>
      <div className="hb-panel min-h-screen">
        <div className="mx-auto flex max-w-[1680px] gap-5 p-3 sm:p-4 lg:p-5">
          {/* Sidebar desktop: menu berkelompok, tetap di tempat saat halaman digulir */}
          <aside className="hb-side sticky top-5 hidden h-[calc(100dvh-2.5rem)] w-64 shrink-0 flex-col rounded-[var(--hb-r-lg)] lg:flex">
            <Link href={`/${role}/dashboard`} className="flex items-center gap-3 border-b border-[var(--hb-line)] px-4 py-4" aria-label="HikerBest, ke dashboard">
              <Mark />
              <span className="leading-tight">
                <span className="block text-lg font-extrabold tracking-tight">Hiker<span className="text-[var(--hb-forest)]">Best</span></span>
                <span className="hb-mute block text-xs font-semibold">{roleName}</span>
              </span>
            </Link>
            <nav data-hb-nav data-hb-pill data-lenis-prevent onMouseLeave={() => setHoverHref(null)} className="flex-1 overflow-y-auto overscroll-contain px-3 pb-4" aria-label="Menu panel">
              {groups.map((g) => (
                <div key={g.group} role="group" aria-labelledby={`grp-${g.group}`}>
                  <p id={`grp-${g.group}`} className="hb-group-label">{g.group}</p>
                  {g.items.map((m) => (
                    <Link key={m.href} href={m.href} onMouseEnter={() => setHoverHref(m.href)} onFocus={() => setHoverHref(m.href)} data-active={isActive(m.href) ? "1" : "0"} aria-current={isActive(m.href) ? "page" : undefined} className={`hb-side-link hb-tone-${m.tone} relative isolate`}>
                      {(hoverHref ?? groups.flatMap((x) => x.items).find((x) => isActive(x.href))?.href) === m.href && (
                        <motion.span layoutId="hb-side-pill" aria-hidden className="hb-glass-pill absolute inset-0 -z-10 rounded-[var(--hb-r-md)]" transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.8 }} />
                      )}
                      <m.icon className="hb-ico h-[18px] w-[18px] shrink-0" aria-hidden />
                      <span className="min-w-0 truncate">{m.label}</span>
                      <Count n={countFor(m.href)} label="menunggu" />
                    </Link>
                  ))}
                </div>
              ))}
            </nav>
            <div className="space-y-2 border-t border-[var(--hb-line)] p-3">
              <Link href="/" className="hb-side-link text-xs"><ExternalLink className="h-4 w-4 shrink-0" aria-hidden />Buka situs publik</Link>
              <AccountMenu user={user} role={role} onLogout={out} />
            </div>
          </aside>

          <div className="min-w-0 flex-1 pb-28 lg:pb-6">
            {/* Topbar: kaca cair, menempel di atas. Mobile hanya logo, lonceng, tema; jam pindah ke menu. */}
            <header className="hb-bar hb-liquid hb-liquid-warp hb-nav sticky top-3 z-40 mb-4 flex h-14 items-center justify-between gap-2 rounded-full pl-2 pr-2 sm:h-16 sm:pl-3">
              <Link href={`/${role}/dashboard`} className="flex min-w-0 items-center gap-2 lg:hidden" aria-label="HikerBest, ke dashboard">
                <Mark size="h-10 w-10" />
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-sm font-extrabold">Hiker<span className="text-[var(--hb-forest)]">Best</span></span>
                  <span className="hb-mute block truncate text-[11px] font-semibold">{roleName}</span>
                </span>
              </Link>
              <PanelSearch menu={menu} />
              <div className="flex items-center gap-2">
                <Link href={bellHref} aria-label={pending > 0 ? bellLabel : "Tidak ada yang menunggu"} className="hb-bar-chip relative h-11 w-11 shrink-0 justify-center">
                  <Bell className="h-[18px] w-[18px]" aria-hidden />
                  {pending > 0 && <span className="hb-count absolute -right-1 -top-1">{pending > 99 ? "99+" : pending}</span>}
                </Link>
                <LiveClock className="hidden md:inline-flex" />
                <ThemeSwitcher dir="down" />
              </div>
            </header>

            {/* Banner: satu-satunya sumber judul halaman */}
            {meta.big ? (
              <section className="hb-hero relative overflow-hidden rounded-[var(--hb-r-lg)]">
                <div data-parallax="0.1" aria-hidden className="absolute inset-x-0 -inset-y-[8%] bg-cover bg-center" style={{ backgroundImage: `url(${heroImage(seg)})` }} />
                <div className="hb-hero-shade absolute inset-0" />
                <div className="relative flex min-h-[200px] flex-col justify-end p-5 sm:min-h-[240px] sm:p-7">
                  <p className="font-[family-name:var(--font-hb-mono)] text-xs font-semibold text-white/80">{roleName}</p>
                  <h1 key={pathname} className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-5xl"><SplitWords text={meta.title} /></h1>
                  <p className="mt-1.5 max-w-2xl text-sm font-medium text-white/85 sm:text-base">{meta.sub}</p>
                </div>
              </section>
            ) : (
              <section className="hb-banner hb-contour overflow-hidden px-5 py-5 sm:px-7 sm:py-6">
                {current && <p className="hb-eyebrow">{current.group}</p>}
                <h1 key={pathname} className="mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl"><SplitWords text={meta.title} /></h1>
                <p className="hb-mute mt-1 max-w-2xl text-sm font-medium sm:text-base">{meta.sub}</p>
              </section>
            )}

            <main id="konten" className="mt-4">{children}</main>
          </div>
        </div>

        {/* Dock mobile: 4 tujuan utama + Menu */}
        <nav data-hb-nav aria-label="Navigasi panel" className="fixed inset-x-3 z-50 lg:hidden" style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
          <div className="hb-liquid hb-nav grid grid-cols-5 rounded-[22px] p-1.5">
            {dock.map((m) => (
              <Link key={m.href} href={m.href} aria-current={isActive(m.href) ? "page" : undefined} className={`hb-tone-${m.tone} relative flex min-h-[54px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-[16px] text-[11px] font-bold ${isActive(m.href) ? "text-[var(--hb-ink)]" : "hb-mute"}`}>
                {isActive(m.href) && <motion.span layoutId="hb-panel-dock" className="absolute inset-0 rounded-[16px] border-b-2 border-[var(--hb-trail)] bg-[var(--hb-surface)]" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                <span className="relative"><m.icon className="hb-ico h-5 w-5" aria-hidden />{countFor(m.href) > 0 && <span className="absolute -right-2 -top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--hb-surface)] bg-[var(--hb-trail)]" aria-hidden />}</span>
                <span className="relative max-w-full truncate px-0.5">{m.short ?? m.label}</span>
              </Link>
            ))}
            <button type="button" onClick={() => setSheetFor(pathname)} aria-haspopup="dialog" aria-expanded={sheet} className="hb-mute flex min-h-[54px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-[16px] text-[11px] font-bold">
              <LayoutGrid className="h-5 w-5" aria-hidden />Menu
            </button>
          </div>
        </nav>

        {/* Sheet menu mobile: daftar satu kolom berkelompok, sama dengan sidebar */}
        <AnimatePresence>
          {sheet && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheetFor(null)} className="fixed inset-0 z-[80] bg-[rgb(12_24_18/0.5)] lg:hidden" />
              <motion.div data-lenis-prevent data-hb-nav role="dialog" aria-modal="true" aria-label="Menu panel" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }}
                className="hb-panel fixed inset-x-2 z-[90] flex max-h-[85dvh] flex-col overflow-hidden rounded-[var(--hb-r-lg)] border border-[var(--hb-line)] bg-[var(--hb-surface)] shadow-[var(--hb-shadow-2)] lg:hidden" style={{ bottom: "max(0.5rem, env(safe-area-inset-bottom))" }}>
                <div className="flex items-center justify-between gap-3 border-b border-[var(--hb-line)] px-4 py-3">
                  <div className="min-w-0 leading-tight"><p className="truncate text-sm font-extrabold">{user.name}</p><p className="hb-mute truncate text-[11px]">{role === "admin" ? (isSuper ? "Super Admin" : "Admin Gunung") : "Pendaki"} &middot; {user.email}</p></div>
                  <button type="button" autoFocus onClick={() => setSheetFor(null)} aria-label="Tutup menu" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--hb-surface-2)]"><X className="h-5 w-5" aria-hidden /></button>
                </div>
                <nav aria-label="Semua menu" className="flex-1 overflow-y-auto px-2 pb-3">
                  {groups.map((g) => (
                    <div key={g.group}>
                      <p className="hb-group-label">{g.group}</p>
                      {g.items.map((m) => (
                        <Link key={m.href} href={m.href} onClick={() => setSheetFor(null)} data-active={isActive(m.href) ? "1" : "0"} aria-current={isActive(m.href) ? "page" : undefined} className={`hb-side-link hb-tone-${m.tone} min-h-12`}>
                          <m.icon className="hb-ico h-5 w-5 shrink-0" aria-hidden />
                          <span className="min-w-0 truncate">{m.label}</span>
                          <Count n={countFor(m.href)} label="menunggu" />
                        </Link>
                      ))}
                    </div>
                  ))}
                </nav>
                <div className="flex flex-wrap items-center gap-2 border-t border-[var(--hb-line)] p-3">
                  <LiveClock />
                  <Link href="/" onClick={() => setSheetFor(null)} className="hb-btn hb-btn-ghost flex-1"><ExternalLink className="h-4 w-4" aria-hidden /> Situs publik</Link>
                  <button type="button" onClick={out} className="hb-btn hb-btn-ghost flex-1 text-[var(--hb-danger)]"><LogOut className="h-4 w-4" aria-hidden /> Keluar</button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </ShellCtx.Provider>
  );
}
