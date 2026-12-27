"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Award, Compass, Mountain, Users } from "lucide-react";
import MountainCarousel3D, { type CarouselMountain } from "@/components/MountainCarousel3D";
import { useApi } from "@/lib/useApi";
import { MOCK_MOUNTAINS } from "@/lib/mockData";
import { pickPhoto, usePhotoCheck } from "@/lib/mountainPhoto";

/** Lama gerak masuk teks hero (detik). */
const MOVE = 0.6;

/** Foto lokal per gunung (sama dengan yang dipakai bagian lain di landing). */
const PHOTO = new Map(MOCK_MOUNTAINS.filter((m) => m.thumbnail_url).map((m) => [m.slug, m.thumbnail_url]));

/** Cadangan bila API belum bisa dihubungi: gunung unggulan lebih dulu, satu foto per gunung. */
function fromMock(): CarouselMountain[] {
  const seen = new Set<string>();
  return [...MOCK_MOUNTAINS].sort((a, b) => Number(b.is_featured) - Number(a.is_featured))
    .filter((m) => m.thumbnail_url && !seen.has(m.thumbnail_url) && seen.add(m.thumbnail_url))
    .slice(0, 9)
    .map((m) => ({ slug: m.slug, name: m.name, city: m.city, altitude: m.altitude, difficulty: m.difficulty, img: m.thumbnail_url }));
}

interface ApiMt { slug: string; name: string; city: string; altitude: number; difficulty: string; is_featured?: boolean; thumbnail_url: string | null }

