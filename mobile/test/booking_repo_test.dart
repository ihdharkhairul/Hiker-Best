import 'dart:convert';
import 'dart:typed_data';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/core/network/api_client.dart';
import 'package:hikerbest_mobile/core/network/api_exception.dart';
import 'package:hikerbest_mobile/core/network/providers.dart';
import 'package:hikerbest_mobile/core/storage/token_storage.dart';
import 'package:hikerbest_mobile/features/booking/data/booking_repository.dart';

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

const _booking = {
  'id': 9, 'booking_code': 'HBABC12345', 'hike_date': '2026-12-25', 'participants': 2, 'hiking_type': 'camp', 'total_price': 60000,
  'status': 'pending', 'payment_method': 'qris', 'full_name': 'Budi', 'phone': '08',
  'mountain': {'id': 1, 'name': 'Gede', 'slug': 'gede', 'altitude': 2958, 'difficulty': 'Sedang'},
  'members': [{'position': 2, 'full_name': 'Ani', 'nik': '3201234567890123', 'phone': '081'}],
};

ProviderContainer _c(_A a) {
  final c = ProviderContainer(overrides: [apiClientProvider.overrideWithValue(ApiClient(_T(), dio: Dio()..httpClientAdapter = a))]);
  addTearDown(c.dispose);
  return c;
}

void main() {
  test('create mengirim members ke POST bookings dan membaca balasan', () async {
    final a = _A({'POST bookings': (201, {'data': _booking})});
    final b = await _c(a).read(bookingRepositoryProvider).create({'participants': 2, 'members': [{'nik': '3201234567890123'}]});
    expect((a.sent['POST bookings'] as Map)['members'], hasLength(1));
    expect(b.code, 'HBABC12345');
    expect(b.members.single.fullName, 'Ani');
    expect(b.canCancel, isTrue);
    expect(b.canUploadProof, isFalse);
  });

  test('422 NIK anggota dipetakan ke pesan', () async {
    final a = _A({'POST bookings': (422, {'message': 'x', 'errors': {'members.0.nik': ['NIK anggota tidak boleh sama dengan NIK ketua.']}})});
    await expectLater(
      _c(a).read(bookingRepositoryProvider).create({}),
      throwsA(isA<ApiException>().having((e) => e.fieldErrors['members.0.nik'], 'nik', contains('NIK anggota'))),
    );
  });

  test('cancel memanggil PATCH dan status berubah', () async {
    final a = _A({'PATCH bookings/9/cancel': (200, {'data': {..._booking, 'status': 'cancelled'}})});
    final b = await _c(a).read(bookingRepositoryProvider).cancel(9);
    expect(b.status, 'cancelled');
    expect(b.canCancel, isFalse);
  });
}
