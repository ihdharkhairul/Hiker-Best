import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Token Sanctum disimpan terenkripsi (Android Keystore).
class TokenStorage {
  TokenStorage([FlutterSecureStorage? s]) : _s = s ?? const FlutterSecureStorage();
  final FlutterSecureStorage _s;
  static const _key = 'hb_token';

  Future<String?> read() => _s.read(key: _key);
  Future<void> write(String t) => _s.write(key: _key, value: t);
  Future<void> clear() => _s.delete(key: _key);
}
