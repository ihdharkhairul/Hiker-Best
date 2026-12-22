// Uji integrasi ke backend sungguhan. Dilewati kecuali dijalankan dengan:
import 'dart:io';
//   flutter test test/live --dart-define=LIVE=true --dart-define=API_BASE_URL=http://127.0.0.1:8000/api/v1
//     --dart-define=LIVE_ADMIN_EMAIL=... --dart-define=LIVE_ADMIN_PASS=...
// Membuat akun uji dan booking uji di database lokal; hapus setelahnya (lihat catatan tahap 9).
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/core/network/api_client.dart';
import 'package:hikerbest_mobile/core/network/api_exception.dart';
import 'package:hikerbest_mobile/core/network/providers.dart';
import 'package:hikerbest_mobile/core/storage/token_storage.dart';
import 'package:hikerbest_mobile/features/auth/data/auth_repository.dart';
import 'package:hikerbest_mobile/features/booking/data/booking_repository.dart';
import 'package:hikerbest_mobile/features/booking/data/booking_rules.dart';
import 'package:hikerbest_mobile/features/certificates/data/certificate_repository.dart';
import 'package:hikerbest_mobile/features/checklist/data/checklist_repository.dart';
import 'package:hikerbest_mobile/features/destinations/data/destination_repository.dart';
import 'package:hikerbest_mobile/features/equipment/data/equipment_repository.dart';
import 'package:hikerbest_mobile/features/home/data/dashboard.dart';
import 'package:hikerbest_mobile/features/map/presentation/offline_maps_screen.dart';
import 'package:hikerbest_mobile/features/proof/data/proof_repository.dart';
import 'package:hikerbest_mobile/features/reviews/data/review_repository.dart';
import 'package:hikerbest_mobile/features/rewards/data/reward_repository.dart';
import 'package:hikerbest_mobile/features/tips/data/tip_repository.dart';
import 'package:hikerbest_mobile/features/weather/data/weather_repository.dart';

const _live = bool.fromEnvironment('LIVE');
const _adminEmail = String.fromEnvironment('LIVE_ADMIN_EMAIL');
const _adminPass = String.fromEnvironment('LIVE_ADMIN_PASS');

class _Mem extends TokenStorage {
  String? t;
  @override
  Future<String?> read() async => t;
  @override
  Future<void> write(String v) async => t = v;
  @override
  Future<void> clear() async => t = null;
}

