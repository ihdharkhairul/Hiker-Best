"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Mountain, ArrowRight, Heart, Ticket, CloudSun, Award, ShieldCheck, Star, ChevronDown, Check } from "lucide-react";
import { MOCK_MOUNTAINS } from "@/lib/mockData";

const pick = (o: object, ...keys: string[]) => {
  const r = o as Record<string, unknown>;
  for (const k of keys) if (r[k] != null && r[k] !== "") return r[k];
  return undefined;
};
const rupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");
const rise = { initial: { opacity: 0, y: 26 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.15 }, transition: { duration: 0.5 } };

function Head({ tag, title, sub }: { tag: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-700">{tag}</span>
      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-sm text-slate-500 sm:text-base">{sub}</p>}
    </div>
  );
}

const FILTERS = ["Semua", "Mudah", "Sedang", "Sulit"];

function Destinations() {
  const [f, setF] = useState("Semua");
  const [fav, setFav] = useState<number[]>([]);
  const list = MOCK_MOUNTAINS.filter((m) => f === "Semua" || m.difficulty === f).slice(0, 6);
  return (
    <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-700">Pilihan Favorit</span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Destinasi Terpopuler</h2>
          <p className="mt-2 max-w-md text-sm text-slate-500">Jalur favorit pendaki Jawa Barat, lengkap dengan info ketinggian dan tingkat kesulitan.</p>
        </div>
        <div className="scrollbar-none flex gap-1 overflow-x-auto rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200">
          {FILTERS.map((x) => (
            <button key={x} onClick={() => setF(x)}
              className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${f === x ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}>{x}</button>
          ))}
        </div>
      </div>

      <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((m) => {
            const loc = pick(m, "city", "location", "regency") as string | undefined;
            const price = Number(pick(m, "ticket_price", "price"));
            const on = fav.includes(m.id);
            return (
              <motion.article key={m.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                className="group flex flex-col overflow-hidden rounded-3xl bg-white p-2 shadow-sm ring-1 ring-slate-200 transition-shadow hover:shadow-xl">
                <div className="relative h-52 overflow-hidden rounded-2xl">
                  <img src={m.thumbnail_url} alt={m.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"><Mountain className="h-3 w-3" /> {m.difficulty}</span>
                  <button onClick={() => setFav((s) => (on ? s.filter((i) => i !== m.id) : [...s, m.id]))} aria-label="Favorit"
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 backdrop-blur">
                    <Heart className={`h-4 w-4 ${on ? "fill-rose-500 text-rose-500" : ""}`} />
                  </button>
                  <span className="absolute bottom-3 left-3 rounded-lg bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{m.altitude.toLocaleString("id-ID")} mdpl</span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  {loc && <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-emerald-600"><MapPin className="h-3 w-3" /> {loc}</div>}
                  <h3 className="mt-1.5 text-lg font-extrabold leading-snug text-slate-900">{m.name}</h3>
                  <div className="mt-auto flex items-end justify-between pt-5">
                    <div>
                      <div className="text-[11px] text-slate-400">{price ? "Tiket mulai" : "Status jalur"}</div>
                      <div className="text-lg font-extrabold text-slate-900">{price ? rupiah(price) : m.weather.is_safe ? "Aman didaki" : "Waspada"}</div>
                    </div>
                    <Link href={`/destinasi/${m.slug}`} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500">Booking <ArrowRight className="h-3.5 w-3.5" /></Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>
      <div className="mt-8 text-center"><Link href="/destinasi" className="btn rounded-xl border border-slate-300 bg-white px-7 text-slate-800 hover:bg-slate-50">Lihat Semua Destinasi</Link></div>
    </section>
  );
}

const WHY = [
  { icon: Ticket, t: "Booking Online", d: "Pilih gunung, isi data, dan tiket terbit dalam 4 langkah." },
  { icon: CloudSun, t: "Cuaca Harian", d: "Pantau suhu dan status jalur sebelum berangkat." },
  { icon: ShieldCheck, t: "Izin Resmi", d: "Bukti pendakian diverifikasi admin untuk keamanan." },
  { icon: Award, t: "Sertifikat QR", d: "Sertifikat digital yang bisa dicek publik lewat kode QR." },
];

function Why() {
  return (
    <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
      <Head tag="Kenapa HikerBest" title="Alasan Pendaki Percaya Kami" sub="Semua kebutuhan pendakian dalam satu platform." />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {WHY.map((w) => (
          <motion.div key={w.t} {...rise} className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700"><w.icon className="h-5 w-5" /></span>
            <h3 className="mt-4 font-extrabold text-slate-900">{w.t}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{w.d}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const PLANS = [
  { name: "Tektok", sub: "Naik dan turun di hari yang sama", dark: false, items: ["Tanpa menginap", "Checklist kesiapan Tektok", "Tiket digital", "Sertifikat setelah verifikasi"] },
  { name: "Camp", sub: "Menginap di jalur atau pos", dark: true, items: ["Menginap 1-2 malam", "Checklist peralatan Camp", "Tiket digital", "Sertifikat setelah verifikasi", "Pantau cuaca jalur"] },
];

function Plans() {
  return (
    <section className="mx-auto mt-24 max-w-4xl px-4 sm:px-6">
      <Head tag="Jenis Pendakian" title="Pilih Gaya Pendakianmu" sub="Dua jenis pendakian, dengan checklist kesiapan yang disesuaikan." />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {PLANS.map((p) => (
          <motion.div key={p.name} {...rise} className={`rounded-3xl p-7 ${p.dark ? "bg-slate-950 text-white shadow-2xl shadow-emerald-950/30" : "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"}`}>
            <h3 className="text-xl font-extrabold">{p.name}</h3>
            <p className={`mt-1 text-sm ${p.dark ? "text-slate-300" : "text-slate-500"}`}>{p.sub}</p>
            <ul className="mt-6 space-y-3 text-sm">
              {p.items.map((i) => (
                <li key={i} className="flex items-center gap-2.5"><Check className="h-4 w-4 shrink-0 text-emerald-500" /> {i}</li>
              ))}
            </ul>
            <Link href="/user/booking/buat" className={`btn mt-7 w-full rounded-xl border-none ${p.dark ? "bg-emerald-500 text-white hover:bg-emerald-400" : "bg-slate-100 text-slate-900 hover:bg-slate-200"}`}>Pilih {p.name}</Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const REVIEWS = [
  { n: "Rani Anggraini", r: "Pendaki Ciremai", t: "Booking-nya gampang, tiketnya langsung terbit. Info cuaca sangat membantu saat memutuskan berangkat." },
  { n: "Dimas Pratama", r: "Pendaki Papandayan", t: "Sertifikat QR-nya keren dan bisa langsung dicek. Tampilan di HP juga nyaman dipakai." },
  { n: "Salsa Nur", r: "Pendaki Cikuray", t: "Checklist peralatannya membantu banget buat saya yang baru pertama kali camping di gunung." },
];

function Reviews() {
  return (
    <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
      <Head tag="Testimoni" title="Cerita dari Para Pendaki" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {REVIEWS.map((r) => (
          <motion.div key={r.n} {...rise} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex gap-0.5 text-amber-400">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">&ldquo;{r.t}&rdquo;</p>
            <div className="mt-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-xs font-extrabold text-emerald-700">{r.n.split(" ").map((x) => x[0]).join("")}</span>
              <div><div className="text-sm font-bold text-slate-900">{r.n}</div><div className="text-[11px] text-slate-500">{r.r}</div></div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const FAQ = [
  { q: "Bagaimana cara booking pendakian?", a: "Pilih gunung, cek kesiapan, isi data pendaki, lalu konfirmasi. Tiket digital terbit setelah booking disetujui." },
  { q: "Apakah harga tiket sudah termasuk asuransi?", a: "Harga tiket mengikuti ketentuan masing-masing basecamp. Cek halaman detail gunung untuk rinciannya." },
  { q: "Bisa reschedule kalau cuaca buruk?", a: "Pantau status jalur di halaman Cuaca. Jika jalur ditutup, hubungi admin untuk pengaturan jadwal ulang." },
  { q: "Apakah cocok untuk pemula?", a: "Gunakan filter tingkat kesulitan Mudah, dan lengkapi checklist kesiapan sebelum berangkat." },
];

function Faq() {
  const [o, setO] = useState<number | null>(0);
  return (
    <section className="mx-auto mt-24 max-w-3xl px-4 sm:px-6">
      <Head tag="FAQ" title="Pertanyaan yang Sering Ditanyakan" />
      <div className="space-y-3">
        {FAQ.map((x, i) => (
          <div key={x.q} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            <button onClick={() => setO(o === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900">
              {x.q}<ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${o === i ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {o === i && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                  <p className="px-5 pb-4 text-sm leading-relaxed text-slate-500">{x.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-14 text-center sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />
        <h2 className="relative text-3xl font-extrabold tracking-tight text-white sm:text-5xl">Siap Menjelajahi <span className="text-emerald-300">Puncak</span>?</h2>
        <p className="relative mx-auto mt-4 max-w-md text-sm text-slate-300 sm:text-base">Daftar gratis, booking online, dan kumpulkan sertifikat dari setiap puncak yang kamu taklukkan.</p>
        <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/registrasi" className="btn h-12 rounded-xl border-none bg-emerald-500 px-8 text-white hover:bg-emerald-400">Daftar Gratis</Link>
          <Link href="/login" className="btn h-12 rounded-xl border border-white/20 bg-white/5 px-8 text-white hover:bg-white/10">Sudah Punya Akun</Link>
        </div>
      </div>
    </section>
  );
}

export default function LandingSections() {
  return (<><Destinations /><Why /><Plans /><Reviews /><Faq /><Cta /></>);
}