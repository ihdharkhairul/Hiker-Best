import 'package:flutter/material.dart';

/// Pola kontur peta (sama dengan latar web) untuk ditaruh di BoxDecoration latar halaman.
/// Garis hijau di tema terang/warna, garis krem di tema gelap. Ubin 1400x900 px digambar pada 700x450 dp.
DecorationImage hbContour(BuildContext context) {
  final dark = Theme.of(context).brightness == Brightness.dark;
  return DecorationImage(
    image: AssetImage(dark ? 'assets/images/contour_dark.png' : 'assets/images/contour_light.png'),
    repeat: ImageRepeat.repeat,
    alignment: Alignment.topLeft,
    scale: 2,
    filterQuality: FilterQuality.medium,
    // Pola dibuat lebih samar agar tidak mengganggu isi.
    colorFilter: const ColorFilter.mode(Color(0x99FFFFFF), BlendMode.modulate),
  );
}
