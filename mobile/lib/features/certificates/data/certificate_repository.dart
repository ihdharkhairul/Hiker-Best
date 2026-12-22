import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/providers.dart';
import '../../../core/utils/json.dart';
import 'certificate.dart';

final certificatesProvider = FutureProvider<List<Certificate>>((ref) async {
  final res = await ref.watch(apiClientProvider).get('certificates');
  return asList(res['data']).map(Certificate.fromJson).toList();
});

final certificateDetailProvider = FutureProvider.family<Certificate, int>((ref, id) async {
  final res = await ref.watch(apiClientProvider).get('certificates/$id');
  return Certificate.fromJson(asMap(res['data']));
});

/// Verifikasi keaslian lewat endpoint publik (sama dengan halaman verifikasi web).
final certificateVerifyProvider = FutureProvider.family<CertificateCheck, String>((ref, number) async {
  final res = await ref.watch(apiClientProvider).get('certificates/verify/${Uri.encodeComponent(number)}');
  return CertificateCheck(
    res['valid'] == true,
    res['certificate'] is Map ? Certificate.fromJson(asMap(res['certificate'])) : null,
  );
});
