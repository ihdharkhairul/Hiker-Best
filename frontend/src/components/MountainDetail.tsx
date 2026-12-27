"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Clock, CloudSun, Droplets, Eye, MapPin, Mountain as MountainIcon, Pencil, Route, ShieldAlert, Star, Ticket, Users, Wind } from "lucide-react";
import BookCta from "@/components/BookCta";
import MountainCard from "@/components/MountainCard";
import ReviewSection from "@/components/reviews/ReviewSection";
import { Empty, Skeleton } from "@/components/panel/ui";
import { rupiah } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { LiveWeather, Mountain } from "@/lib/types";

type Role = "public" | "user" | "admin";
type Detail = { data: Mountain; related?: Mountain[] };

const BASE: Record<Role, { list: string; label: string; weather: string }> = {
  public: { list: "/destinasi", label: "Semua destinasi", weather: "/cuaca" },
  user: { list: "/user/destinasi", label: "Semua destinasi", weather: "/user/cuaca" },
  admin: { list: "/admin/gunung", label: "Kelola gunung", weather: "/admin/cuaca" },
};
const STATUS: Record<string, [string, string]> = {
  open: ["Pendakian dibuka", "bg-emerald-50 text-emerald-700 ring-emerald-200"],
  closed: ["Pendakian ditutup sementara", "bg-rose-50 text-rose-700 ring-rose-200"],
  maintenance: ["Jalur sedang diperbaiki", "bg-amber-50 text-amber-800 ring-amber-200"],
};
const SAFETY: Record<string, [string, string]> = {
  aman: ["Aman", "bg-emerald-600 text-white"],
  waspada: ["Waspada", "bg-amber-400 text-amber-950"],
  bahaya: ["Bahaya", "bg-rose-600 text-white"],
};

/**
 * Detail satu gunung dari API (/mountains/{slug}) untuk publik, panel pendaki, dan panel admin.
 * Isi sama di ketiganya; yang berbeda hanya tautan kembali dan tombol aksi.
 */
