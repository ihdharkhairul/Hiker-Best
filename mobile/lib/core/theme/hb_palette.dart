import 'package:flutter/material.dart';

/// Token warna HikerBest (sama dengan frontend/src/app/hikerbest-tokens.css).
class HbPalette extends ThemeExtension<HbPalette> {
  const HbPalette({
    required this.paper, required this.surface, required this.surface2, required this.ink,
    required this.mute, required this.line, required this.forest, required this.trail,
    required this.onTrail, required this.ok, required this.warn, required this.danger,
    required this.info, required this.tinted,
  });

  final Color paper, surface, surface2, ink, mute, line, forest, trail, onTrail;
  final Color ok, warn, danger, info;

  /// true hanya di tema Warna: ikon dan chip memakai warna nada.
  final bool tinted;

  static const light = HbPalette(
    paper: Color(0xFFF4F1E8), surface: Color(0xFFFFFDF7), surface2: Color(0xFFECE7DA),
    ink: Color(0xFF1C2A22), mute: Color(0xFF5B6B60), line: Color(0xFFD9D3C2),
    forest: Color(0xFF1F4D3A), trail: Color(0xFFB93D0B), onTrail: Color(0xFFFFFFFF),
    ok: Color(0xFF1F6B45), warn: Color(0xFF8A5300), danger: Color(0xFFB42318),
    info: Color(0xFF2A6585), tinted: false,
  );

  static const dark = HbPalette(
    paper: Color(0xFF0F1A15), surface: Color(0xFF16241D), surface2: Color(0xFF1E2F26),
    ink: Color(0xFFE8E4D8), mute: Color(0xFF9AA89E), line: Color(0xFF2A3A31),
    forest: Color(0xFF8CC9A4), trail: Color(0xFFFB923C), onTrail: Color(0xFF1A0E05),
    ok: Color(0xFF8CC9A4), warn: Color(0xFFE8B864), danger: Color(0xFFF2998F),
    info: Color(0xFF8EC5E0), tinted: false,
  );

  static const color = HbPalette(
    paper: Color(0xFFEEF2E4), surface: Color(0xFFFFFDF7), surface2: Color(0xFFE3EAD3),
    ink: Color(0xFF1C2A22), mute: Color(0xFF4F5F54), line: Color(0xFFCFD6BE),
    forest: Color(0xFF1F4D3A), trail: Color(0xFFB93D0B), onTrail: Color(0xFFFFFFFF),
    ok: Color(0xFF2F6B3E), warn: Color(0xFF8A5300), danger: Color(0xFFA3311F),
    info: Color(0xFF1F6185), tinted: true,
  );

  @override
  HbPalette copyWith() => this;

  @override
  HbPalette lerp(ThemeExtension<HbPalette>? other, double t) => t < 0.5 ? this : (other as HbPalette? ?? this);
}

extension HbPaletteContext on BuildContext {
  HbPalette get hb => Theme.of(this).extension<HbPalette>() ?? HbPalette.light;
}
