import SplitWords from "@/components/motion/SplitWords";
import Link from "next/link";
import HeroVideo from "@/components/HeroVideo";
import { ActivitySection } from "@/components/LandingExtras";
import BentoFeatures from "@/components/BentoFeatures";
import LandingMapSection from "@/components/map/LandingMapSection";
import { MountainMarquee, ReviewMarquee, WeatherMarquee } from "@/components/LandingMarquees";
import { MOCK_TIPS } from "@/lib/mockData";
import { BookOpen, ArrowRight, UserPlus } from "lucide-react";

export default function HomePage() {
  return (
    <div className="pb-12">
      <HeroVideo />
      <BentoFeatures />
      <LandingMapSection />
      <ActivitySection />

      {/* Tiga baris kartu bergerak dengan arah bergantian: ulasan (kanan ke kiri), gunung (kiri ke kanan), cuaca (kanan ke kiri) */}
      <ReviewMarquee />
      <MountainMarquee />
      <WeatherMarquee />

      {/* Tips Mendaki Terpilih */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-900 sm:text-3xl"><SplitWords text="Tips" /> <SplitWords text="Mendaki" className="text-amber-600" delay={0.1} /> <SplitWords text="Terpilih" delay={0.2} /></h2>
          </div>
          <Link href="/tips" className="btn btn-outline btn-sm rounded-xl border-amber-300 text-amber-700 hover:bg-amber-500 hover:text-white">
            Lihat Semua Tips <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {MOCK_TIPS.slice(0, 3).map((t) => (
            <Link key={t.id} href={`/tips/${t.slug}`} className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:shadow-xl">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600"><BookOpen className="h-6 w-6" /></div>
              <span className="badge badge-soft badge-warning mb-2 text-xs font-bold">{t.category}</span>
              <h3 className="text-lg font-extrabold text-slate-900 transition-colors group-hover:text-emerald-600">{t.title}</h3>
              <p className="mt-2 line-clamp-2 text-sm text-slate-600">{t.excerpt}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-600">Baca selengkapnya <ArrowRight className="h-3.5 w-3.5" /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto mt-16 max-w-4xl px-4 sm:px-6">
        <div className="liquid-glass rounded-[2.2rem] p-8 text-center sm:p-12">
          <h2 className="text-2xl font-black text-slate-900 sm:text-4xl"><SplitWords text="Mulai Petualangan" /> <SplitWords text="Sekarang" className="text-emerald-600" delay={0.2} /></h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-slate-600 sm:text-base">Daftar gratis dan nikmati booking online, checklist kesiapan, info cuaca BMKG, dan sertifikat digital summit.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/registrasi" className="btn rounded-2xl border-none bg-gradient-to-r from-emerald-600 to-teal-600 px-7 text-white"><UserPlus className="h-4 w-4" /> Daftar Gratis</Link>
            <Link href="/login" className="btn rounded-2xl border border-slate-200 bg-white px-7 text-slate-800">Sudah Punya Akun</Link>
          </div>
        </div>
      </section>
    </div>
  );
}