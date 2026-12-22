import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../storage/token_storage.dart';
import 'api_client.dart';

final tokenStorageProvider = Provider<TokenStorage>((_) => TokenStorage());

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient(ref.watch(tokenStorageProvider)));

/// Riverpod 3 mengulang provider yang gagal secara otomatis (layar tampak memuat terus untuk 401/422).
/// Aplikasi memakai tombol "Coba lagi" yang eksplisit, jadi pengulangan otomatis dimatikan.
Duration? noAutoRetry(int retryCount, Object error) => null;
