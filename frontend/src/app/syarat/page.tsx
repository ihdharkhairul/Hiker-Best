const PASALS = [
  ["Pasal 1", "Penerimaan Ketentuan", "Dengan mendaftar dan menggunakan HikerBest, pendaki menyetujui seluruh aturan operasional dan keselamatan."],
  ["Pasal 2", "Layanan Platform", "HikerBest menyediakan informasi gunung Jawa Barat, kuota booking, cuaca harian, checklist kesiapan, dan sertifikat digital."],
  ["Pasal 3", "Pendaftaran & Akun", "Data akun wajib asli sesuai identitas resmi (KTP/SIM) untuk keperluan verifikasi pos pendakian."],
  ["Pasal 4", "Aturan Penggunaan", "Dilarang membuat api unggun sembarangan, merusak vegetasi, atau meninggalkan sampah di jalur pendakian."],
  ["Pasal 5", "Keselamatan Pendakian", "Pendaki wajib dalam kondisi sehat dan melengkapi peralatan standar sesuai jenis pendakian Tektok maupun Camp."],
  ["Pasal 6", "Konten & Hak Cipta", "Seluruh materi foto, video, dan panduan di platform ini dilindungi untuk penggunaan komunitas HikerBest."],
  ["Pasal 7", "Privasi & Data Pengguna", "Data NIK dan kontak darurat digunakan khusus untuk keselamatan SAR dan administrasi izin pendakian."],
  ["Pasal 8", "Sertifikat Digital Summit", "Sertifikat diterbitkan setelah admin memverifikasi 2 foto bukti pendakian (foto puncak dan foto aktivitas)."],
  ["Pasal 9", "Pembatasan Tanggung Jawab", "Penutupan jalur mendadak akibat cuaca ekstrem atau status vulkanik mengikuti otoritas taman nasional terkait."],
  ["Pasal 10", "Perubahan Ketentuan", "Syarat & ketentuan dapat diperbarui sewaktu-waktu demi peningkatan keselamatan pendaki."],
  ["Pasal 11", "Hukum yang Berlaku", "Seluruh ketentuan tunduk pada peraturan perundang-undangan yang berlaku di Republik Indonesia."],
  ["Pasal 12", "Hubungi Kami", "Pertanyaan atau laporan darurat dapat disampaikan melalui pusat bantuan resmi HikerBest."],
];

export default function SyaratPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-8">
      <div className="liquid-glass rounded-3xl p-8 text-center">
        <span className="badge badge-soft badge-success font-bold mb-2">Dokumen Resmi</span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900">Syarat & <span className="text-emerald-600">Ketentuan</span></h1>
        <p className="mt-2 text-sm text-slate-600">Pedoman keselamatan dan penggunaan layanan HikerBest (Pasal 1 – Pasal 12).</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PASALS.map(([num, title, desc]) => (
          <div key={num} className="rounded-3xl bg-white border border-slate-200 p-6 shadow-xs">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">{num}</span>
            <h2 className="text-lg font-extrabold text-slate-900 mt-1">{title}</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}