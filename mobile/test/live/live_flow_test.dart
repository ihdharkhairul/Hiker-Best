// Alur penuh pendaki + admin (admin hanya menggerakkan status lewat API, bukan fitur aplikasi).
// Opt-in: lihat live_api_test.dart. Membuat data uji di database lokal; bersihkan sesudahnya.
import 'dart:convert';
import 'dart:io';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/core/config/app_config.dart';
import 'package:hikerbest_mobile/core/network/providers.dart';
import 'package:hikerbest_mobile/core/storage/token_storage.dart';
import 'package:hikerbest_mobile/features/auth/data/auth_repository.dart';
import 'package:hikerbest_mobile/features/booking/data/booking_repository.dart';
import 'package:hikerbest_mobile/features/booking/data/booking_rules.dart';
import 'package:hikerbest_mobile/features/certificates/data/certificate_repository.dart';
import 'package:hikerbest_mobile/features/checklist/data/checklist_repository.dart';
import 'package:hikerbest_mobile/features/destinations/data/destination_repository.dart';
import 'package:hikerbest_mobile/features/history/presentation/history_screen.dart';
import 'package:hikerbest_mobile/features/map/presentation/offline_maps_screen.dart';
import 'package:hikerbest_mobile/features/proof/data/proof_repository.dart';
import 'package:hikerbest_mobile/features/reviews/data/review_repository.dart';
import 'package:hikerbest_mobile/features/rewards/data/reward_repository.dart';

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

const _png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

