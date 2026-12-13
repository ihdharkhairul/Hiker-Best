"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, MapPin, Mountain, Clock, Ticket, CloudSun, ShieldCheck, TriangleAlert, Pencil, Users, Compass } from "lucide-react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_MOUNTAINS } from "@/lib/mockData";
import ReviewSection from "@/components/reviews/ReviewSection";

const rupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");

export default function MountainDetail({ role, slug }: { role: "admin" | "user"; slug: string }) {
  const base = MOCK_MOUNTAINS.find((m) => m.slug === slug);
  const baseR = base as unknown as Record<string, unknown> | undefined;
  const [over, setOver] = useState<Record<string, unknown> | null>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    try {
      const r = localStorage.getItem("hb_admin_mountains");
      if (r) {
        const f = (JSON.parse(r) as Record<string, unknown>[]).find((x) => x.slug === slug);
        if (f) setOver(f);
      }
      const b = localStorage.getItem("hb_admin_bookings");
      const nm = base?.name;
      if (b && nm) setCount((JSON.parse(b) as { mountain: string }[]).filter((x) => x.mountain === nm).length);
    } catch { /* abaikan */ }
  }, [slug, base]);

  const g = (...keys: string[]) => {
    for (const k of keys) {
      const v = over?.[k] ?? baseR?.[k];
      if (v != null && v !== "") return v;
    }
    return undefined;
  };

  const backHref = role === "admin" ? "/admin/gunung" : "/user/destinasi";
  const backLabel = role === "admin" ? "Kelola Gunung" : "Destinasi";
  const name = g("name") as string | undefined;

  if (!name) {
    return (
      <UnifiedSidebar role={role}>
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-xl font-black text-slate-900">Gunung tidak ditemukan</h1>
          <Link href={backHref} className="btn mt-4 rounded-xl border-none bg-emerald-600 text-white">Kembali ke {backLabel}</Link>
        </div>
      </UnifiedSidebar>
    );
  }

  const img = g("thumbnail_url") as string | undefined;
  const alt = Number(g("altitude") ?? 0);
  const diff = String(g("difficulty") ?? "-");
  const loc = g("city", "location", "regency") as string | undefined;
  const dur = g("est_duration", "duration") as string | undefined;
  const price = Number(g("ticket_price", "price") ?? 0);
  const desc = g("description", "desc", "about", "summary") as string | undefined;
  const w = base?.weather;

  const info = [
    { icon: Mountain, l: "Ketinggian", v: alt ? `${alt.toLocaleString("id-ID")} mdpl` : "-" },
    { icon: Compass, l: "Kesulitan", v: diff },
    { icon: Clock, l: "Estimasi", v: dur ?? "-" },
    { icon: Ticket, l: "Tiket", v: price ? rupiah(price) : "-" },
  ];

  return (
    <UnifiedSidebar role={role}>
      <div className="space-y-4">
        <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-emerald-700"><ArrowLeft className="h-4 w-4" /> {backLabel}</Link>

        <div className="relative h-60 overflow-hidden rounded-3xl bg-slate-200 sm:h-80">
          {img && <img src={img} alt={name} className="h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <span className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white">{diff}</span>
            <h1 className="mt-2 text-2xl font-black text-white sm:text-4xl">{name}</h1>
            {loc && <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85"><MapPin className="h-4 w-4" /> {loc}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {info.map((i) => (
                <div key={i.l} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <i.icon className="h-5 w-5 text-emerald-600" />
                  <div className="mt-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">{i.l}</div>
                  <div className="text-sm font-extrabold text-slate-900">{i.v}</div>
                </div>
              ))}
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
              <h2 className="font-extrabold text-slate-900">Tentang Gunung</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc ?? "Belum ada deskripsi untuk gunung ini."}</p>
            </div>
          </div>

          <div className="space-y-4">
            {w && (
              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <h2 className="flex items-center gap-2 font-extrabold text-slate-900"><CloudSun className="h-4 w-4 text-sky-600" /> Cuaca Hari Ini</h2>
                <div className="mt-3 flex items-end justify-between">
                  <div><div className="text-4xl font-black text-slate-900">{w.temperature}°C</div><div className="text-sm text-slate-500">{w.condition}</div></div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${w.is_safe ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                    {w.is_safe ? <ShieldCheck className="h-3.5 w-3.5" /> : <TriangleAlert className="h-3.5 w-3.5" />} {w.is_safe ? "Aman" : "Waspada"}
                  </span>
                </div>
              </div>
            )}

            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              {role === "user" ? (
                <div className="grid gap-2">
                  <Link href="/user/booking/buat" className="btn h-12 rounded-xl border-none bg-emerald-600 text-white hover:bg-emerald-500"><Ticket className="h-4 w-4" /> Booking Pendakian</Link>
                  <Link href="/user/cuaca" className="btn h-12 rounded-xl border border-slate-300 bg-white text-slate-800"><CloudSun className="h-4 w-4" /> Cek Cuaca</Link>
                </div>
              ) : (
                <div className="grid gap-2">
                  <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                    <Users className="h-5 w-5 text-emerald-600" />
                    <div><div className="text-lg font-black text-slate-900">{count}</div><div className="text-[11px] font-semibold text-slate-500">Booking untuk gunung ini</div></div>
                  </div>
                  <Link href="/admin/gunung" className="btn h-12 rounded-xl border-none bg-emerald-600 text-white hover:bg-emerald-500"><Pencil className="h-4 w-4" /> Edit di Kelola Gunung</Link>
                  <Link href="/admin/booking" className="btn h-12 rounded-xl border border-slate-300 bg-white text-slate-800"><Ticket className="h-4 w-4" /> Lihat Booking</Link>
                </div>
              )}
            </div>
          </div>
        </div>

        <ReviewSection slug={slug} mountainName={name} />
      </div>
    </UnifiedSidebar>
  );
}