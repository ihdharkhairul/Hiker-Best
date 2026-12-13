import Link from "next/link";
import { Mountain, Heart } from "lucide-react";

export default function FooterLiquid() {
  return (
    <footer className="mt-20 border-t border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white"><Mountain className="h-4 w-4" /></div>
              <span className="text-lg font-extrabold text-slate-900">Hiker<span className="text-emerald-600">Best</span></span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">Platform terpercaya untuk informasi pendakian gunung di Jawa Barat. Mulai petualangan Anda bersama komunitas pendaki kami.</p>
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-slate-900 mb-4">Destinasi</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/destinasi/ciremai" className="hover:text-emerald-600">Gunung Ciremai</Link></li>
              <li><Link href="/destinasi/papandayan" className="hover:text-emerald-600">Gunung Papandayan</Link></li>
              <li><Link href="/destinasi/cikuray" className="hover:text-emerald-600">Gunung Cikuray</Link></li>
              <li><Link href="/destinasi/gede-pangrango" className="hover:text-emerald-600">Gunung Gede Pangrango</Link></li>
              <li><Link href="/destinasi/malabar" className="hover:text-emerald-600">Gunung Malabar</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-slate-900 mb-4">Informasi</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/cuaca" className="hover:text-emerald-600">Info Cuaca</Link></li>
              <li><Link href="/tips" className="hover:text-emerald-600">Tips Mendaki</Link></li>
              <li><Link href="/syarat" className="hover:text-emerald-600">Syarat & Ketentuan</Link></li>
              <li><Link href="/sertifikat/verifikasi/HB-CERT-2026-733EB0" className="hover:text-emerald-600">Verifikasi Sertifikat QR</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-slate-900 mb-4">Akun</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/registrasi" className="hover:text-emerald-600">Daftar Gratis</Link></li>
              <li><Link href="/login" className="hover:text-emerald-600">Masuk</Link></li>
              <li><Link href="/user/dashboard" className="hover:text-emerald-600">Panel Pendaki</Link></li>
              <li><Link href="/admin/dashboard" className="hover:text-emerald-600">Panel Admin</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <p className="flex items-center gap-1">© 2026 HikerBest. Dibuat dengan <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500" /> untuk pendaki Jawa Barat.</p>
          <p>Next.js · DaisyUI · Framer Motion · Swiper</p>
        </div>
      </div>
    </footer>
  );
}