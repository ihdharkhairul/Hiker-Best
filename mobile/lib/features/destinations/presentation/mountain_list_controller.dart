import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../data/destination_repository.dart';
import '../data/mountain.dart';

class MountainListState {
  const MountainListState({this.items = const [], this.page = 0, this.hasMore = true, this.q = '', this.difficulty, this.loadingMore = false});
  final List<Mountain> items;
  final int page;
  final bool hasMore, loadingMore;
  final String q;
  final String? difficulty;

  MountainListState copy({List<Mountain>? items, int? page, bool? hasMore, String? q, String? difficulty, bool clearDifficulty = false, bool? loadingMore}) =>
      MountainListState(
        items: items ?? this.items, page: page ?? this.page, hasMore: hasMore ?? this.hasMore,
        q: q ?? this.q, difficulty: clearDifficulty ? null : (difficulty ?? this.difficulty),
        loadingMore: loadingMore ?? this.loadingMore,
      );
}

/// Daftar gunung berhalaman dengan pencarian dan filter kesulitan (dilakukan server).
class MountainListController extends AsyncNotifier<MountainListState> {
  @override
  Future<MountainListState> build() => _fetch(const MountainListState());

  Future<MountainListState> _fetch(MountainListState s) async {
    final r = await ref.read(destinationRepositoryProvider).list(page: 1, q: s.q, difficulty: s.difficulty);
    return s.copy(items: r.items, page: r.page, hasMore: r.hasMore, loadingMore: false);
  }

  Future<void> refresh() async {
    final s = state.value ?? const MountainListState();
    state = await AsyncValue.guard(() => _fetch(s));
  }

  Future<void> setFilter({String? q, String? difficulty, bool clearDifficulty = false}) async {
    final s = (state.value ?? const MountainListState()).copy(q: q, difficulty: difficulty, clearDifficulty: clearDifficulty);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() => _fetch(s));
  }

  Future<void> loadMore() async {
    final s = state.value;
    if (s == null || !s.hasMore || s.loadingMore) return;
    state = AsyncData(s.copy(loadingMore: true));
    try {
      final r = await ref.read(destinationRepositoryProvider).list(page: s.page + 1, q: s.q, difficulty: s.difficulty);
      state = AsyncData(s.copy(items: [...s.items, ...r.items], page: r.page, hasMore: r.hasMore, loadingMore: false));
    } catch (_) {
      state = AsyncData(s.copy(loadingMore: false));
    }
  }
}

final mountainListProvider = AsyncNotifierProvider<MountainListController, MountainListState>(MountainListController.new);
