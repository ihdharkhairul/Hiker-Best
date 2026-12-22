import '../../../core/utils/json.dart';

const mountainCategories = ['Jalur', 'Pemandangan', 'Fasilitas', 'Keamanan', 'Kebersihan', 'Pelayanan'];
const platformCategories = ['Booking', 'Aplikasi', 'Layanan', 'Saran'];
const maxReviewPhotos = 4;
const maxReviewPhotoBytes = 4 * 1024 * 1024;

class Review {
  const Review({required this.id, required this.type, this.category, required this.rating, this.title, required this.body, this.photos = const [], required this.author, this.verified = false, this.createdAt, this.isHidden = false, this.mountainName, this.bookingId});
  final int id, rating;
  final String type, body, author;
  final String? category, title, createdAt, mountainName;
  final List<String> photos;
  final bool verified, isHidden;
  final int? bookingId;

  factory Review.fromJson(Map<String, dynamic> j) => Review(
        id: toInt(j['id']),
        type: (j['type'] ?? 'mountain').toString(),
        category: j['category'] as String?,
        rating: toInt(j['rating']),
        title: j['title'] as String?,
        body: (j['body'] ?? '').toString(),
        photos: (j['photos'] is List) ? (j['photos'] as List).map((e) => e.toString()).toList() : const [],
        author: (j['author'] ?? '').toString(),
        verified: j['verified'] == true,
        createdAt: j['created_at'] as String?,
        isHidden: j['is_hidden'] == true || j['is_hidden'] == 1,
        mountainName: asMap(j['mountain'])['name'] as String?,
        bookingId: j['booking_id'] == null ? null : toInt(j['booking_id']),
      );
}

class ReviewSummary {
  const ReviewSummary(this.average, this.count, this.distribution);
  final double average;
  final int count;
  final Map<int, int> distribution;

  factory ReviewSummary.fromJson(Map<String, dynamic> j) {
    final d = asMap(j['distribution']);
    return ReviewSummary(toDouble(j['average']) ?? 0, toInt(j['count']), {for (final s in [5, 4, 3, 2, 1]) s: toInt(d['$s'])});
  }
}

class ReviewList {
  const ReviewList(this.summary, this.items, this.page, this.lastPage);
  final ReviewSummary summary;
  final List<Review> items;
  final int page, lastPage;
}

class Reviewable {
  const Reviewable({required this.bookingId, required this.code, required this.hikeDate, required this.mountainName});
  final int bookingId;
  final String code, hikeDate, mountainName;
}

class MyReviewsData {
  const MyReviewsData(this.mine, this.reviewable, this.hasPlatformReview);
  final List<Review> mine;
  final List<Reviewable> reviewable;
  final bool hasPlatformReview;
}
