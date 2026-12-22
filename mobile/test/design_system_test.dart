import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/core/network/api_exception.dart';
import 'package:hikerbest_mobile/core/theme/app_theme.dart';
import 'package:hikerbest_mobile/core/theme/hb_palette.dart';
import 'package:hikerbest_mobile/shared/widgets/hb_button.dart';
import 'package:hikerbest_mobile/shared/widgets/logo_mark.dart';
import 'package:hikerbest_mobile/shared/widgets/state_views.dart';
import 'package:hikerbest_mobile/shared/widgets/status_chip.dart';

Widget _wrap(Widget w, HbThemeMode m, {Size size = const Size(360, 640)}) => MaterialApp(
      theme: AppTheme.build(m),
      home: MediaQuery(
        data: MediaQueryData(size: size),
        child: Scaffold(body: SingleChildScrollView(child: w)),
      ),
    );

void main() {
  for (final m in HbThemeMode.values) {
    testWidgets('komponen tampil di tema ${m.label} layar kecil tanpa overflow', (t) async {
      await t.pumpWidget(_wrap(
        const Column(children: [
          LogoMark(), StatusChip('Menunggu', tone: StatusTone.warn),
          HbButton(label: 'Masuk'),
          SizedBox(height: 300, child: EmptyState(icon: Icons.inbox, title: 'Belum ada data', message: 'Coba lagi nanti')),
        ]),
        m,
      ));
      expect(t.takeException(), isNull);
      expect(find.text('Masuk'), findsOneWidget);
      final ctx = t.element(find.byType(LogoMark));
      expect(ctx.hb.tinted, m == HbThemeMode.color);
    });
  }

  testWidgets('ErrorState jaringan menampilkan pesan dan tombol coba lagi', (t) async {
    var n = 0;
    await t.pumpWidget(_wrap(
      SizedBox(height: 400, child: ErrorState(error: ApiException(ApiErrorKind.network, 'Tidak bisa terhubung.'), onRetry: () => n++)),
      HbThemeMode.dark,
    ));
    expect(find.text('Tidak ada koneksi'), findsOneWidget);
    await t.tap(find.text('Coba lagi'));
    expect(n, 1);
  });

  testWidgets('HbButton loading menonaktifkan tombol', (t) async {
    var n = 0;
    await t.pumpWidget(_wrap(HbButton(label: 'Simpan', loading: true, onPressed: () => n++), HbThemeMode.light));
    await t.tap(find.byType(FilledButton));
    expect(n, 0);
  });
}
