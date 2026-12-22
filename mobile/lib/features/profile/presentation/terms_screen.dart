import 'package:flutter/material.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../shared/widgets/hb_card.dart';

/// Isi sama dengan halaman /syarat di web (dokumen statis, bukan fitur baru).
const _rules = [
  (Icons.badge_outlined, 'Identitas asli', 'Wajib membawa KTP atau identitas resmi yang sama dengan data booking. Petugas pos berhak menolak pendaki yang datanya tidak cocok.'),
  (Icons.event_available_outlined, 'Booking dan kuota', 'Setiap pendaki harus punya booking yang disetujui admin. Tanpa kode booking, pendaki tidak boleh naik. Kuota harian mengikuti ketetapan pengelola gunung.'),
  (Icons.delete_outline, 'Bawa turun sampah', 'Semua sampah dibawa turun, termasuk sisa makanan dan tisu. Dilarang membuang atau membakar sampah di jalur dan area camp.'),
  (Icons.eco_outlined, 'Jaga alam', 'Tidak memetik tanaman, mengambil satwa, mencoret batu, atau membuat jalur baru. Tetap di jalur resmi, terutama di area konservasi.'),
  (Icons.block, 'Larangan keras', 'Dilarang membawa minuman keras, narkotika, senjata tajam, dan membuat api unggun sembarangan. Pelanggar dikeluarkan dari pendakian dan dapat diblokir dari HikerBest.'),
  (Icons.favorite_border, 'Kondisi sehat', 'Pendaki wajib sehat. Isi catatan medis dengan jujur saat booking. Anak di bawah 12 tahun wajib didampingi orang dewasa berpengalaman.'),
];

const _pasals = [
  ('Pasal 1', 'Penerimaan Ketentuan', 'Dengan mendaftar dan memakai HikerBest, kamu menyetujui seluruh syarat dan ketentuan ini. Bila tidak setuju, hentikan penggunaan platform.'),
  ('Pasal 2', 'Layanan Platform', 'HikerBest menyediakan informasi gunung Jawa Barat, pemesanan tiket, cuaca berdasarkan data BMKG, peta offline, checklist kesiapan, ulasan pendaki, dan sertifikat digital.'),
  ('Pasal 3', 'Pendaftaran dan Akun', 'Data akun harus asli dan akurat. Satu orang satu akun. Kamu bertanggung jawab atas kerahasiaan kata sandi. Memindahtangankan akun dilarang.'),
  ('Pasal 4', 'Pemesanan Tiket', 'Booking terdiri dari empat langkah: pilih gunung dan jenis pendakian (tektok atau camp), lengkapi checklist peralatan wajib, isi data pendaki dan kontak darurat, lalu pilih pembayaran. Semua item wajib pada checklist harus dicentang sebelum booking dapat dikirim. Booking berstatus menunggu sampai admin menyetujui atau menolaknya.'),
  ('Pasal 5', 'Pembatalan dan Perubahan', 'Booking yang masih menunggu dapat dibatalkan dari halaman detail booking. Penutupan jalur karena cuaca ekstrem, status vulkanik, atau kebijakan taman nasional mengikuti keputusan otoritas dan dapat memengaruhi jadwal.'),
  ('Pasal 6', 'Keselamatan Pendakian', 'Informasi cuaca dan jalur bersifat referensi dan dapat berubah. Keputusan mendaki adalah tanggung jawab pribadi. Selalu lapor ke pos pendakian, ikuti arahan petugas, dan jangan mendaki saat cuaca berstatus waspada.'),
  ('Pasal 7', 'Peta Offline', 'Peta offline tersedia setelah booking disetujui, bila admin telah mengunggahnya untuk gunung tersebut. Peta adalah alat bantu dan tidak menggantikan pemandu atau rambu di lapangan.'),
  ('Pasal 8', 'Sertifikat Digital Summit', 'Sertifikat terbit setelah admin memverifikasi dua foto bukti pendakian, yaitu foto puncak dan foto aktivitas. Pemalsuan bukti berakibat sertifikat dicabut dan akun dapat dihapus.'),
  ('Pasal 9', 'Konten dan Ulasan', 'Ulasan harus jujur dan berdasarkan pendakian yang benar-benar kamu lakukan. Konten yang mengandung ujaran kebencian, hoaks jalur, atau promosi tidak relevan dapat disembunyikan atau dihapus admin.'),
  ('Pasal 10', 'Privasi dan Data', 'NIK, kontak darurat, dan catatan medis hanya dipakai untuk keselamatan, administrasi izin pendakian, dan penanganan darurat. HikerBest tidak menjual data pribadi ke pihak ketiga.'),
  ('Pasal 11', 'Pembatasan Tanggung Jawab', 'Sejauh diizinkan hukum, HikerBest tidak bertanggung jawab atas cedera, kehilangan, atau kerugian akibat aktivitas pendakian maupun akurasi data pihak ketiga seperti BMKG.'),
  ('Pasal 12', 'Perubahan dan Hukum', 'Ketentuan dapat diperbarui sewaktu-waktu demi keselamatan pendaki. Seluruh ketentuan tunduk pada hukum Republik Indonesia.'),
];

class TermsScreen extends StatelessWidget {
  const TermsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return Scaffold(
      appBar: AppBar(title: const Text('Syarat dan Ketentuan')),
      body: ListView(padding: const EdgeInsets.all(16), children: [
        for (final (icon, title, text) in _rules)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: HbCard(child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              HbIconTile(icon, size: 40),
              const SizedBox(width: 12),
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
                const SizedBox(height: 2),
                Text(text, style: TextStyle(color: p.mute, height: 1.4)),
              ])),
            ])),
          ),
        const SizedBox(height: 8),
        for (final (no, title, text) in _pasals)
          Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('$no · $title', style: const TextStyle(fontWeight: FontWeight.w800)),
              const SizedBox(height: 2),
              Text(text, style: const TextStyle(height: 1.5)),
            ]),
          ),
      ]),
    );
  }
}
