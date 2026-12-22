import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/providers.dart';

const maxProofBytes = 5 * 1024 * 1024;

class ProofRepository {
  ProofRepository(this._ref);
  final Ref _ref;

  /// POST bookings/{id}/proof (multipart). Server memvalidasi gambar, 5 MB, dan status booking.
  Future<void> upload(int bookingId, {required String peakPath, required String actPath, String? description}) async {
    final form = FormData.fromMap({
      'photo_peak': await MultipartFile.fromFile(peakPath),
      'photo_act': await MultipartFile.fromFile(actPath),
      if (description != null && description.trim().isNotEmpty) 'description': description.trim(),
    });
    await _ref.read(apiClientProvider).postForm('bookings/$bookingId/proof', form);
  }
}

final proofRepositoryProvider = Provider((ref) => ProofRepository(ref));
