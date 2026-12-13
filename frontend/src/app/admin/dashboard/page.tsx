"use client";

import Link from "next/link";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { AreaTrend, HBars, Donut } from "@/components/charts/HbCharts";
import { MOCK_MOUNTAINS, MOCK_STATS, MOCK_TIPS } from "@/lib/mockData";
import { BOOKINGS_MONTHLY, TOP_MOUNTAINS, BOOKING_STATUS, RECENT_ACTIVITY } from "@/lib/chartData";
import { Users, Mountain, Ticket, Award, BookOpen, CloudSun, TrendingUp } from "lucide-react";

const BADGE: Record<string, string> = {
  Pending: "bg-amber-400/15 text-amber-300", Disetujui: "bg-emerald-400/15 text-emerald-300", Selesai: "bg-lime-300/15 text-lime-300",
};

export default function AdminDashboardPage() {
  const cards = [
    { label: "Total User", value: MOCK_STATS.users, delta: 8, icon: Users },
    { label: "Total Gunung", value: MOCK_MOUNTAINS.length, delta: 0, icon: Mountain },
    { label: "Total Booking", value: MOCK_STATS.bookings, delta: 12, icon: Ticket },
    { label: "Total Sertifikat", value: MOCK_STATS.certificates, delta: 6, icon: Award },
    { label: "Total Artikel", value: MOCK_TIPS.length, delta: 3, icon: BookOpen },
    { label: "Data Cuaca", value: MOCK_MOUNTAINS.length, delta: 5, icon: CloudSun },
  ];
  const total = BOOKING_STATUS.reduce((a, b) => a + b.v, 0);

  return (
    <UnifiedSidebar role="admin">
      <div className="space-y-4">
        <div className="hb-dark-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5 sm:p-6">
          <div>
            <h1 className="text-xl font-black text-white sm:text-2xl">Dashboard Admin</h1>
            <p className="text-xs text-emerald-100/70 sm:text-sm">Ringkasan operasional HikerBest</p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/booking" className="rounded-full bg-amber-400/15 px-3.5 py-2 text-xs font-bold text-amber-300">24 Booking Pending</Link>
            <Link href="/admin/bukti" className="rounded-full bg-sky-400/15 px-3.5 py-2 text-xs font-bold text-sky-300">Bukti Menunggu</Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {cards.map((c) => (
            <div key={c.label} className="hb-dark-card flex items-start justify-between rounded-3xl p-4 sm:p-5">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-100/60">{c.label}</div>
                <div className="mt-1 text-2xl font-black text-white sm:text-3xl">{c.value.toLocaleString("id-ID")}</div>
                <div className="mt-1 flex items-center gap-1 text-[11px] font-bold text-lime-300"><TrendingUp className="h-3 w-3" /> {c.delta}% bulan ini</div>
              </div>
              <div className="rounded-2xl bg-lime-300/15 p-2.5 text-lime-300"><c.icon className="h-5 w-5" /></div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="hb-dark-card rounded-3xl p-5 xl:col-span-2">
            <h3 className="font-extrabold text-white">Booking per Bulan</h3>
            <p className="mb-3 text-xs text-emerald-100/60">6 bulan terakhir</p>
            <div className="h-60 sm:h-72"><AreaTrend data={BOOKINGS_MONTHLY} xKey="m" yKey="v" id="adm-book" color="#059669" /></div>
          </div>
          <div className="hb-dark-card rounded-3xl p-5">
            <h3 className="font-extrabold text-white">Status Booking</h3>
            <p className="mb-3 text-xs text-emerald-100/60">Distribusi saat ini</p>
            <div className="h-48"><Donut data={BOOKING_STATUS} center={`${total}\nbooking`} /></div>
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] font-semibold text-emerald-50/80">
              {BOOKING_STATUS.map((s) => (
                <div key={s.name} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />{s.name} · {s.v}</div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="hb-dark-card rounded-3xl p-5 xl:col-span-2">
            <h3 className="font-extrabold text-white">Gunung Terpopuler</h3>
            <p className="mb-3 text-xs text-emerald-100/60">Berdasarkan jumlah booking</p>
            <div className="h-60"><HBars data={TOP_MOUNTAINS} xKey="name" yKey="v" /></div>
          </div>
          <div className="hb-dark-card rounded-3xl p-5">
            <h3 className="font-extrabold text-white">Aktivitas Terbaru</h3>
            <p className="mb-3 text-xs text-emerald-100/60">User, booking, sertifikat</p>
            <ul className="space-y-3">
              {RECENT_ACTIVITY.map((r, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-emerald-50">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lime-300/20 text-xs font-extrabold text-lime-300">{r.ic}</span>
                  <div className="min-w-0 flex-1"><div className="truncate text-[13px] font-semibold">{r.text}</div><div className="text-[11px] text-emerald-100/55">{r.time}</div></div>
                  {r.status && <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${BADGE[r.status]}`}>{r.status}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </UnifiedSidebar>
  );
}