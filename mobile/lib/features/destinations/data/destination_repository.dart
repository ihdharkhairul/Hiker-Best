import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/providers.dart';
import '../../../core/utils/json.dart';
import 'mountain.dart';

class DestinationRepository {
  DestinationRepository(this._ref);
  final Ref _ref;

  Future<MountainPage> list({int page = 1, String? q, String? difficulty}) async {
    final res = await _ref.read(apiClientProvider).get('mountains', query: {
      'page': page, 'per_page': 12,
      if (q != null && q.isNotEmpty) 'q': q,
      'difficulty': ?difficulty,
    });
    final meta = asMap(res['meta']);
    return MountainPage(
      asList(res['data']).map(Mountain.fromJson).toList(),
      toInt(meta['current_page'], page),
      toInt(meta['last_page'], page),
    );
  }

  /// Semua gunung (untuk peta dan pemilih booking).
  Future<List<Mountain>> all() async {
    final out = <Mountain>[];
    var page = 1;
    while (true) {
      final res = await _ref.read(apiClientProvider).get('mountains', query: {'page': page, 'per_page': 50});
      out.addAll(asList(res['data']).map(Mountain.fromJson));
      if (page >= toInt(asMap(res['meta'])['last_page'], 1)) return out;
      page++;
    }
  }

  Future<MountainDetail> detail(String slug) async {
    final res = await _ref.read(apiClientProvider).get('mountains/$slug');
    return MountainDetail(
      Mountain.fromJson(asMap(res['data'])),
      asList(res['related']).map(Mountain.fromJson).toList(),
    );
  }
}

final destinationRepositoryProvider = Provider((ref) => DestinationRepository(ref));

final allMountainsProvider = FutureProvider<List<Mountain>>((ref) => ref.watch(destinationRepositoryProvider).all());

final mountainDetailProvider = FutureProvider.family<MountainDetail, String>(
    (ref, slug) => ref.watch(destinationRepositoryProvider).detail(slug));
