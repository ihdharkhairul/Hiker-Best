import 'dart:convert';
import 'dart:typed_data';
import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/core/network/api_client.dart';
import 'package:hikerbest_mobile/core/network/api_exception.dart';
import 'package:hikerbest_mobile/core/storage/token_storage.dart';
import 'package:hikerbest_mobile/features/auth/data/auth_repository.dart';

class MemTokens extends TokenStorage {
  String? t;
  @override
  Future<String?> read() async => t;
  @override
  Future<void> write(String v) async => t = v;
  @override
  Future<void> clear() async => t = null;
}

/// Adapter palsu: balasan dipilih per "METHOD path".
class FakeAdapter implements HttpClientAdapter {
  FakeAdapter(this.routes);
  final Map<String, (int, Object)> routes;
  final calls = <String>[];
  final uris = <String>[];

  @override
  Future<ResponseBody> fetch(RequestOptions o, Stream<Uint8List>? s, Future<void>? c) async {
    final key = '${o.method} ${o.path}';
    calls.add(key);
    uris.add(o.uri.toString());
    final r = routes[key] ?? (404, {'message': 'x'});
    return ResponseBody.fromString(jsonEncode(r.$2), r.$1, headers: {Headers.contentTypeHeader: ['application/json']});
  }

  @override
  void close({bool force = false}) {}
}

(AuthRepository, MemTokens, FakeAdapter, ApiClient) build(Map<String, (int, Object)> routes) {
  final tokens = MemTokens();
  final adapter = FakeAdapter(routes);
  final api = ApiClient(tokens, dio: Dio()..httpClientAdapter = adapter);
  return (AuthRepository(api, tokens), tokens, adapter, api);
}

Map<String, Object?> user(String role) =>
    {'id': 1, 'name': 'Budi', 'username': 'budi', 'email': 'b@x.id', 'role': role};

void main() {
  test('URL request = base URL + path dengan garis miring yang benar', () async {
    final (repo, tokens, adapter, _) = build({'GET auth/me': (200, user('user'))});
    tokens.t = 'x';
    await repo.restore();
    expect(adapter.uris.single, 'http://10.0.2.2:8000/api/v1/auth/me');
  });

  test('login pendaki menyimpan token', () async {
    final (repo, tokens, _, _) = build({'POST auth/login': (200, {'token': 'T1', 'user': user('user')})});
    final u = await repo.login('b@x.id', 'rahasia123');
    expect(u.name, 'Budi');
    expect(tokens.t, 'T1');
  });

  test('login admin ditolak, token dicabut dan tidak tersimpan', () async {
    final (repo, tokens, adapter, _) = build({
      'POST auth/login': (200, {'token': 'ADM', 'user': user('admin')}),
      'POST auth/logout': (200, {'message': 'ok'}),
    });
    await expectLater(repo.login('a@x.id', 'rahasia123'),
        throwsA(isA<ApiException>().having((e) => e.kind, 'kind', ApiErrorKind.forbidden)));
    expect(tokens.t, isNull);
    expect(adapter.calls, contains('POST auth/logout'));
  });

  test('422 dipetakan ke pesan per kolom', () async {
    final (repo, _, _, _) = build({
      'POST auth/register': (422, {'message': 'x', 'errors': {'email': ['Email sudah digunakan.']}}),
    });
    try {
      await repo.register({'email': 'a'});
      fail('harus melempar');
    } on ApiException catch (e) {
      expect(e.kind, ApiErrorKind.validation);
      expect(e.field('email'), 'Email sudah digunakan.');
    }
  });

  test('401 saat punya token menghapus token dan memicu keluar otomatis', () async {
    final (repo, tokens, _, api) = build({'GET auth/me': (401, {'message': 'Akun Anda tidak aktif. Hubungi admin.'})});
    tokens.t = 'OLD';
    var out = false;
    api.onUnauthorized = () => out = true;
    await expectLater(repo.restore(), throwsA(isA<ApiException>()));
    expect(tokens.t, isNull);
    expect(out, isTrue);
  });

  test('429 dan 500 dipetakan', () async {
    final (repo, _, _, _) = build({'POST auth/register': (429, {}), 'POST auth/forgot-password': (500, {})});
    await expectLater(repo.register({}), throwsA(isA<ApiException>().having((e) => e.kind, 'k', ApiErrorKind.tooMany)));
    await expectLater(repo.forgotPassword('a@b.c'), throwsA(isA<ApiException>().having((e) => e.kind, 'k', ApiErrorKind.server)));
  });
}
