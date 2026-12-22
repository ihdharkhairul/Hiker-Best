import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../shared/widgets/async_body.dart';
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
    final diff = async.value?.difficulty;
    return Scaffold(
      appBar: AppBar(title: const Text('Destinasi')),
      body: Column(children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 8),
          child: TextField(
            controller: _search, onChanged: _onSearch, textInputAction: TextInputAction.search,
            decoration: InputDecoration(
              hintText: 'Cari gunung, kota, atau lokasi', prefixIcon: const Icon(Icons.search),
              suffixIcon: _search.text.isEmpty ? null : IconButton(
                tooltip: 'Hapus pencarian', icon: const Icon(Icons.close),
                onPressed: () { _search.clear(); ctrl.setFilter(q: ''); setState(() {}); },
              ),
            ),
          ),
        ),
        SizedBox(
          height: 44,
          child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 16), children: [
            for (final d in const [null, 'Mudah', 'Sedang', 'Sulit'])
              Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  label: Text(d ?? 'Semua'), selected: diff == d,
                  onSelected: (_) => ctrl.setFilter(difficulty: d, clearDifficulty: d == null),
                ),
              ),
          ]),
        ),
        Expanded(
          child: AsyncBody(
            value: async,
            onRefresh: ctrl.refresh,
            builder: (s) {
              if (s.items.isEmpty) {
                return const EmptyState(icon: Icons.landscape_outlined, title: 'Gunung tidak ditemukan', message: 'Coba kata kunci atau filter lain.');
              }
              return ListView.separated(
                controller: _scroll,
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(16),
                itemCount: s.items.length + (s.loadingMore ? 1 : 0),
                separatorBuilder: (_, _) => const SizedBox(height: 12),
                itemBuilder: (_, i) => i >= s.items.length
                    ? const Center(child: Padding(padding: EdgeInsets.all(8), child: CircularProgressIndicator()))
                    : MountainCard(s.items[i], onTap: () => context.push('/destinasi/${s.items[i].slug}')),
              );
            },
          ),
        ),
      ]),
    );
  }
}
