"use client";

import SplitWords from "@/components/motion/SplitWords";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Award, ChevronRight, ClipboardCheck, CloudOff, Droplets, Flag, Mountain as MountainIcon, QrCode, ShieldCheck, UserRound, Wind } from "lucide-react";
import LogoMark from "@/components/brand/LogoMark";
import RewardIcon from "@/components/RewardIcon";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { MOCK_MOUNTAINS } from "@/lib/mockData";
import { MOCK_REWARDS } from "@/lib/userMockData";

/** Empat langkah booking digambar sebagai jalur pendakian: lingkaran bernomor + panah, berakhir di bendera puncak. */
const BOOK_STEPS = [
  { t: "Pilih Gunung", icon: MountainIcon, tone: "var(--hb-ok)" },
  { t: "Cek Kesiapan", icon: ClipboardCheck, tone: "var(--hb-ok)" },
  { t: "Isi Data", icon: UserRound, tone: "var(--hb-warn)" },
  { t: "Konfirmasi", icon: Flag, tone: "var(--hb-danger)" },
];

/** Warna tiap level reward, dicampur ke warna kartu supaya tetap terbaca di semua tema. */
const REWARD_TONE: Record<string, string> = { bronze: "#cd7f32", silver: "#94a3b8", gold: "#eab308", expert: "var(--hb-plum)" };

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
const LEVEL_BIG: Record<Level, string> = { aman: "Aman Mendaki", waspada: "Waspada", bahaya: "Bahaya" };
const LEVEL_TONE: Record<Level, string> = { aman: "bg-emerald-400/25 text-emerald-100", waspada: "bg-amber-400/30 text-amber-100", bahaya: "bg-rose-500/40 text-rose-100" };

const photo = (slug: string) => MOCK_MOUNTAINS.find((m) => m.slug === slug)?.thumbnail_url ?? null;
const hour = (t: string | null) => { const m = /(\d{2}):(\d{2})/.exec(t ?? ""); return m ? `${m[1]}.${m[2]} WIB` : null; };

/** Ilustrasi sertifikat: kertas berbingkai hijau dengan logo, baris teks, dan stempel (gambar murni, tanpa data pendaki). */
function CertificateArt() {
  return (
    <div className="relative mx-auto w-full max-w-[210px] shrink-0 sm:mx-0 sm:w-[180px]">
      <div className="rounded-[var(--hb-r-lg)] bg-[color-mix(in_srgb,var(--hb-ok)_12%,var(--hb-surface))] p-4">
        <div className="relative rounded-md border-2 border-[var(--hb-forest)] bg-[#FFFDF7] p-3 text-center text-[#1C2A22] shadow-md">
          <LogoMark className="mx-auto h-6 w-6" />
          <p className="mt-1 text-[8px] font-black tracking-[0.2em]">CERTIFICATE</p>
          <p className="text-[6px] font-semibold uppercase tracking-wider opacity-60">Of Achievement</p>
          <div className="mx-auto mt-2 h-6 w-6 rounded-full bg-[#1F4D3A]/15" aria-hidden />
          <div className="mx-auto mt-2 h-1 w-3/4 rounded bg-[#1C2A22]/20" aria-hidden />
          <div className="mx-auto mt-1 h-1 w-1/2 rounded bg-[#1C2A22]/15" aria-hidden />
          <div className="mx-auto mt-3 h-4 w-4 rounded-full border-2 border-[#EAB308] bg-[#FACC15]/40" aria-hidden />
        </div>
      </div>
      <span className="absolute -bottom-2 -right-2 flex h-11 w-11 items-center justify-center rounded-[var(--hb-r-md)] border border-[var(--hb-line)] bg-[var(--hb-surface)] text-[var(--hb-forest)] shadow-lg"><QrCode className="h-6 w-6" aria-hidden /></span>
    </div>
  );
}

