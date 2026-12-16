"use client";

import Link from "next/link";
import { Award, CalendarDays, CheckCircle2, CloudSun, Droplets, Mountain, Ticket, Trophy, Wind } from "lucide-react";
import { Donut } from "@/components/charts/HbCharts";
import PanelMap from "@/components/map/PanelMap";
import { Card, Empty, Kpi, Skeleton, StatusBadge } from "@/components/panel/ui";
import { formatDate, rupiah } from "@/lib/api";
import { useApi } from "@/lib/useApi";

interface BookingLite { id: number; booking_code: string; hike_date: string; participants: number; total_price: number; status: string; mountain?: { name: string; slug: string; altitude: number; thumbnail_url: string | null } }
interface Dash {
  total_hikes: number; total_certs: number; total_pending: number; total_approved: number;
  reward: { label: string; icon: string; min_cert: number; max_cert: number | null; description?: string } | null;
  active_booking: BookingLite | null;
  latest_weather: { id: number; temperature: string; humidity: number; wind_speed: string; weather_condition: string; is_safe: boolean; record_date: string; mountain?: { name: string; slug: string } }[];
  recent_bookings: BookingLite[];
  latest_certs: { id: number; cert_number: string; hike_date: string; mountain?: { name: string; altitude: number } }[];
}

