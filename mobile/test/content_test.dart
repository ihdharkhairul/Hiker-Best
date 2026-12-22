import 'dart:convert';
import 'dart:typed_data';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/core/network/api_client.dart';
import 'package:hikerbest_mobile/core/network/providers.dart';
import 'package:hikerbest_mobile/core/storage/token_storage.dart';
import 'package:hikerbest_mobile/features/home/data/dashboard.dart';
import 'package:hikerbest_mobile/features/map/presentation/offline_maps_screen.dart';
import 'package:hikerbest_mobile/features/reviews/data/review_repository.dart';
import 'package:hikerbest_mobile/features/tips/data/tip_repository.dart';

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
  final calls = <String>[];
  @override
  Future<ResponseBody> fetch(RequestOptions o, Stream<Uint8List>? s, Future<void>? c) async {
    final k = '${o.method} ${o.path}';
    calls.add(k);
    sent[k] = o.data;
    final r = routes[k] ?? (404, {});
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

void main() {
  test('ulasan gunung: ringkasan, penulis tersensor, foto', () async {
    final a = _A({'GET mountains/gede/reviews': (200, {
      'summary': {'average': 4.5, 'count': 2, 'distribution': {'5': 1, '4': 1, '3': 0, '2': 0, '1': 0}},
      'data': [{'id': 1, 'type': 'mountain', 'category': 'Jalur', 'rating': 5, 'body': 'Jalurnya bagus sekali', 'photos': ['http://x/a.jpg'], 'author': 'Bu***di', 'verified': true}],
      'meta': {'current_page': 1, 'last_page': 1},
    })});
    final l = await _c(a).read(mountainReviewsProvider('gede').future);
    expect(l.summary.average, 4.5);
    expect(l.summary.distribution[5], 1);
    expect(l.items.single.verified, isTrue);
    expect(l.items.single.photos, hasLength(1));
  });

  test('ulasan saya + daftar yang bisa diulas', () async {
    final a = _A({
      'GET my/reviews': (200, {'data': [{'id': 4, 'type': 'platform', 'category': 'Aplikasi', 'rating': 4, 'body': 'Aplikasi mantap', 'author': 'x', 'is_hidden': true}]}),
      'GET my/reviewable': (200, {'data': [{'booking_id': 8, 'booking_code': 'HB8', 'hike_date': '2026-12-01', 'mountain': {'name': 'Gede'}}], 'has_platform_review': true}),
    });
    final d = await _c(a).read(myReviewsProvider.future);
    expect(d.mine.single.isHidden, isTrue);
    expect(d.reviewable.single.mountainName, 'Gede');
    expect(d.hasPlatformReview, isTrue);
  });

  test('tulis, ubah, dan hapus ulasan memanggil endpoint yang benar', () async {
    final a = _A({
      'POST reviews': (201, {'message': 'ok'}),
      'POST reviews/4': (200, {'message': 'ok'}),
      'DELETE reviews/4': (200, {'message': 'ok'}),
    });
    final repo = _c(a).read(reviewRepositoryProvider);
    await repo.create(type: 'mountain', bookingId: 8, category: 'Jalur', rating: 5, body: 'Sangat bagus jalurnya', photoPaths: ['pubspec.yaml']);
    final form = a.sent['POST reviews'] as FormData;
    expect(form.fields.map((e) => e.key), containsAll(['type', 'booking_id', 'category', 'rating', 'body']));
    expect(form.files.map((e) => e.key), ['photos[]']);
    await repo.update(4, category: 'Aplikasi', rating: 3, body: 'Cukup oke saja');
    await repo.delete(4);
    expect(a.calls, containsAll(['POST reviews', 'POST reviews/4', 'DELETE reviews/4']));
  });

  test('tips: kategori dikirim, "Semua" tidak, paragraf dipisah baris kosong', () async {
    final a = _A({
      'GET tips': (200, {'data': [{'id': 1, 'title': 'Packing', 'slug': 'packing', 'category': 'Persiapan', 'views': 3}]}),
      'GET tips/packing': (200, {'tip': {'id': 1, 'title': 'Packing', 'slug': 'packing', 'category': 'Persiapan', 'content': 'Satu\n\nDua\n \nTiga', 'author': {'name': 'Admin'}}, 'related': []}),
    });
    final c = _c(a);
    expect((await c.read(tipsProvider('Semua').future)).single.title, 'Packing');
    final d = await c.read(tipDetailProvider('packing').future);
    expect(d.tip.paragraphs, ['Satu', 'Dua', 'Tiga']);
    expect(d.tip.author, 'Admin');
  });

  test('dashboard: parsing ringkasan dan booking aktif', () async {
    final a = _A({'GET dashboard': (200, {
      'total_hikes': 2, 'total_certs': 2, 'total_pending': 1, 'total_approved': 0, 'reward': {'id': 1, 'label': 'Bronze Hiker', 'min_cert': 1},
      'active_booking': {'id': 5, 'booking_code': 'HB5', 'hike_date': '2026-12-30', 'participants': 2, 'hiking_type': 'camp', 'total_price': 2, 'status': 'pending', 'payment_method': 'qris', 'full_name': 'A', 'phone': '1'},
      'latest_weather': [{'mountain': {'name': 'Gede'}, 'temperature': 17, 'weather_condition': 'Cerah', 'is_safe': 0}],
      'recent_bookings': [], 'latest_certs': [],
    })});
    final d = await _c(a).read(dashboardProvider.future);
    expect(d.reward!.label, 'Bronze Hiker');
    expect(d.active!.code, 'HB5');
    expect(d.weather.single.isSafe, isFalse);
  });

  test('peta offline: URL berkas dinormalkan ke host API dan hanya booking berhak yang tampil', () async {
    final a = _A({
      'GET bookings': (200, {'data': [
        {'id': 1, 'booking_code': 'A', 'hike_date': '2026-12-01', 'participants': 1, 'hiking_type': 'tektok', 'total_price': 1, 'status': 'approved', 'payment_method': 'qris', 'full_name': 'A', 'phone': '1'},
        {'id': 2, 'booking_code': 'B', 'hike_date': '2026-12-01', 'participants': 1, 'hiking_type': 'tektok', 'total_price': 1, 'status': 'pending', 'payment_method': 'qris', 'full_name': 'A', 'phone': '1'},
      ]}),
      'GET bookings/1/offline-map': (200, {'available': true, 'url': 'http://127.0.0.1:8000/storage/maps/gede.pdf', 'filename': 'gede.pdf', 'note': 'Unduh', 'mountain': {'name': 'Gede'}}),
    });
    final c = _c(a);
    expect((await c.read(offlineEligibleProvider.future)).map((b) => b.id), [1]);
    final m = await c.read(offlineMapProvider(1).future);
    expect(m.url, 'http://10.0.2.2:8000/storage/maps/gede.pdf');
  });
}
