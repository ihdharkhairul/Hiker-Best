"use client";

import Link from "next/link";
import { ArrowRight, Award, BookOpen, Camera, CheckCircle2, CloudSun, Mountain, Ticket, Users } from "lucide-react";
import { AreaTrend, Donut, HBars } from "@/components/charts/HbCharts";
import PanelMap from "@/components/map/PanelMap";
import { Card, Empty, Kpi, Skeleton, StatusBadge } from "@/components/panel/ui";
import { formatDate } from "@/lib/api";
import { useApi } from "@/lib/useApi";

interface Dash {
  total_users: number; total_mountains: number; total_bookings: number; total_certs: number; total_tips: number; total_weather: number;
  pending_bookings: number; pending_proofs: number;
  recent_users: { id: number; name: string; email: string; created_at: string }[];
  recent_bookings: { id: number; booking_code: string; status: string; hike_date: string; user?: { name: string }; mountain?: { name: string } }[];
  recent_certs: { id: number; cert_number: string; issued_at: string; user?: { name: string }; mountain?: { name: string } }[];
  top_mountains: { name: string; total_bookings: number }[];
  chart: { labels: string[]; values: number[] };
}

/** Antrean kerja admin: dua angka yang sudah dikirim API dashboard, masing-masing menuju halaman tindakannya. */
function Queue({ bookings, proofs }: { bookings: number; proofs: number }) {
  const items = [
    { n: bookings, l: "Booking menunggu persetujuan", href: "/admin/booking", cta: "Tinjau booking", icon: Ticket },
    { n: proofs, l: "Bukti pendakian menunggu verifikasi", href: "/admin/bukti", cta: "Verifikasi bukti", icon: Camera },
  ];
  const empty = bookings + proofs === 0;
  return (
    <section aria-labelledby="hb-queue" className="hb-card hb-contour p-5 sm:p-6">
      <p className="hb-eyebrow">Perlu tindakan</p>
      <h2 id="hb-queue" className="mt-2 text-xl font-extrabold">{empty ? "Antrean bersih. Tidak ada yang menunggu." : "Antrean hari ini"}</h2>
      {empty ? <p className="hb-mute mt-1 flex items-center gap-1.5 text-sm"><CheckCircle2 className="h-4 w-4 text-[var(--hb-ok)]" aria-hidden />Semua booking dan bukti sudah diproses.</p> : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {items.map(({ n, l, href, cta, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className={`group flex min-h-11 items-center gap-4 rounded-[var(--hb-r-md)] border p-4 transition-colors hover:bg-[var(--hb-surface-2)] ${n > 0 ? "border-[var(--hb-trail)]" : "border-[var(--hb-line)]"}`}>
                <span className="hb-icon-tile"><Icon className="h-5 w-5" aria-hidden /></span>
                <span className="min-w-0 flex-1"><span className="hb-num block text-3xl font-bold">{n}</span><span className="hb-mute block text-xs font-semibold">{l}</span></span>
                <span className="hidden items-center gap-1 text-xs font-bold text-[var(--hb-forest)] sm:inline-flex">{cta}<ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function AdminDashboardPage() {
  const { data, error, loading, reload } = useApi<Dash>("/admin/dashboard");

  if (loading) return <div className="grid gap-4"><div className="grid grid-cols-2 gap-4 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} />)}</div><Skeleton className="h-72" /></div>;
  if (error || !data) return <Card><Empty kind="error" text={error ?? "Data dashboard belum bisa dimuat."} action={<button type="button" onClick={reload} className="hb-btn hb-btn-ghost">Coba lagi</button>} /></Card>;

  const trend = data.chart.labels.map((m, i) => ({ m, v: data.chart.values[i] }));
  const done = Math.max(data.total_bookings - data.pending_bookings, 0);

  return (
    <div className="space-y-4">
      <Queue bookings={data.pending_bookings} proofs={data.pending_proofs} />

      <div data-stagger className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kpi label="Total Pengguna" value={data.total_users.toLocaleString("id-ID")} hint="Akun pendaki terdaftar" icon={Users} tone="sky" />
        <Kpi label="Gunung Aktif" value={data.total_mountains} hint="Terbuka dan ditutup sementara" icon={Mountain} tone="emerald" />
        <Kpi label="Booking Pending" value={data.pending_bookings} hint={`${data.pending_proofs} bukti menunggu`} icon={Ticket} tone="amber" />
        <Kpi label="Sertifikat Terbit" value={data.total_certs.toLocaleString("id-ID")} hint={`${data.total_tips} artikel tips`} icon={Award} tone="violet" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card title="Booking per Bulan" sub={`Tahun ${new Date().getFullYear()}`} className="xl:col-span-2"
>
          <div className="h-64 sm:h-72"><AreaTrend data={trend} xKey="m" yKey="v" id="adm-book" color="var(--hb-forest)" /></div>
        </Card>
        <Card title="Status Booking" sub="Menunggu dibanding sudah diproses">
          <div className="h-52"><Donut data={[{ name: "Menunggu", v: Math.max(data.pending_bookings, 0.0001), color: "var(--hb-trail)" }, { name: "Diproses", v: Math.max(done, 0.0001), color: "var(--hb-forest)" }]} center={`${data.total_bookings}`} /></div>
          <div className="mt-3 flex justify-center gap-5 text-xs font-bold"><span className="flex items-center gap-2"><i aria-hidden className="h-2.5 w-2.5 rounded-full bg-[var(--hb-trail)]" />Menunggu <span className="hb-num">{data.pending_bookings}</span></span><span className="flex items-center gap-2"><i aria-hidden className="h-2.5 w-2.5 rounded-full bg-[var(--hb-forest)]" />Diproses <span className="hb-num">{done}</span></span></div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card title="Gunung Terpopuler" sub="Berdasarkan jumlah booking">
          {data.top_mountains.length === 0 ? <Empty text="Belum ada data booking." /> : <div className="h-60"><HBars data={data.top_mountains.map((t) => ({ name: (t.name ?? "").replace("Gunung ", ""), v: t.total_bookings }))} xKey="name" yKey="v" /></div>}
        </Card>
        <Card title="Booking Terbaru" className="xl:col-span-2" action={<Link href="/admin/booking" className="inline-flex min-h-11 items-center text-xs font-bold text-[var(--hb-forest)] hover:underline">Kelola booking</Link>}>
          {data.recent_bookings.length === 0 ? <Empty text="Belum ada booking." /> : (
            <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-sm">
              <thead><tr className="hb-mute text-left text-xs"><th className="pb-2 font-bold">Kode</th><th className="pb-2 font-bold">Pendaki</th><th className="pb-2 font-bold">Gunung</th><th className="pb-2 font-bold">Status</th></tr></thead>
              <tbody className="divide-y divide-[var(--hb-line)]">{data.recent_bookings.map((b) => <tr key={b.id}><td className="hb-num py-2.5 text-xs">{b.booking_code}</td><td className="py-2.5 font-semibold">{b.user?.name}</td><td className="py-2.5">{b.mountain?.name}</td><td className="py-2.5"><StatusBadge status={b.status} /></td></tr>)}</tbody>
            </table></div>
          )}
        </Card>
      </div>

      <Card title="Peta Gunung" sub="Sebaran gunung beserta tingkat kesulitan (warna titik). Koordinat diatur di menu Gunung.">
        <PanelMap role="admin" />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Pengguna Baru" action={<Link href="/admin/users" className="inline-flex min-h-11 items-center text-xs font-bold text-[var(--hb-forest)] hover:underline">Semua pengguna</Link>}>
          <ul className="space-y-2.5">{data.recent_users.map((u) => (
            <li key={u.id} className="flex items-center gap-3"><span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--hb-surface-2)] text-sm font-extrabold">{u.name.charAt(0).toUpperCase()}</span>
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{u.name}</p><p className="hb-mute truncate text-[11px]">{u.email}</p></div><span className="hb-mute text-[11px]">{formatDate(u.created_at)}</span></li>
          ))}</ul>
        </Card>
        <Card title="Sertifikat Terbaru" action={<Link href="/admin/sertifikat" className="inline-flex min-h-11 items-center text-xs font-bold text-[var(--hb-forest)] hover:underline">Semua sertifikat</Link>}>
          {data.recent_certs.length === 0 ? <Empty text="Belum ada sertifikat." /> : <ul className="space-y-2.5">{data.recent_certs.map((c) => (
            <li key={c.id} className="flex items-center gap-3"><span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--hb-r-md)] bg-[var(--hb-surface-2)] text-[var(--hb-forest)]"><Award className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{c.user?.name} &middot; {c.mountain?.name}</p><p className="hb-mute hb-num text-[11px]">{c.cert_number}</p></div><span className="hb-mute text-[11px]">{formatDate(c.issued_at)}</span></li>
          ))}</ul>}
        </Card>
      </div>
      <p className="hb-mute flex items-center justify-center gap-4 text-[11px]"><span className="flex items-center gap-1"><CloudSun className="h-3.5 w-3.5" />{data.total_weather} catatan cuaca</span><span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />{data.total_tips} tips</span></p>
    </div>
  );
}