import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/core/theme/app_theme.dart';
import 'package:hikerbest_mobile/shared/widgets/connectivity_banner.dart';
import 'package:hikerbest_mobile/shared/widgets/hb_feedback.dart';

void main() {
  // Regresi: toast berada di atas Navigator (builder MaterialApp), jadi tidak boleh memakai Tooltip/Overlay
  // atau widget yang butuh Material; dulu ini menampilkan kotak error merah.
  testWidgets('toast tampil di atas Navigator tanpa error', (t) async {
    await t.pumpWidget(ProviderScope(
      child: MaterialApp(
        theme: AppTheme.build(HbThemeMode.light),
        builder: (context, child) => ConnectivityBanner(child: child ?? const SizedBox.shrink()),
        home: const Scaffold(body: Text('halaman')),
      ),
    ));
    toastInfo('Tema Gelap aktif');
    toastError('Gagal');
    toastSuccess('Berhasil');
    await t.pump(const Duration(milliseconds: 500));
    expect(find.text('Tema Gelap aktif'), findsOneWidget);
    expect(find.text('Berhasil'), findsOneWidget);
    expect(t.takeException(), isNull);
    await t.tap(find.byIcon(Icons.close).first);
    await t.pump(const Duration(milliseconds: 100));
    expect(t.takeException(), isNull);
    await t.pump(const Duration(seconds: 8));
  });
}
