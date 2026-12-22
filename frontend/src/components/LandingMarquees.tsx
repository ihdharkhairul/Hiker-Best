"use client";

import SplitWords from "@/components/motion/SplitWords";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, BadgeCheck, CloudOff, Droplets, Star, Wind } from "lucide-react";
import Marquee from "./Marquee";
import { api, formatDate } from "@/lib/api";
import { MOCK_MOUNTAINS } from "@/lib/mockData";
import { pickPhoto, usePhotoCheck } from "@/lib/mountainPhoto";

const photo = (slug: string) => MOCK_MOUNTAINS.find((m) => m.slug === slug)?.thumbnail_url ?? null;

/* ------------------------------ Ulasan (kanan ke kiri) ------------------------------ */

interface LatestReview {
  id: number;
  rating: number;
  category: string | null;
  title: string | null;
  body: string;
  photos: string[];
  author: string;
  verified: boolean;
  created_at: string;
  mountain: { name: string; slug: string } | null;
}

const maskWord = (w: string) => {
  const n = w.length;
  if (n <= 1) return w;
  if (n === 2) return `${w[0]}*`;
  if (n <= 4) return `${w[0]}${"*".repeat(n - 2)}${w[n - 1]}`;
  return `${w.slice(0, 2)}${"*".repeat(n - 4)}${w.slice(-2)}`;
};
const mask = (name: string) => name.split(" ").map(maskWord).join(" ");

/** Contoh tampilan, hanya dipakai selama belum ada ulasan asli di database. */
const SAMPLES: LatestReview[] = [
  { id: -1, rating: 5, category: "Pelayanan", title: null, photos: [], verified: false, created_at: "", author: mask("Rani Anggraini"), mountain: { name: "Gunung Ciremai", slug: "ciremai" }, body: "Booking-nya gampang, tiketnya langsung terbit. Info cuaca sangat membantu saat memutuskan berangkat." },
  { id: -2, rating: 5, category: "Aplikasi", title: null, photos: [], verified: false, created_at: "", author: mask("Dimas Pratama"), mountain: { name: "Gunung Papandayan", slug: "papandayan" }, body: "Sertifikat QR-nya keren dan bisa langsung dicek. Tampilan di HP juga nyaman dipakai." },
  { id: -3, rating: 4, category: "Fasilitas", title: null, photos: [], verified: false, created_at: "", author: mask("Salsa Nur"), mountain: { name: "Gunung Cikuray", slug: "cikuray" }, body: "Checklist peralatannya membantu banget buat saya yang baru pertama kali camping di gunung." },
];

