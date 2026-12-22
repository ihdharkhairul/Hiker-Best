import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/providers.dart';
import '../../../core/utils/json.dart';
import 'review.dart';

ReviewList _parseList(dynamic res) {
  final meta = asMap(res['meta']);
  return ReviewList(
    ReviewSummary.fromJson(asMap(res['summary'])),
    asList(res['data']).map(Review.fromJson).toList(),
    toInt(meta['current_page'], 1),
    toInt(meta['last_page'], 1),
  );
}

/// Ulasan publik satu gunung (nama penulis sudah disensor server).
final mountainReviewsProvider = FutureProvider.family<ReviewList, String>((ref, slug) async =>
    _parseList(await ref.watch(apiClientProvider).get('mountains/$slug/reviews', query: {'per_page': 6})));

final platformReviewsProvider = FutureProvider<ReviewList>((ref) async =>
    _parseList(await ref.watch(apiClientProvider).get('reviews/platform', query: {'per_page': 20})));

final myReviewsProvider = FutureProvider<MyReviewsData>((ref) async {
  final api = ref.watch(apiClientProvider);
  final r = await Future.wait([api.get('my/reviews'), api.get('my/reviewable')]);
  return MyReviewsData(
    asList(r[0]['data']).map(Review.fromJson).toList(),
    asList(r[1]['data'])
        .map((e) => Reviewable(
              bookingId: toInt(e['booking_id']), code: (e['booking_code'] ?? '').toString(),
              hikeDate: (e['hike_date'] ?? '').toString(), mountainName: (asMap(e['mountain'])['name'] ?? '').toString(),
            ))
        .toList(),
    r[1]['has_platform_review'] == true,
  );
});

class ReviewRepository {
  ReviewRepository(this._ref);
  final Ref _ref;

  Future<void> create({required String type, int? bookingId, required String category, required int rating, String? title, required String body, List<String> photoPaths = const []}) async {
    final form = FormData.fromMap({
      'type': type,
      'booking_id': ?bookingId,
      'category': category,
      'rating': rating,
      if (title != null && title.trim().isNotEmpty) 'title': title.trim(),
      'body': body.trim(),
    });
    // Laravel butuh nama kolom 'photos[]' untuk array berkas.
    for (final p in photoPaths) {
      form.files.add(MapEntry('photos[]', await MultipartFile.fromFile(p)));
    }
    await _ref.read(apiClientProvider).postForm('reviews', form);
    _ref.invalidate(myReviewsProvider);
  }

  /// Edit lewat POST /reviews/{id} (multipart); foto lama dipertahankan.
  Future<void> update(int id, {required String category, required int rating, String? title, required String body}) async {
    final form = FormData.fromMap({
      'category': category,
      'rating': rating,
      'title': title?.trim() ?? '',
      'body': body.trim(),
    });
    await _ref.read(apiClientProvider).postForm('reviews/$id', form);
    _ref.invalidate(myReviewsProvider);
  }

  Future<void> delete(int id) async {
    await _ref.read(apiClientProvider).delete('reviews/$id');
    _ref.invalidate(myReviewsProvider);
  }
}

final reviewRepositoryProvider = Provider((ref) => ReviewRepository(ref));
