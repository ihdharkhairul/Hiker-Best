"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSun, Droplets, RefreshCw, Search, Sun, Thermometer, Wind } from "lucide-react";
import { api } from "@/lib/api";
import type { LiveWeather } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { Card, Empty, Skeleton } from "@/components/panel/ui";
import { inputCls } from "@/components/panel/form";

const LEVEL = { aman: ["Aman", "hb-tone-emerald"], waspada: ["Waspada", "hb-tone-amber"], bahaya: ["Bahaya", "hb-tone-rose"] } as const;
const SRC: Record<string, string> = { bmkg: "BMKG", manual: "Catatan admin", none: "Belum ada data" };

function CondIcon({ text, className = "h-6 w-6" }: { text: string; className?: string }) {
  const t = text.toLowerCase();
  const I = t.includes("petir") || t.includes("badai") ? CloudLightning : t.includes("hujan") ? CloudRain : t.includes("kabut") ? CloudFog : t.includes("cerah berawan") ? CloudSun : t.includes("cerah") ? Sun : Cloud;
  return <I className={className} />;
}
const hour = (t: string | null) => { const m = /(\d{2}):(\d{2})/.exec(t ?? ""); return m ? `${m[1]}.${m[2]}` : null; };

/** Cuaca semua gunung. Data BMKG dari backend; satu komponen dipakai di halaman publik, user, dan admin. */
export default function WeatherBoard({ role }: { role: "public" | "user" | "admin" }) {
  const { data, error, loading, reload } = useApi<{ data: LiveWeather[]; attribution: string }>("/weather/live");
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");
  const [slug, setSlug] = useState<string | null>(null);
  const [detail, setDetail] = useState<{ slug: string; w: LiveWeather } | null>(null);
  const [dErr, setDErr] = useState<string | null>(null);

  const list = useMemo(() => (data?.data ?? []).filter((w) => w.mountain.name.toLowerCase().includes(q.toLowerCase()) && (!level || w.current?.safety.level === level)), [data, q, level]);

  async function open(s: string) {
    setSlug(s); setDErr(null);
    try { const r = await api<{ data: LiveWeather }>(`/mountains/${s}/weather`); setDetail({ slug: s, w: r.data }); }
    catch { setDErr("Prakiraan rinci belum bisa dimuat."); }
  }
  const sel = detail && detail.slug === slug ? detail.w : null;

  return (
    <div className="space-y-4">
      <Card title="Cuaca Gunung" sub={data?.attribution ?? "Sumber data: BMKG"}
        action={<button type="button" onClick={reload} className="btn btn-sm rounded-full border border-[var(--p-card-b)] bg-transparent"><RefreshCw className="h-3.5 w-3.5" /> Segarkan</button>}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1"><Search className="hb-mute pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari gunung..." aria-label="Cari gunung" className={`${inputCls} pl-9`} /></div>
          <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Status keamanan" className={`${inputCls} sm:w-48`}><option value="">Semua status</option><option value="aman">Aman</option><option value="waspada">Waspada</option><option value="bahaya">Bahaya</option></select>
        </div>
        {role === "admin" && <p className="hb-mute mt-3 text-xs">Gunung berlabel &quot;Belum ada data&quot; belum punya kode wilayah BMKG. Isi di <Link href="/admin/gunung" className="font-bold underline">Kelola Gunung</Link> (format 32.05.14.2001).</p>}
      </Card>

      {loading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-40" />)}</div> : error ? <Empty text={error} /> : list.length === 0 ? <Empty text="Tidak ada gunung yang cocok." /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((w) => {
            const c = w.current; const lv = c ? LEVEL[c.safety.level] : null;
            return (
              <button key={w.mountain.slug} type="button" onClick={() => open(w.mountain.slug)} aria-pressed={slug === w.mountain.slug}
                className={`hb-card text-left transition hover:-translate-y-0.5 ${slug === w.mountain.slug ? "ring-2 ring-emerald-500" : ""} p-4`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0"><p className="truncate text-base font-black">{w.mountain.name}</p><p className="hb-mute truncate text-[11px]">{w.area ? [w.area.desa, w.area.kecamatan].filter(Boolean).join(", ") : `${w.mountain.altitude.toLocaleString("id-ID")} mdpl`}</p></div>
                  {lv && <span className={`${lv[1]} hb-chip shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold`}>{lv[0]}</span>}
                </div>
                {c ? (
                  <div className="mt-3 flex items-center gap-3">
                    <span className="hb-chip hb-tone-sky flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"><CondIcon text={c.condition} className="h-7 w-7" /></span>
                    <div><p className="text-3xl font-black tabular-nums">{c.temperature != null ? `${Math.round(c.temperature)}\u00B0` : "-"}<span className="hb-mute ml-2 text-sm font-semibold">{c.condition}</span></p>
                      <p className="hb-mute mt-0.5 flex gap-3 text-[11px]"><span className="flex items-center gap-1"><Droplets className="h-3 w-3" />{c.humidity}%</span><span className="flex items-center gap-1"><Wind className="h-3 w-3" />{c.wind_speed ?? "-"} km/jam</span>{hour(c.time) && <span>{hour(c.time)}</span>}</p></div>
                  </div>
                ) : <p className="hb-mute mt-4 text-sm">{w.note}</p>}
                <p className="hb-mute mt-3 text-[10px] font-bold uppercase tracking-wider">{SRC[w.source]}{w.stale ? " (data lama)" : ""}</p>
              </button>
            );
          })}
        </div>
      )}

      {slug && (
        <Card title={`Prakiraan ${sel?.mountain.name ?? ""}`} sub={sel?.note}>
          {dErr ? <Empty text={dErr} /> : !sel ? <Skeleton className="h-32" /> : sel.forecast && sel.forecast.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {sel.forecast.map((d) => (
                <div key={d.date} className="hb-glass-soft hb-tone-sky rounded-2xl p-3 text-center">
                  <p className="text-xs font-bold">{new Date(d.date).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" })}</p>
                  <CondIcon text={d.condition} className="hb-ico mx-auto my-2 h-7 w-7" />
                  <p className="text-sm font-extrabold"><Thermometer className="mr-0.5 inline h-3 w-3" />{d.min != null ? Math.round(d.min) : "-"}&ndash;{d.max != null ? Math.round(d.max) : "-"}&deg;</p>
                  <p className="hb-mute text-[11px]">{d.condition}</p><p className="hb-mute text-[11px]">Hujan {d.rain_mm} mm</p>
                </div>
              ))}
            </div>
          ) : <Empty text="Prakiraan harian belum tersedia untuk gunung ini." />}
          {sel?.current?.safety.reasons.length ? <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{sel.current.safety.reasons.map((r) => <li key={r}>{r}</li>)}</ul> : null}
        </Card>
      )}
    </div>
  );
}