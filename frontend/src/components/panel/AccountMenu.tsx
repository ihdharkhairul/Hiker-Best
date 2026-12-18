"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronsUpDown, LogOut, Settings } from "lucide-react";
import type { AuthUser } from "@/lib/auth";

/** Menu akun di dasar sidebar: Pengaturan akun langsung membuka halaman Profil, Keluar mengakhiri sesi. */
export default function AccountMenu({ user, role, onLogout }: { user: AuthUser; role: "admin" | "user"; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const initial = user.name.trim().charAt(0).toUpperCase();

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    // Fokus ke item pertama supaya bisa langsung dipakai dengan keyboard
    box.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [open]);

  const avatar = (size: string) => user.photo_url
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={user.photo_url} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
    : <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-[var(--hb-forest)] text-sm font-black text-[var(--hb-surface)]`}>{initial}</span>;

  return (
    <div ref={box} className="relative">
      {open && (
        <div role="menu" aria-label="Menu akun" className="hb-menu absolute inset-x-0 bottom-full mb-2 overflow-hidden">
          <div className="flex items-center gap-3 border-b border-[var(--hb-line)] p-3">
            {avatar("h-10 w-10")}
            <span className="min-w-0 leading-tight"><span className="block truncate text-sm font-extrabold">{user.name}</span><span className="hb-mute block truncate text-[11px]">{user.email}</span></span>
          </div>
          {role === "user" && (
            <Link href="/user/profil" role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 text-sm font-semibold hover:bg-[var(--hb-surface-2)] focus-visible:bg-[var(--hb-surface-2)]"><Settings className="h-[18px] w-[18px]" aria-hidden /> Pengaturan akun</Link>
          )}
          <button type="button" role="menuitem" onClick={() => { setOpen(false); onLogout(); }} className="flex w-full items-center gap-3 border-t border-[var(--hb-line)] px-4 text-left text-sm font-semibold text-[var(--hb-danger)] hover:bg-[var(--hb-surface-2)] focus-visible:bg-[var(--hb-surface-2)]"><LogOut className="h-[18px] w-[18px]" aria-hidden /> Keluar</button>
        </div>
      )}
      <button ref={trigger} type="button" aria-haspopup="menu" aria-expanded={open} aria-label={`Akun ${user.name}`} onClick={() => setOpen((o) => !o)} className="hb-glass-soft flex w-full items-center gap-3 rounded-[var(--hb-r-md)] p-2.5 text-left transition hover:bg-[var(--hb-surface)]">
        {avatar("h-10 w-10")}
        <span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-sm font-extrabold">{user.name}</span><span className="hb-mute block truncate text-[11px]">{user.email}</span></span>
        <ChevronsUpDown className="hb-mute h-4 w-4 shrink-0" aria-hidden />
      </button>
    </div>
  );
}