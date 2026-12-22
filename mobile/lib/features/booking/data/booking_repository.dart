import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/providers.dart';
import '../../../core/utils/json.dart';
import 'booking.dart';

class BookingPage {
  const BookingPage(this.items, this.page, this.lastPage);
  final List<Booking> items;
  final int page, lastPage;
}

class BookingRepository {
  BookingRepository(this._ref);
  final Ref _ref;

  Future<BookingPage> list({int page = 1}) async {
    final res = await _ref.read(apiClientProvider).get('bookings', query: {'page': page, 'per_page': 10});
    final meta = asMap(res['meta']);
    return BookingPage(asList(res['data']).map(Booking.fromJson).toList(), toInt(meta['current_page'], page), toInt(meta['last_page'], page));
  }

  Future<Booking> detail(int id) async {
    final res = await _ref.read(apiClientProvider).get('bookings/$id');
    return Booking.fromJson(asMap(res['data']));
  }

  Future<Booking> create(Map<String, dynamic> payload) async {
    final res = await _ref.read(apiClientProvider).post('bookings', data: payload);
    return Booking.fromJson(asMap(res['data']));
  }

  Future<Booking> cancel(int id) async {
    final res = await _ref.read(apiClientProvider).patch('bookings/$id/cancel');
    return Booking.fromJson(asMap(res['data']));
  }
}

final bookingRepositoryProvider = Provider((ref) => BookingRepository(ref));

final bookingDetailProvider =
    FutureProvider.family<Booking, int>((ref, id) => ref.watch(bookingRepositoryProvider).detail(id));

class BookingListState {
  const BookingListState({this.items = const [], this.page = 0, this.hasMore = false, this.loadingMore = false});
  final List<Booking> items;
  final int page;
  final bool hasMore, loadingMore;
}

class BookingListController extends AsyncNotifier<BookingListState> {
  @override
  Future<BookingListState> build() async {
    final r = await ref.read(bookingRepositoryProvider).list();
    return BookingListState(items: r.items, page: r.page, hasMore: r.page < r.lastPage);
  }

  Future<void> refresh() async {
    state = await AsyncValue.guard(() => build());
  }

  Future<void> loadMore() async {
    final s = state.value;
    if (s == null || !s.hasMore || s.loadingMore) return;
    state = AsyncData(BookingListState(items: s.items, page: s.page, hasMore: true, loadingMore: true));
    try {
      final r = await ref.read(bookingRepositoryProvider).list(page: s.page + 1);
      state = AsyncData(BookingListState(items: [...s.items, ...r.items], page: r.page, hasMore: r.page < r.lastPage));
    } catch (_) {
      state = AsyncData(BookingListState(items: s.items, page: s.page, hasMore: true));
    }
  }
}

final bookingListProvider = AsyncNotifierProvider<BookingListController, BookingListState>(BookingListController.new);
