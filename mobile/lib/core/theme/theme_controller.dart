import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'app_theme.dart';

const _key = 'hb_theme';

/// Pilihan tema disimpan lokal supaya bertahan setelah aplikasi ditutup.
class ThemeController extends Notifier<HbThemeMode> {
  @override
  HbThemeMode build() {
    _load();
    return HbThemeMode.light;
  }

  Future<void> _load() async {
    final saved = (await SharedPreferences.getInstance()).getString(_key);
    final m = HbThemeMode.values.where((e) => e.name == saved);
    if (m.isNotEmpty) state = m.first;
  }

  Future<void> set(HbThemeMode m) async {
    state = m;
    (await SharedPreferences.getInstance()).setString(_key, m.name);
  }
}

final themeControllerProvider = NotifierProvider<ThemeController, HbThemeMode>(ThemeController.new);
