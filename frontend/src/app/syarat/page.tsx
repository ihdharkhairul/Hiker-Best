import Link from "next/link";
import { Backpack, Ban, CalendarCheck, FileBadge2, HeartPulse, Leaf, Scale, ShieldAlert, Tent, Trash2, UserCheck, type LucideIcon } from "lucide-react";

export const metadata = { title: "Syarat dan Ketentuan" };

type Tone = "emerald" | "sky" | "amber" | "violet" | "rose" | "teal";

const RULES: { icon: LucideIcon; tone: Tone; title: string; text: string }[] = [
  { icon: UserCheck, tone: "emerald", title: "Identitas asli", text: "Wajib membawa KTP atau identitas resmi yang sama dengan data booking. Petugas pos berhak menolak pendaki yang datanya tidak cocok." },
  { icon: CalendarCheck, tone: "sky", title: "Booking dan kuota", text: "Setiap pendaki harus punya booking yang disetujui admin. Tanpa kode booking, pendaki tidak boleh naik. Kuota harian mengikuti ketetapan pengelola gunung." },
  { icon: Trash2, tone: "amber", title: "Bawa turun sampah", text: "Semua sampah dibawa turun, termasuk sisa makanan dan tisu. Dilarang membuang atau membakar sampah di jalur dan area camp." },
  { icon: Leaf, tone: "teal", title: "Jaga alam", text: "Tidak memetik tanaman, mengambil satwa, mencoret batu, atau membuat jalur baru. Tetap di jalur resmi, terutama di area konservasi." },
  { icon: Ban, tone: "rose", title: "Larangan keras", text: "Dilarang membawa minuman keras, narkotika, senjata tajam, dan membuat api unggun sembarangan. Pelanggar dikeluarkan dari pendakian dan dapat diblokir dari HikerBest." },
  { icon: HeartPulse, tone: "violet", title: "Kondisi sehat", text: "Pendaki wajib sehat. Isi catatan medis dengan jujur saat booking. Anak di bawah 12 tahun wajib didampingi orang dewasa berpengalaman." },
];

const ALL_GEAR = [
  "KTP atau identitas asli dan kode booking",
  "Sepatu gunung atau sepatu trekking bersol kuat",
  "Jaket tahan angin dan pakaian hangat cadangan",
  "Jas hujan atau ponco",
  "Senter atau headlamp beserta baterai cadangan",
  "Air minum minimal 2 liter dan makanan ringan berenergi",
  "Obat pribadi dan kotak P3K",
  "Power bank dan ponsel terisi penuh",
  "Kantong sampah untuk membawa turun semua sampah",
  "Peta offline yang sudah diunduh dari menu Peta Offline",
];
const CAMP_GEAR = [
  "Tenda sesuai jumlah peserta beserta pasak dan flysheet",
  "Sleeping bag sesuai suhu puncak",
  "Matras",
  "Kompor, gas, dan nesting",
  "Logistik makan untuk seluruh hari pendakian ditambah cadangan satu hari",
  "Pisau lipat atau multitool, korek, dan tali",
];

