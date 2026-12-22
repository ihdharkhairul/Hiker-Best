import 'dart:convert';
import 'dart:typed_data';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/core/network/api_client.dart';
import 'package:hikerbest_mobile/core/network/providers.dart';
import 'package:hikerbest_mobile/core/storage/token_storage.dart';
import 'package:hikerbest_mobile/features/checklist/data/checklist_repository.dart';
import 'package:hikerbest_mobile/features/destinations/data/destination_repository.dart';
import 'package:hikerbest_mobile/features/equipment/data/equipment_repository.dart';
import 'package:hikerbest_mobile/features/weather/data/weather_repository.dart';

class _Tokens extends TokenStorage {
  @override
  Future<String?> read() async => 'T';
  @override
  Future<void> clear() async {}
}

class _Adapter implements HttpClientAdapter {
  _Adapter(this.routes);
  final Map<String, (int, Object)> routes;
  final calls = <String>[];
  final bodies = <String, Object?>{};

  @override
  Future<ResponseBody> fetch(RequestOptions o, Stream<Uint8List>? s, Future<void>? c) async {
    final key = '${o.method} ${o.path}';
    calls.add(key);
    bodies[key] = o.data;
    final r = routes[key] ?? (404, {'message': 'x'});
    return ResponseBody.fromString(jsonEncode(r.$2), r.$1, headers: {Headers.contentTypeHeader: ['application/json']});
  }

  @override
  void close({bool force = false}) {}
}

ProviderContainer _c(_Adapter a) {
  final api = ApiClient(_Tokens(), dio: Dio()..httpClientAdapter = a);
  final c = ProviderContainer(overrides: [apiClientProvider.overrideWithValue(api)]);
  addTearDown(c.dispose);
  return c;
}

const _mountain = {
  'id': 1, 'name': 'Gede', 'slug': 'gede', 'location': 'Cianjur', 'city': 'Cianjur', 'altitude': 2958,
  'difficulty': 'Sedang', 'ticket_price': 30000, 'quota': 100, 'status': 'open', 'rating_avg': 4.5,
  'rating_count': 2, 'trails': ['Putri', 'Cibodas'], 'has_offline_map': false, 'latitude': -6.78, 'longitude': 106.98,
  'thumbnail_url': 'http://127.0.0.1:8000/storage/mountains/g.jpg',
};

void main() {
  test('daftar gunung membaca halaman dan meta', () async {
    final a = _Adapter({'GET mountains': (200, {'data': [_mountain], 'meta': {'current_page': 1, 'last_page': 3}})});
    final page = await _c(a).read(destinationRepositoryProvider).list();
    expect(page.items.single.name, 'Gede');
    expect(page.items.single.trails, ['Putri', 'Cibodas']);
    expect(page.hasMore, isTrue);
  });

  test('detail gunung membaca data dan related', () async {
    final a = _Adapter({'GET mountains/gede': (200, {'data': _mountain, 'related': [_mountain]})});
    final d = await _c(a).read(mountainDetailProvider('gede').future);
    expect(d.mountain.altitude, 2958);
    expect(d.related, hasLength(1));
  });

  test('cuaca BMKG: current, safety, dan prakiraan', () async {
    final slot = {'time': '2026-12-22 12:00:00', 'temperature': 18.0, 'humidity': 80, 'wind_speed': 35, 'rain_mm': 4.0, 'condition': 'Hujan Ringan', 'safety': {'level': 'waspada', 'reasons': ['Angin kencang']}};
    final a = _Adapter({
      'GET mountains/gede/weather': (200, {'data': {
        'mountain': {'id': 1, 'name': 'Gede', 'slug': 'gede', 'altitude': 2958}, 'source': 'bmkg', 'attribution': 'Sumber data: BMKG',
        'current': slot, 'forecast': [{'date': '2026-12-22', 'min': 15, 'max': 22, 'rain_mm': 4.1, 'condition': 'Hujan', 'slots': [slot]}],
      }}),
    });
    final w = await _c(a).read(weatherDetailProvider('gede').future);
    expect(w.current!.level, 'waspada');
    expect(w.forecast.single.slots, hasLength(1));
    expect(w.attribution, contains('BMKG'));
  });

  test('perlengkapan dikelompokkan per kategori', () async {
    final a = _Adapter({'GET equipment': (200, {'Wajib': [{'name': 'Senter', 'is_essential': true}], 'Opsional': [{'name': 'Tripod', 'is_essential': false}]})});
    final g = await _c(a).read(equipmentProvider.future);
    expect(g.keys, ['Wajib', 'Opsional']);
    expect(g['Wajib']!.single.essential, isTrue);
  });

  test('checklist: progres kosong ([]) aman dan toggle optimistis terkirim', () async {
    final a = _Adapter({
      'GET my-checklist': (200, {'grouped': {'tektok': [{'id': 7, 'item': 'Senter', 'is_required': 1, 'checklist_title': 'Tektok'}]}, 'progress': []}),
      'POST my-checklist/toggle': (200, {'success': true}),
    });
    final c = _c(a);
    expect((await c.read(myChecklistProvider.future)).checked, isEmpty);
    await c.read(myChecklistProvider.notifier).toggle(7, true);
    expect(c.read(myChecklistProvider).value!.checked, {7});
    expect(a.bodies['POST my-checklist/toggle'], {'item_id': 7, 'checked': true});
  });

  test('checklist: toggle dibatalkan bila server gagal', () async {
    final a = _Adapter({
      'GET my-checklist': (200, {'grouped': {'tektok': [{'id': 7, 'item': 'Senter', 'is_required': 1}]}, 'progress': {'7': true}}),
      'POST my-checklist/toggle': (500, {}),
    });
    final c = _c(a);
    expect((await c.read(myChecklistProvider.future)).checked, {7});
    await expectLater(c.read(myChecklistProvider.notifier).toggle(7, false), throwsA(anything));
    expect(c.read(myChecklistProvider).value!.checked, {7});
  });
}
