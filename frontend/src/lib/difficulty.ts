/**
 * Warna tingkat kesulitan gunung, satu sumber untuk semua lencana di atas foto:
 * Mudah = hijau, Sedang = kuning, Sulit = merah, Sangat Sulit = ungu. Sama dengan cincin penanda di peta.
 */
const SOLID: Record<string, string> = {
  Mudah: "bg-emerald-500 text-white",
  Sedang: "bg-amber-400 text-amber-950",
  Sulit: "bg-rose-500 text-white",
  "Sangat Sulit": "bg-violet-600 text-white",
};
const DOT: Record<string, string> = { Mudah: "bg-emerald-400", Sedang: "bg-amber-400", Sulit: "bg-rose-500", "Sangat Sulit": "bg-violet-500" };

/** Kelas Tailwind lencana berlatar solid (dipakai di atas foto). */
export const diffSolid = (d: string) => SOLID[d] ?? SOLID.Sedang;
/** Kelas titik warna kecil (untuk teks di atas gambar gelap). */
export const diffDot = (d: string) => DOT[d] ?? DOT.Sedang;
