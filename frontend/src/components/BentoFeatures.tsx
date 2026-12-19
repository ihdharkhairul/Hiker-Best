"use client";

import SplitWords from "@/components/motion/SplitWords";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, ChevronRight, ClipboardCheck, CloudOff, Droplets, Flag, Mountain as MountainIcon, QrCode, ShieldCheck, UserRound, Wind } from "lucide-react";

/** Empat langkah booking digambar sebagai jalur pendakian: titik singgah + panah, berakhir di bendera puncak. */
const BOOK_STEPS = [
  { t: "Pilih Gunung", icon: MountainIcon },
  { t: "Cek Kesiapan", icon: ClipboardCheck },
  { t: "Isi Data", icon: UserRound },
  { t: "Konfirmasi", icon: Flag },
];
import RewardIcon from "@/components/RewardIcon";
import { api } from "@/lib/api";
import { MOCK_MOUNTAINS } from "@/lib/mockData";
import { MOCK_REWARDS } from "@/lib/userMockData";

const rise = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.45, ease: "easeOut" as const } };

type Level = "aman" | "waspada" | "bahaya";
interface Live {
  mountain: { id: number; name: string; slug: string };
  source: "bmkg" | "manual" | "none";
  area: { desa?: string | null; kecamatan?: string | null } | null;
  current: null | { time: string | null; temperature: number | null; humidity: number; wind_speed: number; condition: string; safety: { level: Level } };
}
type Ready = Live & { current: NonNullable<Live["current"]> };

const LEVEL_LABEL: Record<Level, string> = { aman: "Aman", waspada: "Waspada", bahaya: "Bahaya" };
const LEVEL_TONE: Record<Level, string> = { aman: "bg-emerald-400/25 text-emerald-100", waspada: "bg-amber-400/30 text-amber-100", bahaya: "bg-rose-500/40 text-rose-100" };

const photo = (slug: string) => MOCK_MOUNTAINS.find((m) => m.slug === slug)?.thumbnail_url ?? null;
const hour = (t: string | null) => { const m = /(\d{2}):(\d{2})/.exec(t ?? ""); return m ? `${m[1]}.${m[2]} WIB` : null; };

