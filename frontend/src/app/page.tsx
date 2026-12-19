import SplitWords from "@/components/motion/SplitWords";
import Link from "next/link";
import HeroVideo from "@/components/HeroVideo";
import { ActivitySection } from "@/components/LandingExtras";
import BentoFeatures from "@/components/BentoFeatures";
import LandingMapSection from "@/components/map/LandingMapSection";
import { MountainMarquee, ReviewMarquee, WeatherMarquee } from "@/components/LandingMarquees";
import LandingTips from "@/components/LandingTips";
import { ArrowRight, UserPlus } from "lucide-react";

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
        <div data-reveal><LandingTips /></div>
      </section>

      {/* CTA */}
      <section className="mx-auto mt-16 max-w-4xl px-4 sm:px-6">
        <div data-reveal className="liquid-glass rounded-[2.2rem] p-8 text-center sm:p-12">
          <h2 className="text-2xl font-black text-slate-900 sm:text-4xl"><SplitWords text="Mulai Petualangan" /> <SplitWords text="Sekarang" className="text-emerald-600" delay={0.2} /></h2>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/registrasi" className="btn rounded-2xl border-none bg-gradient-to-r from-emerald-600 to-teal-600 px-7 text-white"><UserPlus className="h-4 w-4" /> Daftar Gratis</Link>
            <Link href="/login" className="btn rounded-2xl border border-slate-200 bg-white px-7 text-slate-800">Sudah Punya Akun</Link>
          </div>
        </div>
      </section>
    </div>
  );
}