export default function BentoFeatures() {
  const { user } = useAuth();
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

  /** Pendaki langsung ke formulir booking; selain itu masuk dulu, lalu dikembalikan ke formulir. */
  const bookingHref = user?.role === "user" ? "/user/booking/buat" : user?.role === "admin" ? "/admin/dashboard" : `/login?next=${encodeURIComponent("/user/booking/buat")}`;

  return (
    <section className="relative mx-auto mt-4 max-w-7xl px-4 sm:mt-6 sm:px-6">
      <div className="mb-6 text-center sm:mb-7 sm:text-left">
        <h2 className="text-3xl font-black tracking-tight text-[var(--hb-ink)] sm:text-5xl"><SplitWords text="Siap Mendaki," /> <SplitWords text="Tanpa Ribet" className="text-emerald-600" delay={0.2} /></h2>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {/* Cuaca */}
        <motion.div {...rise} className="relative min-h-[380px] overflow-hidden rounded-[var(--hb-r-lg)] border border-[var(--hb-line)] bg-emerald-950 text-white shadow-[var(--hb-shadow-1)] md:col-span-7">
          <AnimatePresence initial={false}>
            {bg && cur && (
              <motion.img key={cur.mountain.slug} src={bg} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 1 }} transition={{ duration: 0.9 }} />
            )}
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25" />

          <div className="relative z-10 flex h-full min-h-[380px] flex-col justify-between p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold">Cuaca Gunung</h3>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/30 px-2.5 py-1 text-[10px] font-bold backdrop-blur"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-300 motion-reduce:animate-none" /> Langsung dari BMKG</span>
            </div>

            {!items && !failed && <div className="space-y-3" aria-busy="true"><div className="h-16 w-40 animate-pulse rounded-2xl bg-white/15" /><div className="h-4 w-56 animate-pulse rounded-full bg-white/15" /></div>}
            {failed && <div className="flex items-start gap-3 text-sm"><CloudOff className="mt-0.5 h-5 w-5 shrink-0 text-white/80" /><p className="font-medium text-white/90">Cuaca BMKG belum bisa dimuat. Pastikan server API menyala, lalu muat ulang halaman.</p></div>}
            {items && !failed && !cur && <p className="text-sm font-medium text-white/90">Data BMKG belum tersedia untuk gunung mana pun. Admin perlu mengisi kode wilayah BMKG di panel gunung.</p>}

            {cur && (
              <div>
                <div className="flex items-end justify-between gap-3">
                  <div className="text-6xl font-black leading-none tracking-tighter sm:text-7xl">{Math.round(Number(cur.current.temperature))}&deg;<span className="text-3xl font-bold sm:text-4xl">C</span></div>
                  <span className={`mb-1 rounded-full px-3 py-1 text-xs font-extrabold ${LEVEL_TONE[cur.current.safety.level]}`}>{LEVEL_BIG[cur.current.safety.level]}</span>
                </div>
                <p className="mt-3 text-base font-extrabold">{cur.mountain.name} <span className="font-semibold text-white/75">&middot; {cur.current.condition}</span></p>
                <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-white/85">
                  <span className="inline-flex items-center gap-1"><Droplets className="h-3.5 w-3.5" /> {cur.current.humidity}%</span>
                  <span className="inline-flex items-center gap-1"><Wind className="h-3.5 w-3.5" /> {Math.round(cur.current.wind_speed)} km/jam</span>
                  {hour(cur.current.time) && <span>Pukul {hour(cur.current.time)}</span>}
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-white/70">Prakiraan kawasan {place || "sekitar gunung"}. Puncak biasanya lebih dingin dan berangin. Sumber: BMKG.</p>
                <div className="scrollbar-none -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
                  {bmkg.map((it) => {
                    const active = it.mountain.slug === cur.mountain.slug;
                    return (
                      <button key={it.mountain.slug} type="button" aria-pressed={active} onClick={() => setSelected(it.mountain.slug)} className={`min-h-[44px] min-w-[96px] flex-none rounded-2xl border px-3 py-2 text-left backdrop-blur-md transition ${active ? "border-white bg-white/25 ring-1 ring-white" : "border-white/20 bg-black/25 hover:bg-white/15"}`}>
                        <span className="block text-base font-black">{Math.round(Number(it.current.temperature))}&deg;</span>
                        <span className="block truncate text-[11px] font-bold">{it.mountain.name.replace("Gunung ", "")}</span>
                        <span className={`mt-0.5 inline-block rounded-full px-1.5 text-[10px] font-bold ${LEVEL_TONE[it.current.safety.level]}`}>{LEVEL_LABEL[it.current.safety.level]}</span>
                      </button>
                    );
                  })}
                </div>
                <Link href="/cuaca" className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-lime-300 hover:underline">Lihat Prakiraan Lengkap <ArrowRight className="h-3.5 w-3.5" /></Link>
              </div>
            )}
          </div>
        </motion.div>

        {/* Pendaftaran */}
        <motion.div {...rise} className="hb-card group/steps flex flex-col p-5 sm:p-6 md:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-[var(--hb-r-md)] bg-[color-mix(in_srgb,var(--hb-ok)_16%,var(--hb-surface))] text-[var(--hb-forest)]"><ShieldCheck className="h-5 w-5" aria-hidden /></span>
          </div>
          <h3 className="mt-3 text-xl font-extrabold">Pendaftaran Pendakian</h3>
          <p className="hb-mute mt-1 text-xs leading-relaxed">Ajukan izin pendakian dengan empat langkah mudah.</p>
          <ol aria-label="Langkah pendaftaran" className="relative mt-7 grid grid-cols-4">
            {/* Garis jalur putus-putus yang tergambar dari kiri ke kanan saat terlihat */}
            <motion.span aria-hidden initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-[12.5%] right-[12.5%] top-7 origin-left border-t-2 border-dashed border-[var(--hb-line)]" />
            {BOOK_STEPS.map((s, i) => (
              <motion.li key={s.t} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.6, delay: 0.15 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex flex-col items-center px-1 text-center" style={{ ["--s" as string]: s.tone }}>
                <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 bg-[color-mix(in_srgb,var(--s)_12%,var(--hb-surface))] text-[var(--s)] transition-transform duration-500 group-hover/steps:-translate-y-0.5" style={{ borderColor: "color-mix(in srgb, var(--s) 55%, transparent)" }}>
                  <s.icon className="h-6 w-6" aria-hidden />
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--s)] text-[10px] font-black text-white shadow">{i + 1}</span>
                </span>
                <span className="mt-2.5 text-[11px] font-bold leading-tight sm:text-xs">{s.t}</span>
                {i < BOOK_STEPS.length - 1 && (
                  <span aria-hidden className="absolute left-full top-7 z-10 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--hb-surface)] text-[var(--hb-mute)] ring-1 ring-[var(--hb-line)]"><ChevronRight className="h-3 w-3" strokeWidth={3} /></span>
                )}
              </motion.li>
            ))}
          </ol>
          <Link href={bookingHref} className="mt-auto flex min-h-[48px] items-center justify-center gap-2 rounded-[var(--hb-r-md)] bg-[color-mix(in_srgb,var(--hb-warn)_30%,var(--hb-surface))] px-4 pt-0 text-sm font-extrabold text-[var(--hb-ink)] transition hover:bg-[color-mix(in_srgb,var(--hb-warn)_42%,var(--hb-surface))]" style={{ marginTop: "1.75rem" }}>
            Mulai Pendaftaran <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </motion.div>

        {/* Sertifikat */}
        <motion.div {...rise} className="hb-card flex flex-col items-center gap-5 p-5 sm:flex-row sm:p-6 md:col-span-5">
          <CertificateArt />
          <div className="min-w-0 text-center sm:text-left">
            <span className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-[var(--hb-r-md)] bg-[color-mix(in_srgb,var(--hb-ok)_16%,var(--hb-surface))] text-[var(--hb-forest)]"><QrCode className="h-5 w-5" aria-hidden /></span>
            <h3 className="text-xl font-extrabold">Sertifikat Digital QR</h3>
            <p className="hb-mute mt-1 text-xs leading-relaxed">Terbit otomatis setelah bukti puncak diverifikasi admin, bisa dicek publik.</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              {["Verifikasi Otomatis", "Publik"].map((c) => <span key={c} className="rounded-full border border-[var(--hb-line)] bg-[var(--hb-surface-2)] px-3 py-1 text-[11px] font-bold">{c}</span>)}
            </div>
          </div>
        </motion.div>

        {/* Reward */}
        <motion.div {...rise} className="hb-card p-5 sm:p-6 md:col-span-7">
          <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-[var(--hb-r-md)] bg-[color-mix(in_srgb,var(--hb-warn)_20%,var(--hb-surface))] text-[var(--hb-warn)]"><Award className="h-6 w-6" aria-hidden /></span>
          <h3 className="text-xl font-extrabold">4 Level Reward Pendaki</h3>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {MOCK_REWARDS.map((r) => (
              <div key={r.name} className="rounded-[var(--hb-r-md)] border p-3 text-center" style={{ ["--r" as string]: REWARD_TONE[r.icon] ?? r.color, background: "color-mix(in srgb, var(--r) 12%, var(--hb-surface))", borderColor: "color-mix(in srgb, var(--r) 40%, transparent)" }}>
                <RewardIcon label={r.label} className="mx-auto h-8 w-8" />
                <div className="mt-1 text-sm font-extrabold">{r.label.replace(" Hiker", "")}</div>
                <div className="hb-mute text-[11px] font-semibold">{r.max ? `${r.min}\u2013${r.max}` : `${r.min}+`} gunung</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
