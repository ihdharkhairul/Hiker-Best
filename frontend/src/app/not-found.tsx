import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 text-center">
      <div className="liquid-glass max-w-md rounded-3xl p-8 space-y-4">
        <div className="text-6xl font-black text-emerald-600">404</div>
        <h1 className="text-2xl font-black text-slate-900">Jalur Tidak Ditemukan</h1>
        <p className="text-sm text-slate-600">Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.</p>
        <Link href="/" className="btn rounded-xl bg-emerald-600 text-white border-none">Kembali ke Beranda</Link>
      </div>
    </div>
  );
}