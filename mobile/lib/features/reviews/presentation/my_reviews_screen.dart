import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/api_exception.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/state_views.dart';
import '../../../shared/widgets/status_chip.dart';
import '../data/review.dart';
import '../data/review_repository.dart';
import 'review_form_screen.dart';
import 'review_widgets.dart';

class MyReviewsScreen extends ConsumerWidget {
  const MyReviewsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) => DefaultTabController(
        length: 2,
        child: Scaffold(
          appBar: AppBar(title: const Text('Ulasan'), bottom: const TabBar(tabs: [Tab(text: 'Ulasan saya'), Tab(text: 'Ulasan platform')])),
          body: const TabBarView(children: [_Mine(), _Platform()]),
        ),
      );
}

class _Mine extends ConsumerWidget {
  const _Mine();

  Future<void> _delete(BuildContext context, WidgetRef ref, Review r) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Hapus ulasan?'),
        content: const Text('Tindakan ini tidak bisa dibatalkan.'),
        actions: [TextButton(onPressed: () => Navigator.of(c).pop(false), child: const Text('Batal')), TextButton(onPressed: () => Navigator.of(c).pop(true), child: const Text('Hapus'))],
      ),
    );
    if (ok != true) return;
    try {
      await ref.read(reviewRepositoryProvider).delete(r.id);
      if (context.mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Ulasan dihapus.')));
    } on ApiException catch (e) {
      if (context.mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    Future<void> open(Widget w) async {
      await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => w));
    }
    return AsyncBody(
      value: ref.watch(myReviewsProvider),
      onRefresh: () async => ref.refresh(myReviewsProvider.future),
      builder: (d) => ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        children: [
          Text('Namamu disensor di halaman publik.', style: TextStyle(color: p.mute)),
          const SizedBox(height: 12),
          Text('Menunggu ulasanmu', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
          if (d.reviewable.isEmpty)
            Padding(padding: const EdgeInsets.symmetric(vertical: 8), child: Text('Belum ada pendakian selesai yang menunggu ulasan.', style: TextStyle(color: p.mute))),
          for (final b in d.reviewable)
            Padding(
              padding: const EdgeInsets.only(top: 8),
              child: HbCard(
                child: Row(children: [
                  Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(b.mountainName, style: const TextStyle(fontWeight: FontWeight.w800)),
                    Text('${b.code} · ${formatDate(b.hikeDate)}', style: TextStyle(color: p.mute, fontSize: 12)),
                  ])),
                  FilledButton(
                    onPressed: () => open(ReviewFormScreen(type: 'mountain', bookingId: b.bookingId, heading: 'Ulasan ${b.mountainName}')),
                    child: const Text('Tulis'),
                  ),
                ]),
              ),
            ),
          const SizedBox(height: 8),
          if (!d.hasPlatformReview)
            OutlinedButton.icon(
              icon: const Icon(Icons.rate_review_outlined), label: const Text('Ulas platform HikerBest'),
              onPressed: () => open(const ReviewFormScreen(type: 'platform', heading: 'Ulasan platform HikerBest')),
            ),
          const SizedBox(height: 20),
          Text('Ulasan saya', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
          if (d.mine.isEmpty) const Padding(padding: EdgeInsets.only(top: 8), child: Text('Belum ada ulasan.')),
          for (final r in d.mine)
            Padding(
              padding: const EdgeInsets.only(top: 8),
              child: HbCard(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Expanded(child: Text(r.type == 'platform' ? 'Platform HikerBest' : (r.mountainName ?? 'Gunung'), style: const TextStyle(fontWeight: FontWeight.w800))),
                    if (r.isHidden) const StatusChip('Disembunyikan admin', tone: StatusTone.warn),
                  ]),
                  const SizedBox(height: 6),
                  ReviewTile(r),
                  Row(mainAxisAlignment: MainAxisAlignment.end, children: [
                    TextButton.icon(onPressed: () => open(ReviewFormScreen(type: r.type, existing: r)), icon: const Icon(Icons.edit_outlined, size: 18), label: const Text('Ubah')),
                    TextButton.icon(onPressed: () => _delete(context, ref, r), icon: Icon(Icons.delete_outline, size: 18, color: p.danger), label: Text('Hapus', style: TextStyle(color: p.danger))),
                  ]),
                ]),
              ),
            ),
        ],
      ),
    );
  }
}

class _Platform extends ConsumerWidget {
  const _Platform();

  @override
  Widget build(BuildContext context, WidgetRef ref) => AsyncBody(
        value: ref.watch(platformReviewsProvider),
        onRefresh: () async => ref.refresh(platformReviewsProvider.future),
        builder: (l) {
          if (l.items.isEmpty) return const EmptyState(icon: Icons.rate_review_outlined, title: 'Belum ada ulasan platform');
          return ListView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(16),
            children: [
              RatingSummaryView(l.summary),
              const Divider(height: 28),
              for (final r in l.items) Padding(padding: const EdgeInsets.only(bottom: 16), child: ReviewTile(r)),
            ],
          );
        },
      );
}