function ReviewCard({ r }: { r: LatestReview }) {
  return (
    <article className="flex h-full w-[290px] flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:w-[340px]">
      <div className="flex items-center justify-between gap-2">
        <span className="flex gap-0.5" role="img" aria-label={`Rating ${r.rating} dari 5`}>
          {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`h-4 w-4 ${i <= r.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />)}
        </span>
        {r.created_at && <span className="text-[11px] font-medium text-slate-400">{formatDate(r.created_at)}</span>}
      </div>
      {r.title && <p className="mt-2 text-sm font-extrabold text-slate-900">{r.title}</p>}
      <p className="mt-2 line-clamp-4 flex-1 text-sm leading-relaxed text-slate-600">&ldquo;{r.body}&rdquo;</p>
      {r.photos[0] && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={r.photos[0]} alt="Foto dari ulasan" loading="lazy" draggable={false} className="mt-3 h-24 w-full rounded-2xl object-cover" />
      )}
      <div className="mt-4 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 text-sm font-black text-white">{r.author.charAt(0).toUpperCase()}</span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900">{r.author}</p>
          <p className="flex items-center gap-1 truncate text-[11px] text-slate-500">
            {r.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
            {r.mountain ? <Link href={`/destinasi/${r.mountain.slug}`} className="truncate hover:underline">{r.mountain.name}</Link> : "HikerBest"}
          </p>
        </div>
      </div>
    </article>
  );
}

export function ReviewMarquee() {
  const [items, setItems] = useState<LatestReview[] | null>(null);

  useEffect(() => {
    let alive = true;
    api<{ data: LatestReview[] }>("/reviews/latest?limit=14")
      .then((r) => { if (!alive) return; if (r.data.length > 0) { setItems(r.data); } else { setItems(SAMPLES); } })
      .catch(() => { if (alive) { setItems(SAMPLES); } });
    return () => { alive = false; };
  }, []);

  return (
    <section data-reveal className="mt-20" aria-labelledby="cerita-title">
      <div className="mx-auto mb-6 max-w-7xl px-4 text-center sm:px-6">
        <h2 id="cerita-title" className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"><SplitWords text="Cerita dari Para Pendaki" /></h2>
      </div>
      {!items ? (
        <div className="mx-auto flex max-w-7xl gap-4 overflow-hidden px-4 sm:px-6" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="h-48 w-[290px] shrink-0 animate-pulse rounded-3xl bg-slate-900/5 sm:w-[340px]" />)}
        </div>
      ) : (
        <Marquee label="Ulasan pendaki" direction="left" items={items.map((r) => <ReviewCard key={r.id} r={r} />)} />
      )}
    </section>
  );
}

/* ------------------------------ Gunung populer (kiri ke kanan) ------------------------------ */

interface MtCard { id: number; name: string; slug: string; city: string; altitude: number; difficulty: string; rating_avg: number; rating_count: number; img: string | null }
interface ApiMt { id: number; name: string; slug: string; city: string; altitude: number; difficulty: string; views?: number; is_featured?: boolean; rating_avg?: number; rating_count?: number; thumbnail_url: string | null }

const mockCards = (): MtCard[] =>
  MOCK_MOUNTAINS.filter((m) => m.is_featured).map((m) => ({ id: m.id, name: m.name, slug: m.slug, city: m.city, altitude: m.altitude, difficulty: m.difficulty, rating_avg: 0, rating_count: 0, img: m.thumbnail_url }));

function MountainCardMini({ m }: { m: MtCard }) {
  return (
    <Link href={`/destinasi/${m.slug}`} className="hb-mt-card group relative block h-[320px] w-[240px] overflow-hidden rounded-[28px] bg-emerald-950 shadow-sm ring-1 ring-black/5 transition-[transform,box-shadow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1.5 hover:shadow-[0_24px_44px_-18px_rgba(6,60,40,.55)] focus-visible:-translate-y-1.5 sm:w-[270px]">
      {m.img && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={m.img} alt={m.name} loading="lazy" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.1]" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent transition-opacity duration-700 group-hover:opacity-90" />
      <span aria-hidden className="hb-mt-shine absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-white/0 via-white/35 to-white/0" />
      <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-black/40 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md transition-colors duration-500 group-hover:bg-lime-300 group-hover:text-lime-950">{m.difficulty}</span>
      <span aria-hidden className="absolute right-3 top-3 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full border border-white/40 bg-white/20 text-white opacity-0 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0 group-hover:opacity-100"><ArrowUpRight className="h-4 w-4" /></span>
      <div className="absolute inset-x-0 bottom-0 p-4 text-white transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1">
        <h3 className="text-lg font-extrabold leading-tight">{m.name}</h3>
        <p className="mt-0.5 text-xs font-medium text-white/80">{m.altitude.toLocaleString("id-ID")} mdpl &middot; {m.city}</p>
        <p className="mt-2 flex items-center gap-1 text-xs font-bold text-amber-300">
          <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
          {m.rating_count > 0 ? `${m.rating_avg.toFixed(1)} (${m.rating_count} ulasan)` : "Belum ada ulasan"}
        </p>
      </div>
    </Link>
  );
}

export function MountainMarquee() {
  const [items, setItems] = useState<MtCard[]>(() => mockCards());
  const [thumbs, setThumbs] = useState<Record<string, string | null>>({});
  const ok = usePhotoCheck(Object.values(thumbs));

  useEffect(() => {
    let alive = true;
    api<{ data: ApiMt[] }>("/mountains?per_page=50")
      .then((r) => {
        if (!alive || !r.data?.length) return;
        const top = [...r.data]
          .sort((a, b) => Number(b.is_featured ?? false) - Number(a.is_featured ?? false) || (b.views ?? 0) - (a.views ?? 0))
          .slice(0, 8)
          .map((m): MtCard => ({ id: m.id, name: m.name, slug: m.slug, city: m.city, altitude: m.altitude, difficulty: m.difficulty, rating_avg: Number(m.rating_avg ?? 0), rating_count: Number(m.rating_count ?? 0), img: photo(m.slug) ?? m.thumbnail_url }));
        setThumbs(Object.fromEntries(top.map((m) => [m.slug, r.data.find((x) => x.slug === m.slug)?.thumbnail_url ?? null])));
        setItems(top);
      })
      .catch(() => { /* API belum jalan: tetap data bawaan */ });
    return () => { alive = false; };
  }, []);

  return (
    <section data-reveal className="mt-20" aria-labelledby="populer-title">
      <div className="mx-auto mb-6 flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6">
        <div>
          <h2 id="populer-title" className="text-2xl font-black text-slate-900 sm:text-4xl"><SplitWords text="Gunung" /> <SplitWords text="Populer" className="text-emerald-600" delay={0.1} /> <SplitWords text="Jawa Barat" delay={0.2} /></h2>
        </div>
        <Link href="/destinasi" className="btn btn-outline btn-sm rounded-xl border-slate-300 text-slate-700 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white">Lihat Semua Gunung <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
      <Marquee label="Gunung populer" direction="right" items={items.map((m) => <MountainCardMini key={m.id} m={{ ...m, img: pickPhoto(thumbs[m.slug], photo(m.slug), ok) ?? m.img }} />)} />
    </section>
  );
}

/* ------------------------------ Cuaca BMKG (kanan ke kiri) ------------------------------ */

type Level = "aman" | "waspada" | "bahaya";
interface Live {
  mountain: { id: number; name: string; slug: string };
  source: "bmkg" | "manual" | "none";
  area: { desa?: string | null; kecamatan?: string | null } | null;
  current: null | { time: string | null; temperature: number | null; humidity: number; wind_speed: number; condition: string; safety: { level: Level } };
}
type Ready = Live & { current: NonNullable<Live["current"]> };

const LABEL: Record<Level, string> = { aman: "Aman", waspada: "Waspada", bahaya: "Bahaya" };
const TONE: Record<Level, string> = { aman: "bg-emerald-400/30 text-emerald-100", waspada: "bg-amber-400/35 text-amber-100", bahaya: "bg-rose-500/45 text-rose-100" };
const hour = (t: string | null) => { const m = /(\d{2}):(\d{2})/.exec(t ?? ""); return m ? `${m[1]}.${m[2]} WIB` : null; };

function WeatherCard({ w }: { w: Ready }) {
  const img = photo(w.mountain.slug);
  const place = [w.area?.desa, w.area?.kecamatan].filter(Boolean).join(", ");
  return (
    <Link href="/cuaca" className="group relative block h-[190px] w-[270px] overflow-hidden rounded-3xl bg-emerald-950 text-white shadow-sm sm:w-[300px]">
      {img && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img} alt="" loading="lazy" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/35" />
      <div className="relative flex h-full flex-col justify-between p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">{w.mountain.name}</p>
            <p className="truncate text-[11px] font-medium text-white/70">{place || "Kawasan sekitar gunung"}</p>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${TONE[w.current.safety.level]}`}>{LABEL[w.current.safety.level]}</span>
        </div>
        <div>
          <p className="text-5xl font-black leading-none tracking-tighter">{Math.round(Number(w.current.temperature))}&deg;<span className="text-2xl font-bold">C</span></p>
          <p className="mt-1 text-sm font-bold">{w.current.condition}</p>
          <p className="mt-1 flex items-center gap-3 text-[11px] font-semibold text-white/80">
            <span className="inline-flex items-center gap-1"><Droplets className="h-3.5 w-3.5" /> {w.current.humidity}%</span>
            <span className="inline-flex items-center gap-1"><Wind className="h-3.5 w-3.5" /> {Math.round(w.current.wind_speed)} km/jam</span>
            {hour(w.current.time) && <span>{hour(w.current.time)}</span>}
          </p>
        </div>
      </div>
    </Link>
  );
}