export default function BentoFeatures() {
  const [items, setItems] = useState<Live[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { const r = await api<{ data: Live[] }>("/weather/live"); setItems(r.data); setFailed(false); } catch { setFailed(true); }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(load);
    const id = window.setInterval(load, 10 * 60 * 1000);
    const onVis = () => { if (!document.hidden) void load(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", onVis); };
  }, [load]);

  const bmkg = (items ?? []).filter((i): i is Ready => i.source === "bmkg" && i.current !== null && i.current.temperature !== null);
  const cur = bmkg.find((i) => i.mountain.slug === selected) ?? bmkg.find((i) => i.mountain.slug === "ciremai") ?? bmkg[0] ?? null;
  const bg = cur ? photo(cur.mountain.slug) : null;
  const place = cur ? [cur.area?.desa, cur.area?.kecamatan].filter(Boolean).join(", ") : "";

  return (
    <section className="relative mx-auto mt-4 max-w-7xl px-4 sm:mt-6 sm:px-6">
      <div className="mb-7 text-center sm:text-left">
        <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-4xl"><SplitWords text="Siap Mendaki," /> <SplitWords text="Tanpa Ribet" className="text-emerald-600" delay={0.2} /></h2>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <motion.div {...rise} className="relative min-h-[360px] overflow-hidden rounded-3xl bg-emerald-950 text-white md:col-span-7">
          <AnimatePresence initial={false}>
            {bg && cur && (
              // eslint-disable-next-line @next/next/no-img-element
              <motion.img key={cur.mountain.slug} src={bg} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }} transition={{ duration: 0.9 }} />
            )}
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/35" />

          <div className="relative z-10 flex h-full min-h-[360px] flex-col justify-between p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold">Cuaca Gunung</h3>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold backdrop-blur"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-300" /> Langsung dari BMKG</span>
            </div>

            {!items && !failed && <div className="space-y-3" aria-busy="true"><div className="h-16 w-40 animate-pulse rounded-2xl bg-white/15" /><div className="h-4 w-56 animate-pulse rounded-full bg-white/15" /></div>}
            {failed && <div className="flex items-start gap-3 text-sm"><CloudOff className="mt-0.5 h-5 w-5 shrink-0 text-white/80" /><p className="font-medium text-white/90">Cuaca BMKG belum bisa dimuat. Pastikan server API berjalan, lalu muat ulang halaman.</p></div>}
            {items && !failed && !cur && <p className="text-sm font-medium text-white/90">Data BMKG belum tersedia untuk gunung mana pun. Admin perlu mengisi kode wilayah BMKG di panel gunung.</p>}

            {cur && (
              <div>
                <div className="flex items-end justify-between gap-3">
                  <div className="text-6xl font-black leading-none tracking-tighter sm:text-7xl">{Math.round(Number(cur.current.temperature))}&deg;<span className="text-3xl font-bold sm:text-4xl">C</span></div>
                  <span className={`mb-1 rounded-full px-3 py-1 text-xs font-extrabold ${LEVEL_TONE[cur.current.safety.level]}`}>{LEVEL_LABEL[cur.current.safety.level]}</span>
                </div>
                <p className="mt-2 text-base font-extrabold">{cur.mountain.name} <span className="font-semibold text-white/70">&middot; {cur.current.condition}</span></p>
                <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-white/80">
                  <span className="inline-flex items-center gap-1"><Droplets className="h-3.5 w-3.5" /> {cur.current.humidity}%</span>
                  <span className="inline-flex items-center gap-1"><Wind className="h-3.5 w-3.5" /> {Math.round(cur.current.wind_speed)} km/jam</span>
                  {hour(cur.current.time) && <span>Pukul {hour(cur.current.time)}</span>}
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-white/65">Prakiraan kawasan {place || "sekitar gunung"}. Puncak biasanya lebih dingin dan berangin. Sumber: BMKG.</p>
                <div className="scrollbar-none -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
                  {bmkg.map((it) => {
                    const active = it.mountain.slug === cur.mountain.slug;
                    return (
                      <button key={it.mountain.slug} type="button" aria-pressed={active} onClick={() => setSelected(it.mountain.slug)} className={`min-w-[92px] flex-none rounded-2xl border px-3 py-2 text-left transition ${active ? "border-white/70 bg-white/25" : "border-white/15 bg-white/10 hover:bg-white/20"}`}>
                        <span className="block text-base font-black">{Math.round(Number(it.current.temperature))}&deg;</span>
                        <span className="block truncate text-[11px] font-bold">{it.mountain.name.replace("Gunung ", "")}</span>
                        <span className={`mt-0.5 inline-block rounded-full px-1.5 text-[10px] font-bold ${LEVEL_TONE[it.current.safety.level]}`}>{LEVEL_LABEL[it.current.safety.level]}</span>
                      </button>
                    );
                  })}
                </div>
                <Link href="/cuaca" className="mt-3 inline-block text-xs font-bold text-lime-300 hover:underline">Lihat prakiraan lengkap</Link>
              </div>
            )}
          </div>
        </motion.div>

        <motion.div {...rise} className="liquid-glass group/steps rounded-3xl p-6 md:col-span-5">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg"><ShieldCheck className="h-5 w-5" /></div>
          <h3 className="font-extrabold text-slate-900">Pendaftaran Pendakian</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">Ajukan izin pendakian dengan empat langkah mudah.</p>
          <ol aria-label="Langkah pendaftaran" className="relative mt-6 grid grid-cols-4">
            {/* Garis jalur putus-putus yang tergambar dari kiri ke kanan saat terlihat */}
            <motion.span aria-hidden initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-[12.5%] right-[12.5%] top-6 origin-left border-t-2 border-dashed border-emerald-600/45" />
            {BOOK_STEPS.map((s, i) => {
              const last = i === BOOK_STEPS.length - 1;
              return (
                <motion.li key={s.t} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.6, delay: 0.15 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex flex-col items-center px-1 text-center">
                  <span className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl shadow-md ring-4 ring-white/70 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/steps:-translate-y-0.5 ${last ? "bg-lime-300 text-lime-950" : "bg-emerald-800 text-white"}`}>
                    <s.icon className="h-5 w-5" aria-hidden />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-black text-emerald-900 shadow ring-1 ring-emerald-900/10">{i + 1}</span>
                  </span>
                  <span className="mt-2.5 text-[11px] font-bold leading-tight text-slate-800 sm:text-xs">{s.t}</span>
                  {/* Panah penunjuk arah di tengah garis menuju langkah berikutnya */}
                  {!last && (
                    <span aria-hidden className="absolute left-full top-6 z-10 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-emerald-700 shadow ring-1 ring-emerald-900/10 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/steps:translate-x-[-25%]">
                      <ChevronRight className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                  )}
                </motion.li>
              );
            })}
          </ol>
        </motion.div>

        <motion.div {...rise} className="liquid-glass rounded-3xl p-6 md:col-span-5">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-600 text-white shadow-lg"><QrCode className="h-5 w-5" /></div>
          <h3 className="font-extrabold text-slate-900">Sertifikat Digital QR</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">Terbit otomatis setelah bukti puncak diverifikasi admin, bisa dicek publik.</p>
        </motion.div>

        <motion.div {...rise} className="liquid-glass rounded-3xl p-6 md:col-span-7">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg"><Award className="h-5 w-5" /></div>
          <h3 className="font-extrabold text-slate-900">4 Level Reward Pendaki</h3>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MOCK_REWARDS.map((r) => (
              <div key={r.name} className="rounded-2xl bg-slate-900/5 p-3 text-center">
                <RewardIcon label={r.label} className="mx-auto h-7 w-7" />
                <div className="text-[11px] font-extrabold text-slate-800">{r.label.replace(" Hiker", "")}</div>
                <div className="text-[10px] font-semibold text-slate-500">{r.max ? `${r.min}\u2013${r.max}` : `${r.min}+`} gunung</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}