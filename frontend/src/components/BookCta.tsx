"use client";

import Link from "next/link";
import { LayoutDashboard, LogIn, Ticket, UserPlus } from "lucide-react";
import { useAuth } from "@/lib/auth";

/** Tombol booking: pendaki langsung ke form, tamu wajib daftar atau masuk dulu. */
export default function BookCta({ slug }: { slug: string }) {
  const { user, ready } = useAuth();
  const target = `/user/booking/buat?gunung=${slug}`;
  const btn = "btn rounded-2xl border-none shadow-md";

  if (!ready) return <span className={`${btn} pointer-events-none bg-emerald-600/60 text-white`}><Ticket className="h-4 w-4" /> Memuat</span>;
  if (user?.role === "user") return <Link href={target} className={`${btn} bg-emerald-600 text-white hover:bg-emerald-500`}><Ticket className="h-4 w-4" /> Booking Sekarang</Link>;
  if (user?.role === "admin") return <Link href="/admin/dashboard" className={`${btn} bg-slate-800 text-white`}><LayoutDashboard className="h-4 w-4" /> Buka Panel Admin</Link>;
  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex flex-wrap justify-end gap-2">
        <Link href={`/registrasi?next=${encodeURIComponent(target)}`} className={`${btn} bg-emerald-600 text-white hover:bg-emerald-500`}><UserPlus className="h-4 w-4" /> Daftar untuk Booking</Link>
        <Link href={`/login?next=${encodeURIComponent(target)}`} className="btn rounded-2xl border border-slate-300 bg-white/70 text-slate-800"><LogIn className="h-4 w-4" /> Masuk</Link>
      </div>
      <p className="text-[11px] font-medium text-slate-500">Daftar atau masuk dulu sebelum memesan tiket.</p>
    </div>
  );
}