const PASALS: [string, string, string][] = [
  ["Pasal 1", "Penerimaan Ketentuan", "Dengan mendaftar dan memakai HikerBest, kamu menyetujui seluruh syarat dan ketentuan ini. Bila tidak setuju, hentikan penggunaan platform."],
  ["Pasal 2", "Layanan Platform", "HikerBest menyediakan informasi gunung Jawa Barat, pemesanan tiket, cuaca berdasarkan data BMKG, peta offline, checklist kesiapan, ulasan pendaki, dan sertifikat digital."],
  ["Pasal 3", "Pendaftaran dan Akun", "Data akun harus asli dan akurat. Satu orang satu akun. Kamu bertanggung jawab atas kerahasiaan kata sandi. Memindahtangankan akun dilarang."],
  ["Pasal 4", "Pemesanan Tiket", "Booking terdiri dari empat langkah: pilih gunung dan jenis pendakian (tektok atau camp), lengkapi checklist peralatan wajib, isi data pendaki dan kontak darurat, lalu pilih pembayaran. Semua item wajib pada checklist harus dicentang sebelum booking dapat dikirim. Booking berstatus menunggu sampai admin menyetujui atau menolaknya."],
  ["Pasal 5", "Pembatalan dan Perubahan", "Booking yang masih menunggu dapat dibatalkan dari halaman detail booking. Penutupan jalur karena cuaca ekstrem, status vulkanik, atau kebijakan taman nasional mengikuti keputusan otoritas dan dapat memengaruhi jadwal."],
  ["Pasal 6", "Keselamatan Pendakian", "Informasi cuaca dan jalur bersifat referensi dan dapat berubah. Keputusan mendaki adalah tanggung jawab pribadi. Selalu lapor ke pos pendakian, ikuti arahan petugas, dan jangan mendaki saat cuaca berstatus waspada."],
  ["Pasal 7", "Peta Offline", "Peta offline tersedia setelah booking disetujui, bila admin telah mengunggahnya untuk gunung tersebut. Peta adalah alat bantu dan tidak menggantikan pemandu atau rambu di lapangan."],
  ["Pasal 8", "Sertifikat Digital Summit", "Sertifikat terbit setelah admin memverifikasi dua foto bukti pendakian, yaitu foto puncak dan foto aktivitas. Pemalsuan bukti berakibat sertifikat dicabut dan akun dapat dihapus."],
  ["Pasal 9", "Konten dan Ulasan", "Ulasan harus jujur dan berdasarkan pendakian yang benar-benar kamu lakukan. Konten yang mengandung ujaran kebencian, hoaks jalur, atau promosi tidak relevan dapat disembunyikan atau dihapus admin."],
  ["Pasal 10", "Privasi dan Data", "NIK, kontak darurat, dan catatan medis hanya dipakai untuk keselamatan, administrasi izin pendakian, dan penanganan darurat. HikerBest tidak menjual data pribadi ke pihak ketiga."],
  ["Pasal 11", "Pembatasan Tanggung Jawab", "Sejauh diizinkan hukum, HikerBest tidak bertanggung jawab atas cedera, kehilangan, atau kerugian akibat aktivitas pendakian maupun akurasi data pihak ketiga seperti BMKG."],
  ["Pasal 12", "Perubahan dan Hukum", "Ketentuan dapat diperbarui sewaktu-waktu demi keselamatan pendaki. Seluruh ketentuan tunduk pada hukum Republik Indonesia."],
];

const chip = (t: Tone) => `hb-tone-${t} hb-chip flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl`;

