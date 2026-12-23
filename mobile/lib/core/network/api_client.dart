import 'dart:async';
import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import '../config/app_config.dart';
import '../storage/token_storage.dart';
import 'api_exception.dart';

/// Satu-satunya klien HTTP. Menambah Bearer token, memetakan error ke [ApiException],
/// dan memanggil [onUnauthorized] saat 401 (token kedaluwarsa / akun nonaktif).
class ApiClient {
  ApiClient(this._tokens, {Dio? dio}) : _dio = dio ?? Dio() {
    _dio.options
      ..baseUrl = _dio.options.baseUrl.isEmpty ? AppConfig.apiRoot : _dio.options.baseUrl
      ..connectTimeout = const Duration(seconds: 15)
      ..receiveTimeout = const Duration(seconds: 30)
      ..headers = {'Accept': 'application/json'};
    _dio.interceptors.add(InterceptorsWrapper(onRequest: (o, h) async {
      final t = await _tokens.read();
      if (t != null) o.headers['Authorization'] = 'Bearer $t';
      h.next(o);
    }));
  }

  final Dio _dio;
  final TokenStorage _tokens;

  /// Diisi oleh lapisan auth: dipanggil pada 401 saat sedang punya token.
  FutureOr<void> Function()? onUnauthorized;

  /// Sinyal koneksi untuk indikator offline/server: true = terhubung, false = gagal jaringan/5xx.
  final StreamController<bool> _reach = StreamController<bool>.broadcast();
  Stream<bool> get reachability => _reach.stream;

  /// Jumlah request yang sedang berjalan (untuk pil "Memuat data" di atas layar).
  final ValueNotifier<int> pending = ValueNotifier<int>(0);

  Future<dynamic> get(String path, {Map<String, dynamic>? query}) =>
      _send(() => _dio.get(path, queryParameters: query));

  Future<dynamic> post(String path, {Object? data}) => _send(() => _dio.post(path, data: data));

  Future<dynamic> patch(String path, {Object? data}) => _send(() => _dio.patch(path, data: data));

  Future<dynamic> delete(String path) => _send(() => _dio.delete(path));

  /// Unggah multipart (foto profil, bukti, ulasan).
  Future<dynamic> postForm(String path, FormData form) => _send(() => _dio.post(path, data: form));

  Future<dynamic> _send(Future<Response> Function() call) async {
    pending.value++;
    try {
      final r = await call();
      _reach.add(true);
      return r.data;
    } on DioException catch (e) {
      throw await _map(e);
    } finally {
      pending.value = pending.value > 0 ? pending.value - 1 : 0;
    }
  }

  Future<ApiException> _map(DioException e) async {
    final code = e.response?.statusCode;
    if (code == null) {
      _reach.add(false);
      return ApiException(ApiErrorKind.network,
          'Tidak bisa terhubung ke server. Periksa koneksi internet Anda.');
    }
    _reach.add(code < 500);
    final data = e.response?.data;
    final msg = data is Map && data['message'] is String ? data['message'] as String : null;
    switch (code) {
      case 401:
        if (await _tokens.read() != null) {
          await _tokens.clear();
          await onUnauthorized?.call();
        }
        return ApiException(ApiErrorKind.unauthorized,
            msg ?? 'Sesi Anda berakhir. Silakan masuk kembali.', statusCode: code);
      case 403:
        return ApiException(ApiErrorKind.forbidden, msg ?? 'Akses ditolak.', statusCode: code);
      case 404:
        return ApiException(ApiErrorKind.notFound, 'Data tidak ditemukan.', statusCode: code);
      case 422:
        final fields = <String, String>{};
        if (data is Map && data['errors'] is Map) {
          (data['errors'] as Map).forEach((k, v) {
            fields[k.toString()] = v is List && v.isNotEmpty ? v.first.toString() : v.toString();
          });
        }
        return ApiException(ApiErrorKind.validation,
            fields.isNotEmpty ? fields.values.first : (msg ?? 'Data tidak valid.'),
            statusCode: code, fieldErrors: fields);
      case 429:
        return ApiException(ApiErrorKind.tooMany,
            'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.', statusCode: code);
      default:
        if (code >= 500) {
          return ApiException(ApiErrorKind.server,
              'Server sedang bermasalah. Coba lagi beberapa saat lagi.', statusCode: code);
        }
        return ApiException(ApiErrorKind.other, msg ?? 'Terjadi kesalahan.', statusCode: code);
    }
  }
}
