import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/api_client.dart';
import '../../../core/network/api_exception.dart';
import '../../../core/network/providers.dart';
import '../../../core/storage/token_storage.dart';
import 'hb_user.dart';

class AuthRepository {
  AuthRepository(this._api, this._tokens);
  final ApiClient _api;
  final TokenStorage _tokens;

  /// Login pendaki. Akun admin ditolak: token langsung dicabut dan tidak disimpan.
  Future<HbUser> login(String email, String password) async {
    final res = await _api.post('auth/login', data: {'email': email, 'password': password, 'role': 'user'});
    final user = HbUser.fromJson(Map<String, dynamic>.from(res['user'] as Map));
    final token = res['token'] as String;
    if (user.role != 'user') {
      try {
        await _tokens.write(token);
        await _api.post('auth/logout');
      } catch (_) {/* token tetap dihapus di bawah */}
      await _tokens.clear();
      throw ApiException(ApiErrorKind.forbidden,
          'Akun admin tidak dapat dipakai di aplikasi ini. Gunakan situs web HikerBest.');
    }
    await _tokens.write(token);
    return user;
  }

  Future<String> register(Map<String, String> data) async {
    final res = await _api.post('auth/register', data: data);
    return (res['message'] ?? 'Registrasi berhasil! Silakan login.') as String;
  }

  Future<String> forgotPassword(String email) async {
    final res = await _api.post('auth/forgot-password', data: {'email': email});
    return res['message'] as String;
  }

  Future<String> resetPassword({required String token, required String email, required String password, required String confirm}) async {
    final res = await _api.post('auth/reset-password',
        data: {'token': token, 'email': email, 'password': password, 'password_confirmation': confirm});
    return res['message'] as String;
  }

  /// Memulihkan sesi; null bila belum login. Role selain user dianggap tidak sah.
  Future<HbUser?> restore() async {
    if (await _tokens.read() == null) return null;
    final res = await _api.get('auth/me');
    final user = HbUser.fromJson(Map<String, dynamic>.from(res as Map));
    if (user.role != 'user') {
      await _tokens.clear();
      return null;
    }
    return user;
  }

  Future<void> logout() async {
    try {
      await _api.post('auth/logout');
    } catch (_) {/* tetap keluar secara lokal */}
    await _tokens.clear();
  }

  Future<HbUser> updateProfile({required String name, String? phone, String? gender, String? birthDate, String? photoPath}) async {
    final form = FormData.fromMap({
      'name': name,
      'phone': ?phone,
      'gender': ?gender,
      'birth_date': ?birthDate,
      if (photoPath != null) 'photo': await MultipartFile.fromFile(photoPath),
    });
    final res = await _api.postForm('profile', form);
    return HbUser.fromJson(Map<String, dynamic>.from(res as Map));
  }

  Future<String> changePassword(String old, String next, String confirm) async {
    final res = await _api.post('profile/password',
        data: {'old_password': old, 'new_password': next, 'confirm_password': confirm});
    return res['message'] as String;
  }
}

final authRepositoryProvider =
    Provider((ref) => AuthRepository(ref.watch(apiClientProvider), ref.watch(tokenStorageProvider)));
