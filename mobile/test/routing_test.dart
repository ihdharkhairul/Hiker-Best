import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/core/routing/app_router.dart';
import 'package:hikerbest_mobile/features/auth/data/hb_user.dart';
import 'package:hikerbest_mobile/features/auth/presentation/auth_controller.dart';
import 'package:hikerbest_mobile/features/home/presentation/splash_screen.dart';

class _SignedIn extends AuthController {
  @override
  AuthState build() => const AuthState(AuthStatus.signedIn,
      user: HbUser(id: 1, name: 'Budi', username: 'budi', email: 'b@x.id', role: 'user', phone: '0812'));
}

void main() {
  // Pembuka aplikasi menahan router di /splash; tes rute melewatinya.
  setUpAll(() => introDone.value = true);

  // Setiap alamat yang dipakai dock, menu, dan tautan antarlayar harus berakhir di alamat yang sama
  // (regresi: redirect di rute induk /persiapan pernah melempar semua anaknya ke cuaca).
  const paths = [
    '/beranda', '/destinasi', '/destinasi/gede', '/booking', '/booking/3', '/booking/3/bukti', '/pesan',
    '/persiapan/cuaca', '/persiapan/cuaca/gede', '/persiapan/peta', '/persiapan/peta-offline',
    '/persiapan/checklist', '/persiapan/peralatan', '/persiapan/tips', '/persiapan/tips/aman',
    '/akun', '/akun/riwayat', '/akun/sertifikat', '/akun/sertifikat/2', '/akun/reward', '/akun/ulasan',
    '/akun/profil', '/akun/sandi', '/akun/syarat',
  ];

  for (final p in paths) {
    testWidgets('rute $p tidak dialihkan ke tempat lain', (t) async {
      t.view.physicalSize = const Size(1080, 2400);
      t.view.devicePixelRatio = 3;
      addTearDown(t.view.reset);
      final c = ProviderContainer(overrides: [authControllerProvider.overrideWith(_SignedIn.new)]);
      addTearDown(c.dispose);
      final r = c.read(routerProvider);
      await t.pumpWidget(UncontrolledProviderScope(container: c, child: MaterialApp.router(routerConfig: r)));
      await t.pump(const Duration(milliseconds: 100));
      r.go(p);
      await t.pump(const Duration(milliseconds: 100));
      expect(r.routerDelegate.currentConfiguration.uri.path, p);
      // Biarkan timer layar (animasi, debounce) selesai tanpa menunggu jaringan.
      await t.pumpWidget(const SizedBox());
      await t.pump(const Duration(seconds: 60));
    });
  }

  testWidgets('/persiapan polos dialihkan ke cuaca', (t) async {
    final c = ProviderContainer(overrides: [authControllerProvider.overrideWith(_SignedIn.new)]);
    addTearDown(c.dispose);
    final r = c.read(routerProvider);
    await t.pumpWidget(UncontrolledProviderScope(container: c, child: MaterialApp.router(routerConfig: r)));
    await t.pump(const Duration(milliseconds: 100));
    r.go('/persiapan');
    await t.pump(const Duration(milliseconds: 100));
    expect(r.routerDelegate.currentConfiguration.uri.path, '/persiapan/cuaca');
    await t.pumpWidget(const SizedBox());
      await t.pump(const Duration(seconds: 60));
  });
}