export default function SyaratPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <header className="hb-card p-8 text-center">
        <span className="hb-tone-emerald hb-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"><Scale className="h-3.5 w-3.5" /> Dokumen Resmi</span>
        <h1 className="mt-3 text-3xl font-black sm:text-5xl">Syarat dan <span className="text-[var(--hb-accent)]">Ketentuan</span></h1>
        <p className="hb-mute mx-auto mt-3 max-w-2xl text-sm sm:text-base">Aturan pendakian, daftar peralatan wajib, dan ketentuan penggunaan layanan HikerBest. Baca sebelum memesan tiket.</p>
        <nav className="mt-5 flex flex-wrap justify-center gap-2 text-xs font-bold" aria-label="Isi halaman">
          <a href="#aturan" className="hb-tone-amber hb-chip rounded-full px-4 py-2">Aturan pendakian</a>
          <a href="#peralatan" className="hb-tone-teal hb-chip rounded-full px-4 py-2">Peralatan wajib</a>
          <a href="#pasal" className="hb-tone-sky hb-chip rounded-full px-4 py-2">Pasal 1 sampai 12</a>
        </nav>
      </header>

      <section id="aturan" className="scroll-mt-28 space-y-4">
        <div><h2 className="text-2xl font-black sm:text-3xl">Aturan pendakian</h2><p className="hb-mute text-sm">Berlaku untuk semua pendaki di seluruh gunung yang terdaftar di HikerBest.</p></div>
        <div data-stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {RULES.map((r) => (
            <article key={r.title} className="hb-card flex gap-4 p-5">
              <span className={chip(r.tone)}><r.icon className="h-5 w-5" /></span>
              <div><h3 className="font-extrabold">{r.title}</h3><p className="hb-mute mt-1 text-sm leading-relaxed">{r.text}</p></div>
            </article>
          ))}
        </div>
        <div className="hb-tone-rose hb-chip flex items-start gap-3 rounded-3xl p-5">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm font-semibold leading-relaxed">Penegasan: pendaki yang tidak membawa peralatan wajib, tidak punya booking yang disetujui, atau melanggar larangan keras dapat dihentikan petugas dan dikeluarkan dari pendakian tanpa pengembalian biaya tiket.</p>
        </div>
      </section>

      <section id="peralatan" className="scroll-mt-28 space-y-4">
        <div><h2 className="text-2xl font-black sm:text-3xl">Peralatan wajib</h2><p className="hb-mute text-sm">Item wajib pada checklist harus dicentang di langkah 2 booking. Daftar di bawah menjadi acuan petugas pos.</p></div>
        <div data-stagger className="grid gap-4 lg:grid-cols-2">
          <article className="hb-card p-5 sm:p-6">
            <div className="mb-3 flex items-center gap-3"><span className={chip("emerald")}><Backpack className="h-5 w-5" /></span><div><h3 className="font-extrabold">Semua pendaki (tektok dan camp)</h3><p className="hb-mute text-xs">Wajib dibawa setiap orang</p></div></div>
            <ul className="space-y-2 text-sm">{ALL_GEAR.map((g) => <li key={g} className="flex gap-2.5"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />{g}</li>)}</ul>
          </article>
          <article className="hb-card p-5 sm:p-6">
            <div className="mb-3 flex items-center gap-3"><span className={chip("amber")}><Tent className="h-5 w-5" /></span><div><h3 className="font-extrabold">Tambahan untuk camp</h3><p className="hb-mute text-xs">Wajib bila menginap di gunung</p></div></div>
            <ul className="space-y-2 text-sm">{CAMP_GEAR.map((g) => <li key={g} className="flex gap-2.5"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" />{g}</li>)}</ul>
            <p className="hb-mute mt-4 rounded-2xl bg-[var(--t-bg)] p-3 text-xs hb-tone-amber">Pendakian tektok tidak boleh bermalam di gunung. Peserta tektok wajib turun sebelum gelap.</p>
          </article>
        </div>
      </section>

      <section id="pasal" className="scroll-mt-28 space-y-4">
        <div><h2 className="text-2xl font-black sm:text-3xl">Ketentuan layanan</h2><p className="hb-mute text-sm">Pasal 1 sampai Pasal 12.</p></div>
        <div data-stagger className="grid gap-4 md:grid-cols-2">
          {PASALS.map(([num, title, desc]) => (
            <article key={num} className="hb-card p-5 sm:p-6">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--hb-accent)]">{num}</span>
              <h3 className="mt-1 text-lg font-extrabold">{title}</h3>
              <p className="hb-mute mt-2 text-sm leading-relaxed">{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="hb-card flex flex-col items-center gap-3 p-6 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-3"><span className={chip("violet")}><FileBadge2 className="h-5 w-5" /></span><p className="text-sm font-semibold">Sudah paham dan siap mendaki? Daftar lalu pilih gunung tujuanmu.</p></div>
        <div className="flex gap-2"><Link href="/registrasi" className="btn rounded-full border-none bg-emerald-700 text-white hover:bg-emerald-600">Daftar gratis</Link><Link href="/destinasi" className="btn rounded-full border border-slate-300 bg-white/60 text-slate-800">Lihat destinasi</Link></div>
      </footer>
    </div>
  );
}