import 'package:intl/date_symbol_data_local.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/core/theme/app_theme.dart';
import 'package:hikerbest_mobile/features/auth/data/hb_user.dart';
import 'package:hikerbest_mobile/features/auth/presentation/auth_controller.dart';
import 'package:hikerbest_mobile/features/booking/presentation/booking_wizard_screen.dart';
import 'package:hikerbest_mobile/features/checklist/data/checklist_repository.dart';
import 'package:hikerbest_mobile/features/destinations/data/destination_repository.dart';
import 'package:hikerbest_mobile/features/destinations/data/mountain.dart';

class _FakeAuth extends AuthController {
  @override
  AuthState build() => const AuthState(AuthStatus.signedIn,
      user: HbUser(id: 1, name: 'Budi Santoso', username: 'budi', email: 'b@x.id', role: 'user', phone: '0812'));
}

const _gede = Mountain(
  id: 1, name: 'Gunung Gede', slug: 'gede', location: 'Cianjur', city: 'Cianjur', altitude: 2958, difficulty: 'Sedang',
  ticketPrice: 30000, quota: 100, status: 'open', ratingAvg: 0, ratingCount: 0, trails: ['Putri'], hasOfflineMap: false,
);

void main() {
  setUpAll(() => initializeDateFormatting('id_ID'));
  testWidgets('wizard: langkah 1 sampai 3 di layar 360x640, jumlah form anggota mengikuti peserta', (t) async {
    t.view.physicalSize = const Size(360 * 3, 640 * 3);
    t.view.devicePixelRatio = 3;
    addTearDown(t.view.reset);

    await t.pumpWidget(ProviderScope(
      overrides: [
        authControllerProvider.overrideWith(_FakeAuth.new),
        allMountainsProvider.overrideWith((_) async => [_gede]),
        checklistForTypeProvider.overrideWith((ref, type) async => const [
              ChecklistItemModel(id: 5, item: 'Senter', required: true, group: 'Tektok'),
              ChecklistItemModel(id: 6, item: 'Kamera', required: false, group: 'Tektok'),
            ]),
      ],
      child: MaterialApp(theme: AppTheme.build(HbThemeMode.light), home: const BookingWizardScreen(presetSlug: 'gede')),
    ));
    await t.pumpAndSettle();

    FilledButton next() => t.widget<FilledButton>(find.widgetWithText(FilledButton, 'Lanjut'));
    // Gunung dari preset terpilih, tetapi tanggal belum diisi.
    expect(find.text('Gunung Gede'), findsOneWidget);
    expect(next().onPressed, isNull);

    await t.scrollUntilVisible(find.text('Pilih tanggal'), 200, scrollable: find.byType(Scrollable).last);
    await t.tap(find.text('Pilih tanggal').first);
    await t.pumpAndSettle();
    await t.tap(find.text('OK'));
    await t.pumpAndSettle();
    expect(next().onPressed, isNotNull);

    // 3 peserta = 2 anggota
    await t.tap(find.byTooltip('Tambah peserta'));
    await t.tap(find.byTooltip('Tambah peserta'));
    await t.pump();
    expect(find.text('3'), findsWidgets);

    await t.tap(find.text('Lanjut'));
    await t.pumpAndSettle();
    // Langkah 2: item wajib belum dicentang
    expect(find.text('1 item wajib belum dicentang.'), findsOneWidget);
    expect(next().onPressed, isNull);
    await t.tap(find.text('Senter'));
    await t.pumpAndSettle();
    expect(next().onPressed, isNotNull);

    await t.tap(find.text('Lanjut'));
    await t.pumpAndSettle();
    // Langkah 3: ketua + 2 anggota, belum lengkap
    expect(find.text('Data ketua (peserta 1)'), findsOneWidget);
    await t.scrollUntilVisible(find.text('Peserta 2'), 600, scrollable: find.byType(Scrollable).first);
    expect(find.text('Peserta 2'), findsOneWidget);
    await t.scrollUntilVisible(find.text('Peserta 3'), 300, scrollable: find.byType(Scrollable).first);
    expect(find.text('Peserta 3'), findsOneWidget);
    expect(next, isA<Function>());
    expect(t.takeException(), isNull);
  });
}
