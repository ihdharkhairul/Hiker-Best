import '../../../core/utils/json.dart';

class MountainImage {
  const MountainImage(this.url, this.caption);
  final String url;
  final String? caption;
}

class Mountain {
  const Mountain({
    required this.id, required this.name, required this.slug, required this.location, required this.city,
    required this.altitude, required this.difficulty, required this.ticketPrice, required this.quota,
    required this.status, required this.ratingAvg, required this.ratingCount, required this.trails,
    required this.hasOfflineMap, this.description, this.estDuration, this.latitude, this.longitude,
    this.thumbnailUrl, this.images = const [],
  });

  final int id, altitude, quota, ratingCount;
  final String name, slug, location, city, difficulty, status;
  final String? description, estDuration, thumbnailUrl;
  final double ticketPrice, ratingAvg;
  final double? latitude, longitude;
  final List<String> trails;
  final bool hasOfflineMap;
  final List<MountainImage> images;

  bool get isOpen => status == 'open';

  factory Mountain.fromJson(Map<String, dynamic> j) => Mountain(
        id: toInt(j['id']),
        name: (j['name'] ?? '') as String,
        slug: (j['slug'] ?? '') as String,
        location: (j['location'] ?? '') as String,
        city: (j['city'] ?? '') as String,
        altitude: toInt(j['altitude']),
        difficulty: (j['difficulty'] ?? '') as String,
        description: j['description'] as String?,
        estDuration: j['est_duration'] as String?,
        ticketPrice: toDouble(j['ticket_price']) ?? 0,
        quota: toInt(j['quota']),
        status: (j['status'] ?? 'open') as String,
        ratingAvg: toDouble(j['rating_avg']) ?? 0,
        ratingCount: toInt(j['rating_count']),
        latitude: toDouble(j['latitude']),
        longitude: toDouble(j['longitude']),
        trails: (j['trails'] is List) ? (j['trails'] as List).map((e) => e.toString()).toList() : const [],
        hasOfflineMap: j['has_offline_map'] == true,
        thumbnailUrl: j['thumbnail_url'] as String?,
        images: asList(j['images']).map((i) => MountainImage(i['url'] as String, i['caption'] as String?)).toList(),
      );
}

class MountainPage {
  const MountainPage(this.items, this.page, this.lastPage);
  final List<Mountain> items;
  final int page, lastPage;
  bool get hasMore => page < lastPage;
}

class MountainDetail {
  const MountainDetail(this.mountain, this.related);
  final Mountain mountain;
  final List<Mountain> related;
}
