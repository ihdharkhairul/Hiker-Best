import 'package:flutter/material.dart';

/// Token warna HikerBest (sama dengan frontend/src/app/hikerbest-tokens.css dan hikerbest-ui.css).
class HbPalette extends ThemeExtension<HbPalette> {
  const HbPalette({
    required this.paper, required this.surface, required this.surface2, required this.ink,
    required this.mute, required this.line, required this.forest, required this.trail,
    required this.onTrail, required this.ok, required this.warn, required this.danger,
    required this.info, required this.plum, required this.tinted, required this.isDark,
    required this.glass, required this.glassBorder, required this.blobs, this.paperGradient,
  });

  final Color paper, surface, surface2, ink, mute, line, forest, trail, onTrail;
  final Color ok, warn, danger, info, plum;

  /// true hanya di tema Warna: ikon dan chip memakai warna nada.
  final bool tinted;
  final bool isDark;

  /// Gradien kaca cair untuk header dan dock (3 warna), warna tepinya, dan warna blob yang mengalir.
  final List<Color> glass;
  final Color glassBorder;
  final List<Color> blobs;

  /// Latar halaman berupa gradien (hanya tema Warna).
  final List<Color>? paperGradient;

  static const light = HbPalette(
    paper: Color(0xFFF4F1E8), surface: Color(0xFFFFFDF7), surface2: Color(0xFFECE7DA),
    ink: Color(0xFF1C2A22), mute: Color(0xFF5B6B60), line: Color(0xFFD9D3C2),
    forest: Color(0xFF1F4D3A), trail: Color(0xFFB93D0B), onTrail: Color(0xFFFFFFFF),
    ok: Color(0xFF1F6B45), warn: Color(0xFF8A5300), danger: Color(0xFFB42318),
    info: Color(0xFF2A6585), plum: Color(0xFF5B4B8A), tinted: false, isDark: false,
    glass: [Color(0xC7D1FAE5), Color(0xA8E0F2FE), Color(0x8CFFFFFF)],
    glassBorder: Color(0x4D10B981),
    blobs: [Color(0x6134D399), Color(0x4D38BDF8), Color(0x61BEF264)],
  );

  static const dark = HbPalette(
    paper: Color(0xFF0F1A15), surface: Color(0xFF16241D), surface2: Color(0xFF1E2F26),
    ink: Color(0xFFE8E4D8), mute: Color(0xFF9AA89E), line: Color(0xFF2A3A31),
    forest: Color(0xFF8CC9A4), trail: Color(0xFFFB923C), onTrail: Color(0xFF1A0E05),
    ok: Color(0xFF8CC9A4), warn: Color(0xFFE8B864), danger: Color(0xFFF2998F),
    info: Color(0xFF8EC5E0), plum: Color(0xFFC3B5E8), tinted: false, isDark: true,
    glass: [Color(0xDB062C21), Color(0xC7072028), Color(0xC7072028)],
    glassBorder: Color(0x6134D399),
    blobs: [Color(0x3834D399), Color(0x2E38BDF8), Color(0x2EBEF264)],
  );

  static const color = HbPalette(
    paper: Color(0xFFEEF2E4), surface: Color(0xFFFFFDF7), surface2: Color(0xFFDDF3E6),
    ink: Color(0xFF1C2A22), mute: Color(0xFF4F5F54), line: Color(0xFFBADFCB),
    forest: Color(0xFF1F4D3A), trail: Color(0xFF7C3AED), onTrail: Color(0xFFFFFFFF),
    ok: Color(0xFF2F6B3E), warn: Color(0xFF8A5300), danger: Color(0xFFA3311F),
    info: Color(0xFF1F6185), plum: Color(0xFF6D3FC0), tinted: true, isDark: false,
    glass: [Color(0xC734D399), Color(0xAD38BDF8), Color(0xA8C084FC)],
    glassBorder: Color(0xF2FFFFFF),
    blobs: [Color(0x6634D399), Color(0x5238BDF8), Color(0x66C084FC)],
    paperGradient: [Color(0xFFC7F9E0), Color(0xFFCDEFFD), Color(0xFFE9DCFF), Color(0xFFFDE9C4)],
  );

  @override
  HbPalette copyWith() => this;

  @override
  HbPalette lerp(ThemeExtension<HbPalette>? other, double t) => t < 0.5 ? this : (other as HbPalette? ?? this);
}

extension HbPaletteContext on BuildContext {
  HbPalette get hb => Theme.of(this).extension<HbPalette>() ?? HbPalette.light;
}

/// Nama keluarga font: Outfit untuk teks, Montserrat untuk judul (sama dengan web).
const kSans = 'Outfit';
const kDisplay = 'Montserrat';
