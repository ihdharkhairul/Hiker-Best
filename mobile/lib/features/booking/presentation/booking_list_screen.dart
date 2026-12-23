import 'package:flutter/material.dart';
import '../../../shared/widgets/panel_page.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/net_image.dart';
import '../../../shared/widgets/state_views.dart';
import '../data/booking_repository.dart';
import 'booking_widgets.dart';

class BookingListScreen extends ConsumerStatefulWidget {
  const BookingListScreen({super.key});
  @override
  ConsumerState<BookingListScreen> createState() => _State();
}

class _State extends ConsumerState<BookingListScreen> {
  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return PanelScreen(
      bottom: Align(
        alignment: Alignment.centerRight,
        child: FloatingActionButton.extended(
          onPressed: () => context.push('/pesan'),
          icon: const Icon(Icons.add),
          label: const Text('Pesan izin'),
        ),
      ),
      body: AsyncBody(
        value: ref.watch(bookingListProvider),
        onRefresh: () => ref.read(bookingListProvider.notifier).refresh(),
        builder: (s) {
          if (s.items.isEmpty) {
            return EmptyState(
              icon: Icons.confirmation_number_outlined, title: 'Belum ada booking',
              message: 'Pesan izin pendakian pertamamu.', action: 'Pesan izin', onAction: () => context.push('/pesan'),
            );
          }
          return NotificationListener<ScrollNotification>(
            onNotification: (n) {
              if (n.metrics.pixels > n.metrics.maxScrollExtent - 300) ref.read(bookingListProvider.notifier).loadMore();
              return false;
            },
            child: ListView.separated(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: kListPad,
            itemCount: s.items.length + (s.loadingMore ? 1 : 0),
            separatorBuilder: (_, _) => const SizedBox(height: 12),
            itemBuilder: (_, i) {
              if (i >= s.items.length) return const Center(child: Padding(padding: EdgeInsets.all(8), child: CircularProgressIndicator()));
              final b = s.items[i];
              return HbCard(
                padding: EdgeInsets.zero,
                onTap: () => context.push('/booking/${b.id}'),
                child: Row(children: [
                  NetImage(b.mountain?.thumbnailUrl, width: 88, height: 104),
                  Expanded(
                    child: Padding(
                      padding: const EdgeInsets.all(12),
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Row(children: [
                          Expanded(child: Text(b.mountain?.name ?? '-', maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16))),
                          bookingStatusChip(b.status),
                        ]),
                        const SizedBox(height: 4),
                        Text(b.code, style: TextStyle(color: p.mute, fontFamily: 'monospace', fontSize: 12)),
                        const SizedBox(height: 4),
                        Text('${formatDate(b.hikeDate)} · ${b.participants} orang · ${b.isCamp ? 'Camp' : 'Tektok'}', style: TextStyle(color: p.mute, fontSize: 13)),
                        const SizedBox(height: 4),
                        Text(formatRupiah(b.totalPrice), style: TextStyle(color: p.trail, fontWeight: FontWeight.w800)),
                      ]),
                    ),
                  ),
                ]),
              );
            },
          ));
        },
      ),
    );
  }
}
