import 'package:flutter/material.dart';
import 'hb_palette.dart';

enum HbThemeMode {
  light('Terang', Icons.light_mode_outlined),
  dark('Gelap', Icons.dark_mode_outlined),
  color('Warna', Icons.palette_outlined);

  const HbThemeMode(this.label, this.icon);
  final String label;
  final IconData icon;

  HbPalette get palette => switch (this) {
        HbThemeMode.light => HbPalette.light,
        HbThemeMode.dark => HbPalette.dark,
        HbThemeMode.color => HbPalette.color,
      };
}

class AppTheme {
  AppTheme._();

  static ThemeData build(HbThemeMode mode) {
    final p = mode.palette;
    final dark = mode == HbThemeMode.dark;
    final scheme = ColorScheme(
      brightness: dark ? Brightness.dark : Brightness.light,
      primary: p.forest, onPrimary: dark ? p.paper : Colors.white,
      secondary: p.trail, onSecondary: p.onTrail,
      error: p.danger, onError: dark ? p.paper : Colors.white,
      surface: p.surface, onSurface: p.ink,
      surfaceContainerHighest: p.surface2, onSurfaceVariant: p.mute,
      outline: p.line, outlineVariant: p.line,
      primaryContainer: p.surface2, onPrimaryContainer: p.forest,
    );
    const r = 10.0;
    final shape = RoundedRectangleBorder(borderRadius: BorderRadius.circular(r));
    return ThemeData(
      useMaterial3: true,
      fontFamily: kSans,
      colorScheme: scheme,
      scaffoldBackgroundColor: p.paper,
      extensions: [p],
      appBarTheme: AppBarTheme(
        backgroundColor: p.paper, foregroundColor: p.ink, elevation: 0, scrolledUnderElevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(color: p.ink, fontSize: 20, fontWeight: FontWeight.w800, fontFamily: kDisplay),
      ),
      cardTheme: CardThemeData(
        color: p.surface, elevation: 0, margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14), side: BorderSide(color: p.line)),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: p.trail, foregroundColor: p.onTrail, minimumSize: const Size(64, 48),
          shape: shape, textStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: p.ink, minimumSize: const Size(64, 48), shape: shape,
          side: BorderSide(color: p.line), textStyle: const TextStyle(fontWeight: FontWeight.w700),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(foregroundColor: p.forest, textStyle: const TextStyle(fontWeight: FontWeight.w700)),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true, fillColor: p.surface,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(r), borderSide: BorderSide(color: p.line)),
        enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(r), borderSide: BorderSide(color: p.line)),
        focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(r), borderSide: BorderSide(color: p.trail, width: 2)),
        errorBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(r), borderSide: BorderSide(color: p.danger)),
        focusedErrorBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(r), borderSide: BorderSide(color: p.danger, width: 2)),
        labelStyle: TextStyle(color: p.mute),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: p.surface, indicatorColor: p.surface2, height: 68,
        iconTheme: WidgetStateProperty.resolveWith((s) =>
            IconThemeData(color: s.contains(WidgetState.selected) ? p.trail : p.mute)),
        labelTextStyle: WidgetStateProperty.resolveWith((s) => TextStyle(
            fontSize: 12, fontWeight: FontWeight.w700,
            color: s.contains(WidgetState.selected) ? p.ink : p.mute)),
      ),
      chipTheme: ChipThemeData(
        backgroundColor: p.surface2, side: BorderSide(color: p.line),
        labelStyle: TextStyle(color: p.ink, fontWeight: FontWeight.w600),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
      ),
      dividerTheme: DividerThemeData(color: p.line, space: 1),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating, backgroundColor: p.ink,
        contentTextStyle: TextStyle(color: p.paper), shape: shape,
      ),
      progressIndicatorTheme: ProgressIndicatorThemeData(color: p.trail),
      textTheme: ThemeData(brightness: scheme.brightness).textTheme.apply(fontFamily: kSans, bodyColor: p.ink, displayColor: p.ink).copyWith(
        headlineLarge: TextStyle(fontFamily: kDisplay, fontWeight: FontWeight.w800, color: p.ink),
        headlineMedium: TextStyle(fontFamily: kDisplay, fontWeight: FontWeight.w800, color: p.ink),
        headlineSmall: TextStyle(fontFamily: kDisplay, fontWeight: FontWeight.w800, color: p.ink),
        titleLarge: TextStyle(fontFamily: kDisplay, fontWeight: FontWeight.w800, color: p.ink),
      ),
      pageTransitionsTheme: const PageTransitionsTheme(builders: {
        TargetPlatform.android: FadeForwardsPageTransitionsBuilder(),
      }),
    );
  }
}