void main() {
  HttpOverrides.global = null; // flutter test memblokir HTTP asli secara default
  final stamp = DateTime.now().millisecondsSinceEpoch.toString().substring(5);
  final email = 'zz-mobile-$stamp@example.test';
  const pass = 'UjiMobile#2026';
  final mem = _Mem();
  late ProviderContainer c;
  var unauthorizedFired = false;

  setUpAll(() {
    c = ProviderContainer(retry: noAutoRetry, overrides: [tokenStorageProvider.overrideWithValue(mem)]);
    c.read(apiClientProvider).onUnauthorized = () => unauthorizedFired = true;
  });
  tearDownAll(() => c.dispose());

  AuthRepository auth() => c.read(authRepositoryProvider);

  test('registrasi: validasi 422 per kolom', () async {
    await expectLater(
      auth().register({'name': '', 'username': 'a', 'email': 'bukan-email', 'password': '123', 'password_confirmation': '9', 'gender': '', 'birth_date': '', 'phone': ''}),
      throwsA(isA<ApiException>().having((e) => e.kind, 'kind', ApiErrorKind.validation).having((e) => e.fieldErrors.keys, 'fields', containsAll(['name', 'email', 'password']))),
    );
  }, skip: !_live);

  test('registrasi sukses lalu login pendaki', () async {
    await auth().register({'name': 'Uji Mobile', 'username': 'zzuji$stamp', 'email': email, 'password': pass, 'password_confirmation': pass, 'gender': 'L', 'birth_date': '1999-01-01', 'phone': '0812345678'});
    final u = await auth().login(email, pass);
    expect(u.role, 'user');
    expect(mem.t, isNotNull);
    expect((await auth().restore())!.email, email);
  }, skip: !_live);

  test('login admin ditolak dan token tidak tersimpan', () async {
    final m2 = _Mem();
    final c2 = ProviderContainer(overrides: [tokenStorageProvider.overrideWithValue(m2)]);
    addTearDown(c2.dispose);
    await expectLater(
      c2.read(authRepositoryProvider).login(_adminEmail, _adminPass),
      throwsA(isA<ApiException>().having((e) => e.kind, 'kind', ApiErrorKind.forbidden)),
    );
    expect(m2.t, isNull);
  }, skip: !_live || _adminEmail.isEmpty);

  test('login salah: 422 pesan Indonesia', () async {
    final c3 = ProviderContainer(overrides: [tokenStorageProvider.overrideWithValue(_Mem())]);
    addTearDown(c3.dispose);
    await expectLater(c3.read(authRepositoryProvider).login(email, 'salah-banget'), throwsA(isA<ApiException>().having((e) => e.message, 'm', contains('salah'))));
  }, skip: !_live);

  test('destinasi, cuaca, perlengkapan, tips, ulasan publik', () async {
    final page = await c.read(destinationRepositoryProvider).list();
    expect(page.items, isNotEmpty);
    final d = await c.read(mountainDetailProvider(page.items.first.slug).future);
    expect(d.mountain.name, isNotEmpty);
    expect((await c.read(allMountainsProvider.future)).length, greaterThanOrEqualTo(page.items.length));
    final w = await c.read(weatherDetailProvider(page.items.first.slug).future);
    expect(w.attribution, contains('BMKG'));
    expect((await c.read(weatherAllProvider.future)), isNotEmpty);
    expect((await c.read(equipmentProvider.future)), isNotEmpty);
    expect((await c.read(tipsProvider('Semua').future)), isA<List>());
    expect((await c.read(platformReviewsProvider.future)).summary.count, greaterThanOrEqualTo(0));
    expect((await c.read(mountainReviewsProvider(page.items.first.slug).future)).items, isA<List>());
  }, skip: !_live, timeout: const Timeout(Duration(minutes: 2)));

  test('checklist pribadi: centang tersimpan di server', () async {
    final items = await c.read(checklistForTypeProvider('tektok').future);
    expect(items, isNotEmpty);
    final id = items.first.id;
    await c.read(myChecklistProvider.future);
    await c.read(myChecklistProvider.notifier).toggle(id, true);
    c.invalidate(myChecklistProvider);
    expect((await c.read(myChecklistProvider.future)).checked, contains(id));
    await c.read(myChecklistProvider.notifier).toggle(id, false);
  }, skip: !_live);

  test('booking rombongan: NIK ganda ditolak, lalu sukses dengan anggota, batal, bukti ditolak (belum disetujui)', () async {
    final m = (await c.read(allMountainsProvider.future)).firstWhere((m) => m.isOpen);
    final req = (await c.read(checklistForTypeProvider('tektok').future)).where((i) => i.required).map((i) => i.id).toList();
    final tomorrow = DateTime.now().toUtc().add(const Duration(hours: 31));
    final date = '${tomorrow.year}-${tomorrow.month.toString().padLeft(2, '0')}-${tomorrow.day.toString().padLeft(2, '0')}';

    PersonDraft person(String name, String nik) {
      final p = PersonDraft(name: name, phone: '0812000111')..nik.text = nik;
      p.emergencyName.text = 'Kontak';
      p.emergencyPhone.text = '0813000222';
      return p;
    }

    Map<String, dynamic> payload(PersonDraft leader, List<PersonDraft> members) => buildBookingPayload(
          mountainId: m.id, type: 'tektok', checklist: req, payment: 'qris', hikeDate: date,
          participants: 1 + members.length, leader: leader, members: members,
        );

    // NIK anggota sama dengan ketua -> 422 dari backend
    await expectLater(
      c.read(bookingRepositoryProvider).create(payload(person('Ketua', '3201010101010001'), [person('Anggota', '3201010101010001')])),
      throwsA(isA<ApiException>().having((e) => e.kind, 'kind', ApiErrorKind.validation)),
    );
    // NIK 15 digit -> 422
    await expectLater(
      c.read(bookingRepositoryProvider).create(payload(person('Ketua', '320101010101000'), [])),
      throwsA(isA<ApiException>().having((e) => e.fieldErrors['nik'], 'nik', contains('16'))),
    );
    // Sukses 2 peserta
    final b = await c.read(bookingRepositoryProvider).create(payload(person('Ketua', '3201010101010001'), [person('Anggota Dua', '3201010101010002')]));
    expect(b.status, 'pending');
    expect(b.totalPrice, m.ticketPrice * 2);
    final detail = await c.read(bookingRepositoryProvider).detail(b.id);
    expect(detail.members.single.fullName, 'Anggota Dua');
    expect(detail.members.single.position, 2);

    await c.read(bookingListProvider.future);
    expect((await c.read(dashboardProvider.future)).active?.id, b.id);

    // Bukti ditolak karena booking belum disetujui
    await expectLater(
      c.read(proofRepositoryProvider).upload(b.id, peakPath: 'pubspec.yaml', actPath: 'pubspec.yaml'),
      throwsA(isA<ApiException>().having((e) => e.message, 'm', contains('belum disetujui'))),
    );
    // Peta offline belum terbuka
    await expectLater(c.read(offlineMapProvider(b.id).future), throwsA(anything));

    final cancelled = await c.read(bookingRepositoryProvider).cancel(b.id);
    expect(cancelled.status, 'cancelled');
    await expectLater(c.read(bookingRepositoryProvider).cancel(b.id), throwsA(isA<ApiException>()));
  }, skip: !_live, timeout: const Timeout(Duration(minutes: 1)));

  test('profil, reward, sertifikat, ulasan platform (tulis lalu hapus)', () async {
    final u = await auth().updateProfile(name: 'Uji Mobile Ubah', phone: '0899', gender: 'P', birthDate: '1998-02-02');
    expect(u.name, 'Uji Mobile Ubah');
    await expectLater(auth().changePassword('salah', 'baru12345', 'baru12345'), throwsA(isA<ApiException>().having((e) => e.fieldErrors['old_password'], 'f', isNotNull)));
    expect((await c.read(rewardProvider.future)).certCount, 0);
    expect(await c.read(certificatesProvider.future), isEmpty);
    await c.read(reviewRepositoryProvider).create(type: 'platform', category: 'Aplikasi', rating: 5, body: 'Uji otomatis aplikasi mobile');
    final mine = await c.read(myReviewsProvider.future);
    expect(mine.mine, hasLength(1));
    await c.read(reviewRepositoryProvider).update(mine.mine.single.id, category: 'Saran', rating: 4, body: 'Uji ubah ulasan platform');
    await c.read(reviewRepositoryProvider).delete(mine.mine.single.id);
    expect((await c.read(myReviewsProvider.future)).mine, isEmpty);
  }, skip: !_live);

  test('logout mencabut token; token lama kemudian 401 dan memicu keluar otomatis', () async {
    final old = mem.t!;
    await auth().logout();
    expect(mem.t, isNull);
    mem.t = old; // pakai token lama yang sudah dicabut
    await expectLater(auth().restore(), throwsA(isA<ApiException>().having((e) => e.kind, 'kind', ApiErrorKind.unauthorized)));
    expect(unauthorizedFired, isTrue);
    expect(mem.t, isNull);
  }, skip: !_live);

  test('koneksi putus ke server mati dipetakan ke ApiErrorKind.network', () async {
    final api = ApiClient(_Mem(), dio: Dio(BaseOptions(baseUrl: 'http://127.0.0.1:9/', connectTimeout: const Duration(seconds: 2))));
    await expectLater(api.get('mountains'), throwsA(isA<ApiException>().having((e) => e.kind, 'kind', ApiErrorKind.network)));
  }, skip: !_live);
}