export default function UserDashboardPage() {
  const { data, error, loading } = useApi<Dash>("/dashboard");

  if (loading) return <div className="grid gap-4"><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} />)}</div><Skeleton className="h-72" /></div>;
  if (error || !data) return <Empty text={error ?? "Data dashboard belum bisa dimuat."} />;

  const next = data.reward ? data.reward.max_cert : null;
  const target = next == null ? data.total_certs : next + 1;
  const ab = data.active_booking;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kpi label="Total Pendakian" value={data.total_hikes} hint="Gunung yang sudah kamu daki" icon={Mountain} tone="emerald" />
        <Kpi label="Booking Menunggu" value={data.total_pending} hint="Menunggu persetujuan admin" icon={Ticket} tone="amber" />
        <Kpi label="Booking Disetujui" value={data.total_approved} hint="Siap berangkat" icon={CheckCircle2} tone="sky" />
        <Kpi label="Sertifikat" value={data.total_certs} hint={data.reward ? data.reward.label : "Belum punya level"} icon={Award} tone="violet" />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="Booking Aktif" sub="Pendakian terdekat milikmu" className="xl:col-span-2">
          {ab ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {ab.mountain?.thumbnail_url && <img src={ab.mountain.thumbnail_url} alt={ab.mountain.name} className="h-32 w-full rounded-2xl object-cover sm:h-28 sm:w-44" />}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><h4 className="text-xl font-black">{ab.mountain?.name}</h4><StatusBadge status={ab.status} /></div>
                <p className="hb-mute mt-1 flex items-center gap-1.5 text-sm"><CalendarDays className="hb-ico hb-tone-sky h-4 w-4" />{formatDate(ab.hike_date)} &middot; {ab.participants} peserta &middot; {rupiah(ab.total_price)}</p>
                <p className="hb-mute mt-1 text-xs">Kode booking {ab.booking_code}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={`/user/booking/${ab.id}`} className="btn btn-sm rounded-full border-none bg-emerald-700 text-white hover:bg-emerald-600">Lihat detail</Link>
                  {ab.status !== "pending" && <Link href="/user/peta-offline" className="btn btn-sm rounded-full border border-[var(--p-card-b)] bg-transparent">Peta offline</Link>}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-3"><Empty text="Belum ada booking aktif." /><Link href="/user/destinasi" className="btn rounded-full border-none bg-emerald-700 text-white hover:bg-emerald-600">Pilih gunung tujuan</Link></div>
          )}
        </Card>

        <Card title="Level Reward" sub={data.reward ? data.reward.description : "Kumpulkan sertifikat untuk naik level"}>
          <div className="flex items-center gap-3">
            <div className="h-36 w-36 shrink-0"><Donut data={[{ name: "Terkumpul", v: Math.max(data.total_certs, 0.0001), color: "#10b981" }, { name: "Menuju level berikut", v: Math.max(target - data.total_certs, 0.0001), color: "#94a3b8" }]} center={`${data.total_certs}`} /></div>
            <div className="min-w-0"><p className="flex items-center gap-1.5 text-lg font-black"><Trophy className="hb-ico hb-tone-amber h-5 w-5" />{data.reward?.label ?? "Pemula"}</p>
              <p className="hb-mute text-xs">{next == null && data.reward ? "Level tertinggi tercapai" : `${Math.max(target - data.total_certs, 0)} sertifikat lagi ke level berikutnya`}</p></div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="Cuaca Terbaru" sub="Catatan cuaca gunung" className="xl:col-span-1" action={<Link href="/user/cuaca" className="hb-ico hb-tone-sky text-xs font-bold">Lihat semua</Link>}>
          {data.latest_weather.length === 0 ? <Empty text="Belum ada data cuaca." /> : (
            <ul className="space-y-2.5">
              {data.latest_weather.map((w) => (
                <li key={w.id} className="hb-glass-soft flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3">
                  <div className="min-w-0"><p className="flex items-center gap-1.5 truncate text-sm font-extrabold"><CloudSun className="hb-ico hb-tone-sky h-4 w-4 shrink-0" />{w.mountain?.name}</p>
                    <p className="hb-mute mt-0.5 flex items-center gap-3 text-[11px]"><span>{w.weather_condition}</span><span className="flex items-center gap-1"><Droplets className="h-3 w-3" />{w.humidity}%</span><span className="flex items-center gap-1"><Wind className="h-3 w-3" />{w.wind_speed}</span></p></div>
                  <div className="text-right"><p className="text-xl font-black">{Number(w.temperature).toFixed(0)}&deg;</p><span className={`text-[10px] font-bold ${w.is_safe ? "text-emerald-600" : "text-rose-600"}`}>{w.is_safe ? "Aman" : "Waspada"}</span></div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Booking Terbaru" sub="Lima pemesanan terakhir" className="xl:col-span-2" action={<Link href="/user/booking" className="hb-ico hb-tone-amber text-xs font-bold">Semua booking</Link>}>
          {data.recent_bookings.length === 0 ? <Empty text="Belum ada booking." /> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead><tr className="hb-mute text-left text-[11px] uppercase tracking-wide"><th className="pb-2 font-bold">Gunung</th><th className="pb-2 font-bold">Tanggal</th><th className="pb-2 font-bold">Peserta</th><th className="pb-2 font-bold">Status</th></tr></thead>
                <tbody className="divide-y divide-[var(--p-card-b)]">
                  {data.recent_bookings.map((b) => (
                    <tr key={b.id}><td className="py-2.5 font-bold"><Link href={`/user/booking/${b.id}`} className="hover:underline">{b.mountain?.name}</Link></td><td className="py-2.5">{formatDate(b.hike_date)}</td><td className="py-2.5">{b.participants}</td><td className="py-2.5"><StatusBadge status={b.status} /></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Card title="Peta Gunung Jawa Barat" sub="Pilih titik untuk melihat detail. Ganti jenis peta di pojok kiri bawah.">
        <PanelMap role="user" />
      </Card>

      {data.latest_certs.length > 0 && (
        <Card title="Sertifikat Terbaru" action={<Link href="/user/sertifikat" className="hb-ico hb-tone-violet text-xs font-bold">Semua sertifikat</Link>}>
          <div className="grid gap-3 sm:grid-cols-3">
            {data.latest_certs.map((c) => (
              <div key={c.id} className="hb-glass-soft hb-tone-violet rounded-2xl p-4"><Award className="hb-ico h-5 w-5" /><p className="mt-2 font-extrabold">{c.mountain?.name}</p><p className="hb-mute text-xs">{c.cert_number} &middot; {formatDate(c.hike_date)}</p></div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}