/** Hero: carousel gunung 3D di atas foto gunung yang sedang aktif. Teks, tombol, dan statistik (/home) tetap seperti sebelumnya. */
export default function HeroVideo() {
  const reduce = useReducedMotion();
  const stats = useApi<{ stats: { total_mountains: number; total_users: number; total_certs: number } }>("/home").data?.stats;
  const api = useApi<{ data: ApiMt[] }>("/mountains?per_page=50").data?.data;

  // Data gunung dari API bila tersedia (slug pasti cocok dengan halaman detail). Foto unggahan admin didahulukan bila bisa dimuat.
  const ok = usePhotoCheck(api?.map((m) => m.thumbnail_url) ?? []);
  const items = useMemo<CarouselMountain[]>(() => {
    if (!api?.length) return fromMock();
    const seen = new Set<string>();
    const list = [...api].sort((a, b) => Number(!!b.is_featured) - Number(!!a.is_featured))
      .map((m) => ({ slug: m.slug, name: m.name, city: m.city, altitude: m.altitude, difficulty: m.difficulty, img: pickPhoto(m.thumbnail_url, PHOTO.get(m.slug), ok) ?? "" }))
      .filter((m) => m.img && !seen.has(m.img) && seen.add(m.img))
      .slice(0, 9);
    return list.length >= 3 ? list : fromMock();
  }, [api, ok]);

  const [active, setActive] = useState(0);
  const idx = Math.min(active, items.length - 1);
  const bg = items[idx]?.img;

  /** Teks naik bersamaan dengan bukaan intro (IntroLoader REVEAL = 1,15 detik); tanpa intro langsung tampil. */
  const b = typeof document !== "undefined" && !document.documentElement.hasAttribute("data-hb-seen") ? 1.2 : 0.1;
  const rise = (d: number) => ({ initial: reduce ? false : { y: "105%" }, animate: { y: "0%" }, transition: { duration: 0.9, delay: b + d, ease: [0.22, 1, 0.36, 1] as const } });

  return (
    <section className="relative -mt-[68px] lg:-mt-[76px]">
      <div className="relative min-h-[calc(100svh+14rem)] overflow-clip">
        {/* Latar: foto gunung aktif, berganti halus */}
        {/* Latar memudar ke warna halaman di bagian bawah (gradasi, mengikuti tema apa pun) */}
        <div aria-hidden className="absolute inset-0 bg-[#04140f] [mask-image:linear-gradient(to_bottom,#000_0%,#000_calc(100%-14rem),rgba(0,0,0,.55)_calc(100%-6rem),transparent_100%)]">
          <div data-parallax="0.08" className="absolute inset-x-0 -inset-y-[7%]">
            <AnimatePresence initial={false}>
              {bg && (
                <motion.img key={bg} src={bg} alt="" draggable={false} decoding="async"
                  initial={reduce ? false : { opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1.02 }} exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 1.1, ease: "easeOut" }}
                  className="absolute inset-0 h-full w-full object-cover object-[50%_45%] blur-[2px]" />
              )}
            </AnimatePresence>
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(0,0,0,.05),rgba(0,0,0,.55)_70%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-[#04140f]/90 lg:bg-gradient-to-r lg:from-black/70 lg:via-black/30 lg:to-black/20" />
        </div>

        <div className="relative z-10 mx-auto grid min-h-[100svh] max-w-7xl grid-cols-1 content-center gap-5 px-5 pb-10 pt-24 sm:gap-6 sm:px-8 sm:pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-x-10 lg:gap-y-8 lg:pb-10">
          {/* Teks dan aksi utama */}
          <div className="flex flex-col items-center text-center lg:col-start-1 lg:row-start-1 lg:items-start lg:self-end lg:text-left">
            {/* Judul: baris pengantar tipis + "JAWA BARAT" besar bergradasi, muncul dari bawah */}
            <h1 className="text-white">
              <span className="flex items-center justify-center gap-3 overflow-hidden lg:justify-start">
                <motion.span {...rise(0)} className="block text-lg font-medium tracking-[0.04em] text-white/85 sm:text-2xl">Jelajahi puncak</motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span {...rise(0.12)}
                  className="hb-display-wide block bg-[linear-gradient(180deg,#ffffff_0%,#f7fee7_45%,#bef264_100%)] bg-clip-text text-[3.25rem] font-black uppercase leading-[0.95] tracking-[-0.03em] text-transparent [filter:drop-shadow(0_6px_24px_rgba(0,0,0,.45))] sm:text-7xl lg:text-[5.5rem] xl:text-8xl">
                  Jawa Barat
                </motion.span>
              </span>
            </h1>
            <motion.p initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: MOVE, delay: b + 0.35 }}
              className="mt-4 max-w-xl text-sm font-medium leading-relaxed text-white/90 sm:mt-5 sm:text-base">
              Temukan destinasi pendakian, rencanakan perjalanan, dan mulai petualanganmu bersama HikerBest.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: MOVE, delay: b + 0.45 }}
              className="mt-5 flex w-full max-w-sm gap-2.5 sm:mt-6 sm:max-w-none sm:justify-center sm:gap-3 lg:justify-start">
              <Link href="/destinasi" className="btn h-12 flex-1 justify-center rounded-full border-none bg-lime-300 px-4 text-lime-950 sm:flex-none sm:px-8 shadow-xl shadow-black/30 hover:bg-lime-200"><Compass className="h-4 w-4" /> Jelajahi Gunung</Link>
              <Link href="/registrasi" className="btn h-12 flex-1 justify-center rounded-full border border-white/40 bg-white/10 px-4 text-white sm:flex-none sm:px-8 shadow-[inset_0_1px_0_rgba(255,255,255,.3)] backdrop-blur-md hover:bg-white/20">Daftar Gratis <ArrowRight className="h-4 w-4" /></Link>
            </motion.div>

          </div>

          {/* Carousel gunung 3D */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: b + 0.2 }} className="w-full lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
            <MountainCarousel3D items={items} active={idx} onChange={setActive} introDelay={b} />
          </motion.div>
          {stats && (
            <motion.dl initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: MOVE, delay: b + 0.55 }}
              className="mx-auto grid w-full max-w-md grid-cols-3 divide-x divide-white/20 rounded-[22px] border border-white/20 bg-white/10 px-2 py-3.5 text-center text-white shadow-[inset_0_1px_0_rgba(255,255,255,.3)] backdrop-blur-xl lg:col-start-1 lg:row-start-2 lg:mx-0 lg:self-start">
              {([[Mountain, stats.total_mountains, "Gunung"], [Users, stats.total_users, "Pendaki"], [Award, stats.total_certs, "Sertifikat"]] as const).map(([I, n, l]) => (
                <div key={l} className="flex flex-col-reverse items-center px-2"><dt className="text-[11px] font-semibold text-white/80 sm:text-xs">{l}</dt><dd className="mt-1 text-xl font-black tabular-nums sm:text-2xl">{n.toLocaleString("id-ID")}</dd><I className="h-5 w-5 text-white/90" aria-hidden /></div>
              ))}
            </motion.dl>
          )}
        </div>
      </div>
    </section>
  );
}
