"use client";

import Link from "next/link";
import RewardIcon from "@/components/RewardIcon";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { AreaTrend, VBars, Donut } from "@/components/charts/HbCharts";
import { MOCK_MOUNTAINS, MOCK_USER_BOOKINGS } from "@/lib/mockData";
import { MOCK_HISTORY, MOCK_REWARDS } from "@/lib/userMockData";
import { HIKES_MONTHLY } from "@/lib/chartData";
import { Mountain, Ticket, Award, Trophy, Heart } from "lucide-react";

export default function UserDashboardPage() {
  const certs = MOCK_HISTORY.filter((h) => h.cert).length;
  const activeBookings = MOCK_USER_BOOKINGS.filter((b) => b.status !== "completed").length;
  const level = MOCK_REWARDS.find((r) => certs >= r.min && (r.max === null || certs <= r.max)) ?? MOCK_REWARDS[0];
  const nextTarget = MOCK_REWARDS.find((r) => r.min > certs);
  const remaining = nextTarget ? nextTarget.min - certs : 0;
  const peaks = MOCK_HISTORY.map((h) => ({ name: h.mountain.replace("Gunung ", ""), v: h.altitude }));
  const favorites = MOCK_MOUNTAINS.filter((m) => m.is_featured).slice(0, 3);

  const cards = [
    { label: "Total Pendakian", value: MOCK_HISTORY.length, icon: Mountain, tone: "from-emerald-500 to-teal-600" },
    { label: "Booking Aktif", value: activeBookings, icon: Ticket, tone: "from-amber-500 to-orange-600" },
    { label: "Sertifikat", value: certs, icon: Award, tone: "from-sky-500 to-cyan-600" },
    { label: "Level Reward", value: level.label.replace(" Hiker", ""), icon: Trophy, tone: "from-lime-400 to-lime-600" },
  ];

  return (
    <UnifiedSidebar role="user">
      <div className="space-y-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-600 p-6 text-white shadow-xl shadow-emerald-900/20">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-lime-300/30 blur-3xl" />
          <h1 className="relative text-xl font-black sm:text-2xl">Selamat datang kembali, Pendaki! <RewardIcon label={level.label} className="ml-1 inline h-6 w-6 text-lime-200" /></h1>
          <p className="relative mt-1 text-sm text-emerald-50/90">{nextTarget ? `${remaining} gunung lagi menuju ${nextTarget.label}.` : "Kamu sudah di level tertinggi!"}</p>
          <Link href="/user/booking/buat" className="btn relative mt-4 h-11 rounded-full border-none bg-lime-300 px-6 text-lime-950 hover:bg-lime-200">Booking Pendakian</Link>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {cards.map((c) => (
            <div key={c.label} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br ${c.tone} text-white shadow-md`}><c.icon className="h-5 w-5" /></div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{c.label}</div>
              <div className="mt-0.5 text-2xl font-black text-slate-900">{c.value}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-2">
            <h3 className="font-extrabold text-slate-900">Aktivitas Pendakian</h3>
            <p className="mb-3 text-xs text-slate-500">Jumlah pendakian per bulan</p>
            <div className="h-56 sm:h-64"><AreaTrend data={HIKES_MONTHLY} xKey="m" yKey="v" id="usr-hike" color="#10b981" /></div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="font-extrabold text-slate-900"><RewardIcon label={level.label} className="mr-1.5 inline h-5 w-5" />{level.label}</h3>
            <p className="mb-2 text-xs text-slate-500">{certs} gunung terkumpul</p>
            <div className="h-44"><Donut data={[{ name: "Terkumpul", v: Math.max(certs, 0.0001), color: "#a3e635" }, { name: "Menuju level berikut", v: Math.max(remaining, 0.0001), color: "#e2e8f0" }]} center={`${certs}/${nextTarget ? nextTarget.min : certs}`} /></div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="font-extrabold text-slate-900">Ketinggian Puncak</h3>
            <p className="mb-3 text-xs text-slate-500">mdpl yang sudah ditaklukkan</p>
            <div className="h-48"><VBars data={peaks} xKey="name" yKey="v" color="#14b8a6" /></div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="font-extrabold text-slate-900">Cuaca Terbaru</h3>
            <p className="mb-3 text-xs text-slate-500">Update harian gunung</p>
            <div className="space-y-2.5">
              {MOCK_MOUNTAINS.slice(0, 4).map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5 text-sm">
                  <div><div className="font-bold text-slate-900">{m.name.replace("Gunung ", "")}</div><div className="text-[11px] text-slate-500">{m.weather.condition}</div></div>
                  <div className="text-right"><div className="font-black">{m.weather.temperature}°C</div>
                    <span className={`text-[10px] font-bold ${m.weather.is_safe ? "text-emerald-600" : "text-rose-600"}`}>{m.weather.is_safe ? "Aman" : "Waspada"}</span></div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="flex items-center gap-2 font-extrabold text-slate-900"><Heart className="h-4 w-4 text-rose-500" /> Destinasi Favorit</h3>
            <p className="mb-3 text-xs text-slate-500">Rekomendasi untukmu</p>
            <div className="space-y-2.5">
              {favorites.map((m) => (
                <Link key={m.id} href={`/user/destinasi/${m.slug}`} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-2 transition-colors hover:bg-lime-100/70">
                  <img src={m.thumbnail_url} alt={m.name} className="h-14 w-14 rounded-xl object-cover" />
                  <div className="min-w-0"><div className="truncate text-sm font-bold text-slate-900">{m.name}</div><div className="text-[11px] text-slate-500">{m.altitude.toLocaleString("id-ID")} mdpl · {m.difficulty}</div></div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </UnifiedSidebar>
  );
}