export default function MountainDetail({ role, slug }: { role: Role; slug: string }) {
  const { data, error, loading, reload } = useApi<Detail>(`/mountains/${encodeURIComponent(slug)}`);
  // API membungkus hasil dalam { data: ... } (sama seperti WeatherBoard); tanpa membukanya, cuaca selalu dianggap kosong.
  const wxRaw = useApi<{ data: LiveWeather }>(`/mountains/${encodeURIComponent(slug)}/weather`);
  const wx = { ...wxRaw, data: wxRaw.data?.data ?? null };
  const [photo, setPhoto] = useState<string | null>(null);
  const b = BASE[role];
  const wrap = role === "public" ? "mx-auto max-w-6xl px-4 py-10 sm:px-6" : "";

  const back = <Link href={b.list} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--hb-mute)] hover:text-[var(--hb-forest)]"><ArrowLeft className="h-4 w-4" aria-hidden /> {b.label}</Link>;

  if (error && !data) {
    return (
      <div className={`${wrap} space-y-4`}>{back}
        <Empty kind="error" title="Detail gunung belum bisa dimuat" text={error}
          action={<div className="flex flex-wrap justify-center gap-2"><button type="button" onClick={reload} className="hb-btn hb-btn-primary">Coba lagi</button><Link href={b.list} className="hb-btn hb-btn-ghost">Kembali</Link></div>} />
      </div>
    );
  }
  if (loading || !data) {
    return <div className={`${wrap} space-y-4`}>{back}<Skeleton className="h-80 rounded-3xl" /><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div></div>;
  }

  const m = data.data;
  const photos = [m.thumbnail_url, ...(m.images ?? []).map((i) => i.url)].filter((x): x is string => !!x);
  const main = photo && photos.includes(photo) ? photo : photos[0];
  const [stLabel, stTone] = STATUS[m.status] ?? STATUS.open;
  const facts = [
    { icon: MountainIcon, l: "Ketinggian", v: `${m.altitude.toLocaleString("id-ID")} mdpl` },
    { icon: Ticket, l: "Tiket per orang", v: m.ticket_price > 0 ? rupiah(m.ticket_price) : "Gratis" },
    { icon: Users, l: "Kuota per hari", v: `${m.quota.toLocaleString("id-ID")} orang` },
    { icon: Clock, l: "Estimasi waktu", v: m.est_duration || "-" },
  ];
  const cur = wx.data?.current;

  const action = role === "public" ? <BookCta slug={m.slug} />
    : role === "admin" ? <Link href="/admin/gunung" className="btn h-12 rounded-2xl border-none bg-emerald-700 px-5 text-white hover:bg-emerald-600"><Pencil className="h-4 w-4" aria-hidden /> Ubah di Kelola Gunung</Link>
    : m.status === "open" ? <Link href={`/user/booking/buat?gunung=${encodeURIComponent(m.slug)}`} className="btn h-12 rounded-2xl border-none bg-emerald-700 px-5 text-white hover:bg-emerald-600"><Ticket className="h-4 w-4" aria-hidden /> Booking Pendakian</Link>
    : <span className="hb-mute text-sm font-semibold">Booking belum bisa dilakukan selama pendakian ditutup.</span>;

  return (
    <div className={`${wrap} space-y-8`}>
      <div className="space-y-3">
        {back}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ring-1 ${stTone}`}>{stLabel}</span>
            <h1 className="mt-2 text-3xl font-black sm:text-5xl">{m.name}</h1>
            <p className="hb-mute mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-emerald-600" aria-hidden />{m.location}, {m.city}</span>
              <span className="inline-flex items-center gap-1.5"><Star className="h-4 w-4 text-amber-500" aria-hidden />{m.rating_count ? `${m.rating_avg.toFixed(1)} dari ${m.rating_count} ulasan` : "Belum ada ulasan"}</span>
              <span className="inline-flex items-center gap-1.5"><Eye className="h-4 w-4" aria-hidden /><span className="tabular-nums">{m.views.toLocaleString("id-ID")}</span> kali dilihat</span>
            </p>
          </div>
          <div className="shrink-0">{action}</div>
        </div>
      </div>

      {/* Foto */}
      <div className="space-y-3">
        <div className="relative h-64 overflow-hidden rounded-3xl bg-slate-100 sm:h-[26rem]">
          {main ? <img src={main} alt={`Foto ${m.name}`} className="h-full w-full object-cover" />
            : <span className="flex h-full items-center justify-center text-slate-400"><MountainIcon className="h-12 w-12" aria-hidden /></span>}
          <span className={`absolute left-4 top-4 rounded-lg px-2.5 py-1 text-xs font-bold ring-1 backdrop-blur ${m.difficulty === "Mudah" ? "bg-emerald-50/90 text-emerald-700 ring-emerald-200" : m.difficulty === "Sedang" ? "bg-amber-50/90 text-amber-700 ring-amber-200" : m.difficulty === "Sangat Sulit" ? "bg-violet-50/90 text-violet-700 ring-violet-200" : "bg-rose-50/90 text-rose-700 ring-rose-200"}`}>Tingkat: {m.difficulty}</span>
        </div>
        {photos.length > 1 && (
          <div className="scrollbar-none flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Galeri foto">
            {photos.map((p, i) => (
              <button key={p} type="button" onClick={() => setPhoto(p)} aria-pressed={main === p} aria-label={`Tampilkan foto ${i + 1}`}
                className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl ring-2 transition sm:h-20 sm:w-28 ${main === p ? "ring-emerald-500" : "ring-transparent opacity-75 hover:opacity-100"}`}>
                <img src={p} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fakta utama */}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {facts.map(({ icon: I, l, v }) => (
          <div key={l} className="hb-card flex items-center gap-3 p-4">
            <span className="hb-icon-tile"><I className="h-5 w-5" aria-hidden /></span>
            <div className="min-w-0"><dt className="hb-mute text-xs font-semibold">{l}</dt><dd className="truncate text-base font-extrabold tabular-nums">{v}</dd></div>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="hb-card space-y-5 p-5 sm:p-6 lg:col-span-2">
          <div>
            <h2 className="text-lg font-extrabold">Tentang gunung ini</h2>
            <p className="hb-mute mt-2 whitespace-pre-line text-sm leading-relaxed sm:text-base">{m.description || "Deskripsi belum ditambahkan."}</p>
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold"><Route className="h-5 w-5 text-emerald-600" aria-hidden /> Jalur pendakian</h2>
            {m.trails.length ? (
              <ul className="mt-2 flex flex-wrap gap-2">{m.trails.map((t) => <li key={t} className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">{t}</li>)}</ul>
            ) : <p className="hb-mute mt-2 text-sm">Jalur belum ditambahkan.</p>}
          </div>
        </section>

        <section className="hb-card p-5 sm:p-6" aria-labelledby="wx-title">
          <h2 id="wx-title" className="flex items-center gap-2 text-lg font-extrabold"><CloudSun className="h-5 w-5 text-sky-600" aria-hidden /> Cuaca saat ini</h2>
          {wx.error && !wx.data ? <p className="hb-mute mt-3 text-sm">Data cuaca belum bisa dimuat.</p>
            : !wx.data ? <Skeleton className="mt-3 h-32" />
            : !cur ? <p className="hb-mute mt-3 text-sm">{wx.data.note || "Data cuaca belum tersedia untuk gunung ini."}</p>
            : (
              <div className="mt-3 space-y-3">
                <div className="flex items-end justify-between gap-3">
                  <p className="text-4xl font-black tabular-nums">{cur.temperature ?? "-"}<span className="text-xl">°C</span></p>
                  <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${(SAFETY[cur.safety.level] ?? SAFETY.aman)[1]}`}>{(SAFETY[cur.safety.level] ?? SAFETY.aman)[0]}</span>
                </div>
                <p className="font-semibold">{cur.condition}</p>
                <p className="hb-mute flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  <span className="inline-flex items-center gap-1.5"><Droplets className="h-4 w-4" aria-hidden />Lembap {cur.humidity}%</span>
                  {cur.wind_speed != null && <span className="inline-flex items-center gap-1.5"><Wind className="h-4 w-4" aria-hidden />Angin {cur.wind_speed} km/jam</span>}
                </p>
                {cur.safety.reasons.length > 0 && (
                  <ul className="space-y-1 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
                    {cur.safety.reasons.map((r) => <li key={r} className="flex gap-2"><ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{r}</li>)}
                  </ul>
                )}
                <p className="hb-mute text-xs">{wx.data.source === "bmkg" ? "Sumber: BMKG" : "Sumber: catatan petugas"}{wx.data.stale ? " · data belum diperbarui" : ""}</p>
              </div>
            )}
          <Link href={b.weather} className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[var(--hb-forest)] hover:underline">Lihat prakiraan lengkap <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </section>
      </div>

      {data.related && data.related.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-black">Gunung dengan tingkat kesulitan serupa</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.related.map((r) => <MountainCard key={r.id} mountain={r} base={b.list} />)}</div>
        </section>
      )}

      <ReviewSection slug={m.slug} mountainName={m.name} />
    </div>
  );
}