export function WeatherMarquee() {
  const [items, setItems] = useState<Ready[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api<{ data: Live[] }>("/weather/live");
      setItems(r.data.filter((i): i is Ready => i.source === "bmkg" && i.current !== null && i.current.temperature !== null));
      setFailed(false);
    } catch { setFailed(true); }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(load);
    const id = window.setInterval(load, 10 * 60 * 1000);
    return () => window.clearInterval(id);
  }, [load]);

  return (
    <section data-reveal id="cuaca" className="mt-20" aria-labelledby="cuaca-title">
      <div className="mx-auto mb-6 flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6">
        <div>
          <h2 id="cuaca-title" className="text-2xl font-black text-slate-900 sm:text-3xl"><SplitWords text="Kondisi" /> <SplitWords text="Cuaca" className="text-sky-600" delay={0.1} /> <SplitWords text="Terkini" delay={0.2} /></h2>
        </div>
        <Link href="/cuaca" className="btn btn-outline btn-sm rounded-xl border-sky-300 text-sky-700 hover:bg-sky-600 hover:text-white">Lihat Semua Cuaca <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
      {failed && !items && (
        <p className="mx-auto flex max-w-7xl items-center gap-2 px-4 text-sm font-medium text-slate-500 sm:px-6"><CloudOff className="h-4 w-4" /> Cuaca BMKG belum bisa dimuat. Pastikan server API berjalan.</p>
      )}
      {!failed && !items && (
        <div className="mx-auto flex max-w-7xl gap-4 overflow-hidden px-4 sm:px-6" aria-busy="true">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-[190px] w-[270px] shrink-0 animate-pulse rounded-3xl bg-slate-900/5 sm:w-[300px]" />)}
        </div>
      )}
      {items && items.length === 0 && <p className="mx-auto max-w-7xl px-4 text-sm font-medium text-slate-500 sm:px-6">Data BMKG belum tersedia untuk gunung mana pun.</p>}
      {items && items.length > 0 && <Marquee label="Cuaca gunung" direction="left" secondsPerItem={6} items={items.map((w) => <WeatherCard key={w.mountain.slug} w={w} />)} />}
    </section>
  );
}