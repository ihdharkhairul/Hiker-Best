import 'dart:convert';
import 'dart:typed_data';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/core/network/api_client.dart';
import 'package:hikerbest_mobile/core/network/api_exception.dart';
import 'package:hikerbest_mobile/core/network/providers.dart';
import 'package:hikerbest_mobile/core/storage/token_storage.dart';
import 'package:hikerbest_mobile/features/certificates/data/certificate_repository.dart';
import 'package:hikerbest_mobile/features/history/presentation/history_screen.dart';
import 'package:hikerbest_mobile/features/proof/data/proof_repository.dart';
import 'package:hikerbest_mobile/features/rewards/data/reward_repository.dart';

class _T extends TokenStorage {
  @override
  Future<String?> read() async => 'T';
  @override
  Future<void> clear() async {}
}

class _A implements HttpClientAdapter {
  _A(this.routes);
  final Map<String, (int, Object)> routes;
  final sent = <String, Object?>{};
  @override
  Future<ResponseBody> fetch(RequestOptions o, Stream<Uint8List>? s, Future<void>? c) async {
    sent['${o.method} ${o.path}'] = o.data;
    final r = routes['${o.method} ${o.path}'] ?? (404, {});
    return ResponseBody.fromString(jsonEncode(r.$2), r.$1, headers: {Headers.contentTypeHeader: ['application/json']});
  }
  @override
  void close({bool force = false}) {}
}

ProviderContainer _c(_A a) {
  final c = ProviderContainer(overrides: [apiClientProvider.overrideWithValue(ApiClient(_T(), dio: Dio()..httpClientAdapter = a))]);
  addTearDown(c.dispose);
  return c;
}

const _cert = {'id': 3, 'cert_number': 'HB-2026-0001', 'hike_date': '2026-12-01', 'is_valid': true, 'booking_id': 10, 'mountain': {'id': 1, 'name': 'Gede', 'altitude': 2958}};

void main() {
  test('reward: level berikutnya dan sudah tertinggi', () async {
    final all = [
      {'id': 1, 'label': 'Bronze Hiker', 'min_cert': 1, 'max_cert': 3},
      {'id': 2, 'label': 'Silver Hiker', 'min_cert': 4, 'max_cert': 7},
    ];
    final a = _A({'GET rewards': (200, {'reward': all[0], 'cert_count': 2, 'all_rewards': all})});
    final d = await _c(a).read(rewardProvider.future);
    expect(d.current!.label, 'Bronze Hiker');
    expect(d.next!.minCert - d.certCount, 2);
    final top = _A({'GET rewards': (200, {'reward': all[1], 'cert_count': 9, 'all_rewards': all})});
    expect((await _c(top).read(rewardProvider.future)).next, isNull);
    final none = _A({'GET rewards': (200, {'reward': null, 'cert_count': 0, 'all_rewards': all})});
    expect((await _c(none).read(rewardProvider.future)).current, isNull);
  });

  test('sertifikat dan verifikasi publik', () async {
    final a = _A({
      'GET certificates': (200, {'data': [_cert]}),
      'GET certificates/verify/HB-2026-0001': (200, {'valid': true, 'certificate': _cert}),
      'GET certificates/verify/PALSU': (200, {'valid': false, 'certificate': null}),
    });
    final c = _c(a);
    expect((await c.read(certificatesProvider.future)).single.mountainName, 'Gede');
    expect((await c.read(certificateVerifyProvider('HB-2026-0001').future)).valid, isTrue);
    expect((await c.read(certificateVerifyProvider('PALSU').future)).certificate, isNull);
  });

  test('riwayat: hanya booking selesai, dicocokkan ke sertifikat lewat booking_id', () async {
    Map<String, Object> b(int id, String st) => {
          'id': id, 'booking_code': 'HB$id', 'hike_date': '2026-12-01', 'participants': 1, 'hiking_type': 'tektok', 'total_price': 1,
          'status': st, 'payment_method': 'qris', 'full_name': 'A', 'phone': '1',
        };
    final a = _A({
      'GET bookings': (200, {'data': [b(10, 'completed'), b(11, 'completed'), b(12, 'pending')]}),
      'GET history': (200, {'data': [_cert]}),
    });
    final rows = await _c(a).read(historyProvider.future);
    expect(rows, hasLength(2));
    expect(rows.firstWhere((r) => r.booking.id == 10).certificate!.number, 'HB-2026-0001');
    expect(rows.firstWhere((r) => r.booking.id == 11).certificate, isNull);
  });

  test('unggah bukti: 422 dari server (bukti sudah ada) diteruskan sebagai pesan', () async {
    final a = _A({'POST bookings/5/proof': (422, {'message': 'Bukti sudah pernah diunggah.'})});
    await expectLater(
      _c(a).read(proofRepositoryProvider).upload(5, peakPath: 'pubspec.yaml', actPath: 'pubspec.yaml'),
      throwsA(isA<ApiException>().having((e) => e.message, 'message', 'Bukti sudah pernah diunggah.')),
    );
    expect(a.sent['POST bookings/5/proof'], isA<FormData>());
  });

  test('unggah bukti sukses mengirim kedua foto', () async {
    final a = _A({'POST bookings/5/proof': (200, {'data': {}})});
    await _c(a).read(proofRepositoryProvider).upload(5, peakPath: 'pubspec.yaml', actPath: 'pubspec.yaml', description: 'Seru');
    final form = a.sent['POST bookings/5/proof'] as FormData;
    expect(form.files.map((e) => e.key), ['photo_peak', 'photo_act']);
    expect(form.fields.map((e) => e.key), contains('description'));
  });
}
