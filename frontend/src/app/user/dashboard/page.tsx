"use client";

import Link from "next/link";
import { ArrowRight, Award, CalendarDays, Check, CheckCircle2, CloudSun, Droplets, Mountain, Ticket, Trophy, Wind } from "lucide-react";
import { Donut } from "@/components/charts/HbCharts";
import PanelMap from "@/components/map/PanelMap";
import HikeActivity from "@/components/panel/HikeActivity";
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

/** Empat tahap alur yang sudah ada: pilih gunung, booking ditinjau, berangkat dan unggah bukti, sertifikat. */
const STEPS = ["Pilih gunung", "Booking ditinjau", "Mendaki dan unggah bukti", "Sertifikat terbit"];

function NextStep({ ab, certs }: { ab: BookingLite | null; certs: number }) {
  // Tahap ditentukan hanya dari status booking aktif yang dikirim API dashboard.
  const step = !ab ? (certs > 0 ? 3 : 0) : ab.status === "pending" ? 1 : 2;
  const copy = !ab
    ? { t: certs > 0 ? "Siap untuk pendakian berikutnya?" : "Mulai dengan memilih gunung", d: "Lihat kuota, cuaca, dan jalur, lalu buat booking dalam empat langkah.", href: "/user/destinasi", cta: "Pilih gunung" }
    : ab.status === "pending"
      ? { t: `Booking ${ab.mountain?.name ?? ""} sedang ditinjau`, d: "Admin memeriksa data dan pembayaranmu. Status berubah otomatis setelah disetujui.", href: `/user/booking/${ab.id}`, cta: "Lihat status booking" }
      : { t: `Siapkan pendakian ke ${ab.mountain?.name ?? "gunung"}`, d: `Berangkat ${formatDate(ab.hike_date)}. Setelah turun, unggah foto puncak di detail booking agar sertifikat terbit.`, href: `/user/booking/${ab.id}`, cta: "Buka detail booking" };
  return (
    <section aria-labelledby="hb-next" className="hb-card hb-contour p-5 sm:p-6">
      <p className="hb-eyebrow">Langkah berikutnya</p>
      <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <h2 id="hb-next" className="text-xl font-extrabold">{copy.t}</h2>
          <p className="hb-mute mt-1 text-sm">{copy.d}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={copy.href} className="hb-btn hb-btn-primary">{copy.cta} <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          {ab && ab.status !== "pending" && <Link href="/user/checklist" className="hb-btn hb-btn-ghost">Cek perlengkapan</Link>}
        </div>
      </div>
      <ol className="mt-5 grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-4" aria-label="Tahap pendakian">
        {STEPS.map((s, i) => {
          const state = i < step ? "done" : i === step ? "now" : "next";
          return (
            <li key={s} aria-current={state === "now" ? "step" : undefined} className="flex items-center gap-2 text-xs font-bold">
              <span className={`hb-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] ${state === "done" ? "border-[var(--hb-forest)] bg-[var(--hb-forest)] text-[var(--hb-surface)]" : state === "now" ? "border-[var(--hb-trail)] bg-[var(--hb-trail)] text-[var(--hb-on-trail)]" : "hb-mute border-[var(--hb-line)]"}`}>{state === "done" ? <Check className="h-3.5 w-3.5" aria-hidden /> : i + 1}</span>
              <span className={state === "next" ? "hb-mute" : ""}>{s}<span className="sr-only">{state === "done" ? " (selesai)" : state === "now" ? " (sekarang)" : ""}</span></span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default function UserDashboardPage() {
  const { data, error, loading, reload } = useApi<Dash>("/dashboard");

  if (loading) return <div className="grid gap-4"><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} />)}</div><Skeleton className="h-72" /></div>;
  if (error || !data) return <Card><Empty kind="error" text={error ?? "Data dashboard belum bisa dimuat."} action={<button type="button" onClick={reload} className="hb-btn hb-btn-ghost">Coba lagi</button>} /></Card>;

  const next = data.reward ? data.reward.max_cert : null;
  const target = next == null ? data.total_certs : next + 1;
  const ab = data.active_booking;

  return (
    <div className="space-y-4">
      <NextStep ab={ab} certs={data.total_certs} />

      <div data-stagger className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kpi label="Total Pendakian" value={data.total_hikes} hint="Gunung yang sudah kamu daki" icon={Mountain} tone="emerald" />
        <Kpi label="Booking Menunggu" value={data.total_pending} hint="Menunggu persetujuan admin" icon={Ticket} tone="amber" />
        <Kpi label="Booking Disetujui" value={data.total_approved} hint="Siap berangkat" icon={CheckCircle2} tone="sky" />
        <Kpi label="Sertifikat" value={data.total_certs} hint={data.reward ? data.reward.label : "Belum punya level"} icon={Award} tone="violet" />
      </div>

      <HikeActivity />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card title="Booking Aktif" sub="Pendakian terdekat milikmu" className="xl:col-span-2">
          {ab ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {ab.mountain?.thumbnail_url && <img src={ab.mountain.thumbnail_url} alt={ab.mountain.name} className="h-32 w-full rounded-[var(--hb-r-md)] object-cover sm:h-28 sm:w-44" />}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><h4 className="text-xl font-extrabold">{ab.mountain?.name}</h4><StatusBadge status={ab.status} /></div>
                <p className="hb-mute mt-1 flex items-center gap-1.5 text-sm"><CalendarDays className="hb-ico hb-tone-sky h-4 w-4" aria-hidden />{formatDate(ab.hike_date)} &middot; {ab.participants} peserta &middot; {rupiah(ab.total_price)}</p>
                <p className="hb-mute mt-1 text-xs">Kode booking <span className="hb-num">{ab.booking_code}</span></p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={`/user/booking/${ab.id}`} className="hb-btn hb-btn-ghost">Lihat detail</Link>
                  {ab.status !== "pending" && <Link href="/user/peta-offline" className="hb-btn hb-btn-ghost">Peta offline</Link>}
                </div>
              </div>
            </div>
          ) : (
            <Empty text="Belum ada booking aktif." action={<Link href="/user/destinasi" className="hb-btn hb-btn-ghost">Pilih gunung tujuan</Link>} />
          )}
        </Card>

        <Card title="Level Reward" sub={data.reward ? data.reward.description : "Kumpulkan sertifikat untuk naik level"}>
          <div className="flex items-center gap-3">
            <div className="h-36 w-36 shrink-0"><Donut data={[{ name: "Terkumpul", v: Math.max(data.total_certs, 0.0001), color: "var(--hb-forest)" }, { name: "Menuju level berikut", v: Math.max(target - data.total_certs, 0.0001), color: "var(--hb-surface-2)" }]} center={`${data.total_certs}`} /></div>
            <div className="min-w-0"><p className="flex items-center gap-1.5 text-lg font-extrabold"><Trophy className="hb-ico hb-tone-amber h-5 w-5" aria-hidden />{data.reward?.label ?? "Pemula"}</p>
              <p className="hb-mute text-xs">{next == null && data.reward ? "Level tertinggi tercapai" : `${Math.max(target - data.total_certs, 0)} sertifikat lagi ke level berikutnya`}</p></div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card title="Cuaca Terbaru" sub="Catatan cuaca gunung" className="xl:col-span-1" action={<Link href="/user/cuaca" className="inline-flex min-h-11 items-center text-xs font-bold text-[var(--hb-forest)] hover:underline">Lihat semua</Link>}>
          {data.latest_weather.length === 0 ? <Empty text="Belum ada data cuaca." /> : (
            <ul className="space-y-2.5">
              {data.latest_weather.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-3 rounded-[var(--hb-r-md)] bg-[var(--hb-surface-2)] px-3.5 py-3">
                  <div className="min-w-0"><p className="flex items-center gap-1.5 truncate text-sm font-extrabold"><CloudSun className="hb-ico hb-tone-sky h-4 w-4 shrink-0" aria-hidden />{w.mountain?.name}</p>
                    <p className="hb-mute mt-0.5 flex items-center gap-3 text-[11px]"><span>{w.weather_condition}</span><span className="flex items-center gap-1"><Droplets className="h-3 w-3" />{w.humidity}%</span><span className="flex items-center gap-1"><Wind className="h-3 w-3" />{w.wind_speed}</span></p></div>
                  <div className="text-right"><p className="hb-num text-xl font-bold">{Number(w.temperature).toFixed(0)}&deg;</p><span className={`text-[11px] font-bold ${w.is_safe ? "text-[var(--hb-ok)]" : "text-[var(--hb-danger)]"}`}>{w.is_safe ? "Aman" : "Waspada"}</span></div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Booking Terbaru" sub="Lima pemesanan terakhir" className="xl:col-span-2" action={<Link href="/user/booking" className="inline-flex min-h-11 items-center text-xs font-bold text-[var(--hb-forest)] hover:underline">Semua booking</Link>}>
          {data.recent_bookings.length === 0 ? <Empty text="Belum ada booking." /> : (
            <>
            {/* Mobile: daftar bertumpuk, tanpa geser ke samping */}
            <ul className="divide-y divide-[var(--hb-line)] sm:hidden">
              {data.recent_bookings.map((b) => (
                <li key={b.id}>
                  <Link href={`/user/booking/${b.id}`} className="flex min-h-11 items-center justify-between gap-3 py-3">
                    <span className="min-w-0"><span className="block truncate text-sm font-bold">{b.mountain?.name}</span><span className="hb-mute block text-xs">{formatDate(b.hike_date)} &middot; {b.participants} peserta</span></span>
                    <StatusBadge status={b.status} />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[520px] text-sm">
                <thead><tr className="hb-mute text-left text-xs"><th className="pb-2 font-bold">Gunung</th><th className="pb-2 font-bold">Tanggal</th><th className="pb-2 font-bold">Peserta</th><th className="pb-2 font-bold">Status</th></tr></thead>
                <tbody className="divide-y divide-[var(--hb-line)]">
                  {data.recent_bookings.map((b) => (
                    <tr key={b.id}><td className="py-2.5 font-bold"><Link href={`/user/booking/${b.id}`} className="hover:underline">{b.mountain?.name}</Link></td><td className="py-2.5">{formatDate(b.hike_date)}</td><td className="py-2.5">{b.participants}</td><td className="py-2.5"><StatusBadge status={b.status} /></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </Card>
      </div>

      <Card title="Peta Gunung Jawa Barat" sub="Pilih titik untuk melihat detail. Ganti jenis peta di pojok kiri bawah.">
        <PanelMap role="user" />
      </Card>

      {data.latest_certs.length > 0 && (
        <Card title="Sertifikat Terbaru" action={<Link href="/user/sertifikat" className="inline-flex min-h-11 items-center text-xs font-bold text-[var(--hb-forest)] hover:underline">Semua sertifikat</Link>}>
          <div className="grid gap-3 sm:grid-cols-3">
            {data.latest_certs.map((c) => (
              <div key={c.id} className="rounded-[var(--hb-r-md)] border border-[var(--hb-line)] p-4"><Award className="h-5 w-5 text-[var(--hb-forest)]" aria-hidden /><p className="mt-2 font-extrabold">{c.mountain?.name}</p><p className="hb-mute text-xs"><span className="hb-num">{c.cert_number}</span> &middot; {formatDate(c.hike_date)}</p></div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}