import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../shared/widgets/panel_page.dart';
import '../../../shared/widgets/reveal.dart';
import '../../../shared/widgets/segmented_pills.dart';
import '../../../shared/widgets/skeleton.dart';
import '../../../shared/widgets/state_views.dart';
import 'mountain_card.dart';
import 'mountain_list_controller.dart';

class DestinationsScreen extends ConsumerStatefulWidget {
  const DestinationsScreen({super.key});
  @override
  ConsumerState<DestinationsScreen> createState() => _DestinationsScreenState();
}

class _DestinationsScreenState extends ConsumerState<DestinationsScreen> {
  final _search = TextEditingController();
  final _scroll = ScrollController();
  Timer? _debounce;

  @override
  void initState() {
    super.initState();
    _scroll.addListener(() {
      if (_scroll.position.pixels > _scroll.position.maxScrollExtent - 300) {
        ref.read(mountainListProvider.notifier).loadMore();
      }
    });
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _search.dispose();
    _scroll.dispose();
    super.dispose();
  }

  void _onSearch(String v) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 450), () => ref.read(mountainListProvider.notifier).setFilter(q: v.trim()));
  }

  @override
  Widget build(BuildContext context) {
    final async = ref.watch(mountainListProvider);
    final ctrl = ref.read(mountainListProvider.notifier);
    final st = async.value;
    final diff = st?.difficulty;
    final items = st?.items ?? const [];
    final loadingFirst = st == null && async.isLoading;
    final failed = st == null && async.hasError;
    final empty = st != null && items.isEmpty;
    final count = loadingFirst ? 3 : (failed || empty ? 1 : items.length + ((st?.loadingMore ?? false) ? 1 : 0));
    return RefreshIndicator(
      edgeOffset: MediaQuery.of(context).padding.top + kHeaderSpace,
      onRefresh: ctrl.refresh,
      child: PanelListBuilder(
        controller: _scroll,
        header: [
          TextField(
            controller: _search, onChanged: _onSearch, textInputAction: TextInputAction.search,
            decoration: InputDecoration(
              hintText: 'Cari gunung, kota, atau lokasi', prefixIcon: const Icon(Icons.search),
              suffixIcon: _search.text.isEmpty ? null : IconButton(
                tooltip: 'Hapus pencarian', icon: const Icon(Icons.close),
                onPressed: () { _search.clear(); ctrl.setFilter(q: ''); setState(() {}); },
              ),
            ),
          ),
          const SizedBox(height: 12),
          SegmentedPills<String?>(
            options: const [null, 'Mudah', 'Sedang', 'Sulit'], value: diff, label: (d) => d ?? 'Semua',
            onChanged: (d) => ctrl.setFilter(difficulty: d, clearDifficulty: d == null),
          ),
        ],
        itemCount: count,
        itemBuilder: (_, i) {
          if (loadingFirst) return const Skeleton(height: 130, radius: 14);
          if (failed) return ErrorState(error: async.error!, onRetry: ctrl.refresh);
          if (empty) return const EmptyState(icon: Icons.landscape_outlined, title: 'Gunung tidak ditemukan', message: 'Coba kata kunci atau filter lain.');
          if (i >= items.length) return const Center(child: Padding(padding: EdgeInsets.all(8), child: CircularProgressIndicator()));
          return Reveal(index: i, child: MountainCard(items[i], onTap: () => context.push('/destinasi/${items[i].slug}')));
        },
      ),
    );
  }
}