void main() {
  HttpOverrides.global = null;
  final stamp = DateTime.now().millisecondsSinceEpoch.toString().substring(5);
  final email = 'zz-flow-$stamp@example.test';
  const pass = 'UjiMobile#2026';
  final mem = _Mem();
  late ProviderContainer c;
  late Dio admin;
  late String png;
  late int bookingId;
  late int mountainId;

  setUpAll(() async {
    if (!_live || _adminEmail.isEmpty) return; // tanpa opt-in: semua tes di berkas ini dilewati
    c = ProviderContainer(retry: noAutoRetry, overrides: [tokenStorageProvider.overrideWithValue(mem)]);
    final dir = Directory.systemTemp.createTempSync('hbflow');
    png = '${dir.path}/b.png';
    File(png).writeAsBytesSync(base64Decode(_png));
    admin = Dio(BaseOptions(baseUrl: AppConfig.apiRoot, headers: {'Accept': 'application/json'}));
    final r = await admin.post('auth/login', data: {'email': _adminEmail, 'password': _adminPass, 'role': 'admin'});
    admin.options.headers['Authorization'] = 'Bearer ${r.data['token']}';
  });
  tearDownAll(() {
    if (_live && _adminEmail.isNotEmpty) c.dispose();
  });

  test('1. pendaki daftar, login, dan booking sendiri', () async {
    final auth = c.read(authRepositoryProvider);
    await auth.register({'name': 'Uji Alur', 'username': 'zzflow$stamp', 'email': email, 'password': pass, 'password_confirmation': pass, 'gender': 'L', 'birth_date': '1999-01-01', 'phone': '0812345678'});
    await auth.login(email, pass);
    final m = (await c.read(allMountainsProvider.future)).firstWhere((m) => m.isOpen);
    mountainId = m.id;
    final req = (await c.read(checklistForTypeProvider('camp').future)).where((i) => i.required).map((i) => i.id).toList();
    final leader = PersonDraft(name: 'Uji Alur', phone: '0812')..nik.text = '3201010101010099';
    leader.emergencyName.text = 'Ibu';
    leader.emergencyPhone.text = '0813';
    final t = DateTime.now().toUtc().add(const Duration(hours: 31));
    final d = '${t.year}-${t.month.toString().padLeft(2, '0')}-${t.day.toString().padLeft(2, '0')}';
    final b = await c.read(bookingRepositoryProvider).create(buildBookingPayload(
        mountainId: m.id, type: 'camp', checklist: req, payment: 'tunai', hikeDate: d, hikeEndDate: d, participants: 1, leader: leader, members: []));
    bookingId = b.id;
    expect(b.status, 'pending');
    expect(b.isCamp, isTrue);
  }, skip: !_live || _adminEmail.isEmpty);

  test('2. admin menyetujui, pendaki melihat status dan peta offline terbuka', () async {
    await admin.patch('admin/bookings/$bookingId/approve');
    final b = await c.read(bookingRepositoryProvider).detail(bookingId);
    expect(b.status, 'approved');
    expect(b.canUploadProof, isTrue);
    expect(b.hasOfflineMapAccess, isTrue);
    expect((await c.read(offlineEligibleProvider.future)).map((x) => x.id), contains(bookingId));
    final om = await c.read(offlineMapProvider(bookingId).future);
    expect(om.note, isNotEmpty);
  }, skip: !_live || _adminEmail.isEmpty);

  test('3. unggah bukti, ditolak admin, unggah ulang, lalu disetujui -> sertifikat, riwayat, reward', () async {
    final repo = c.read(proofRepositoryProvider);
    await repo.upload(bookingId, peakPath: png, actPath: png, description: 'Di puncak');
    var b = await c.read(bookingRepositoryProvider).detail(bookingId);
    expect(b.status, 'ongoing');
    expect(b.proof!.status, 'pending');
    expect(b.canUploadProof, isFalse);
    // Unggah kedua saat bukti masih pending ditolak server
    await expectLater(repo.upload(bookingId, peakPath: png, actPath: png), throwsA(anything));

    await admin.patch('admin/proofs/${b.proof!.id}/reject', data: {'reject_note': 'Foto buram'});
    b = await c.read(bookingRepositoryProvider).detail(bookingId);
    expect(b.proof!.status, 'rejected');
    expect(b.proof!.rejectNote, 'Foto buram');
    expect(b.canUploadProof, isTrue);

    await repo.upload(bookingId, peakPath: png, actPath: png, description: 'Unggah ulang');
    b = await c.read(bookingRepositoryProvider).detail(bookingId);
    expect(b.proof!.status, 'pending');
    await admin.patch('admin/proofs/${b.proof!.id}/approve');

    b = await c.read(bookingRepositoryProvider).detail(bookingId);
    expect(b.status, 'completed');
    expect(b.certificateNumber, isNotNull);

    final certs = await c.read(certificatesProvider.future);
    expect(certs, hasLength(1));
    final one = await c.read(certificateDetailProvider(certs.single.id).future);
    expect(one.holderName, 'Uji Alur');
    final v = await c.read(certificateVerifyProvider(certs.single.number).future);
    expect(v.valid, isTrue);
    expect((await c.read(historyProvider.future)).single.certificate!.number, certs.single.number);
    final r = await c.read(rewardProvider.future);
    expect(r.certCount, 1);
    expect(r.current, isNotNull);
  }, skip: !_live || _adminEmail.isEmpty, timeout: const Timeout(Duration(minutes: 1)));

  test('4. ulasan gunung hanya untuk pendakian selesai: tulis, tampil publik, hapus', () async {
    final todo = await c.read(myReviewsProvider.future);
    expect(todo.reviewable.map((x) => x.bookingId), contains(bookingId));
    await c.read(reviewRepositoryProvider).create(type: 'mountain', bookingId: bookingId, category: 'Jalur', rating: 5, body: 'Jalur bagus, uji alur penuh', photoPaths: [png]);
    final mine = await c.read(myReviewsProvider.future);
    expect(mine.mine.single.photos, hasLength(1));
    expect(mine.reviewable, isEmpty);
    // Ulasan kedua untuk booking yang sama ditolak server
    await expectLater(c.read(reviewRepositoryProvider).create(type: 'mountain', bookingId: bookingId, category: 'Jalur', rating: 4, body: 'Ulasan kedua seharusnya ditolak'), throwsA(anything));
    final slug = (await c.read(allMountainsProvider.future)).firstWhere((m) => m.id == mountainId).slug;
    final pub = await c.read(mountainReviewsProvider(slug).future);
    expect(pub.items.any((r) => r.verified), isTrue);
    await c.read(reviewRepositoryProvider).delete(mine.mine.single.id);
  }, skip: !_live || _adminEmail.isEmpty);

  test('5. akun dinonaktifkan: token pendaki dicabut dan request berikutnya 401', () async {
    final users = await admin.get('admin/users', queryParameters: {'q': email});
    final id = (users.data['data'] as List).firstWhere((u) => u['email'] == email)['id'];
    await admin.patch('admin/users/$id/toggle');
    await expectLater(c.read(bookingRepositoryProvider).list(), throwsA(anything));
    expect(mem.t, isNull);
  }, skip: !_live || _adminEmail.isEmpty);
}
