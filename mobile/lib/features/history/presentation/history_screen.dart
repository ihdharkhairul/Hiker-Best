import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/network/providers.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../core/utils/json.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/state_views.dart';
import '../../../shared/widgets/status_chip.dart';
import '../../booking/data/booking.dart';
import '../../certificates/data/certificate.dart';

class HistoryEntry {
  const HistoryEntry(this.booking, this.certificate);
  final Booking booking;
  final Certificate? certificate;
}

/// Riwayat = booking berstatus selesai, dicocokkan dengan sertifikatnya lewat booking_id (seperti web).
final historyProvider = FutureProvider<List<HistoryEntry>>((ref) async {
  final api = ref.watch(apiClientProvider);
  final results = await Future.wait([api.get('bookings', query: {'per_page': 100}), api.get('history')]);
  final certs = {for (final c in asList(results[1]['data']).map(Certificate.fromJson)) c.bookingId: c};
  return asList(results[0]['data'])
      .map(Booking.fromJson)
      .where((b) => b.status == 'completed')
      .map((b) => HistoryEntry(b, certs[b.id]))
      .toList();
});

class HistoryScreen extends ConsumerWidget {
  const HistoryScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    return Scaffold(
      appBar: AppBar(title: const Text('Riwayat Pendakian')),
      body: AsyncBody(
        value: ref.watch(historyProvider),
        onRefresh: () async => ref.refresh(historyProvider.future),
        builder: (list) {
          if (list.isEmpty) {
            return const EmptyState(icon: Icons.history, title: 'Belum ada pendakian selesai', message: 'Riwayat muncul setelah admin menandai pendakianmu selesai.');
          }
          return ListView.separated(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(16),
            itemCount: list.length,
            separatorBuilder: (_, _) => const SizedBox(height: 12),
            itemBuilder: (_, i) {
              final e = list[i];
              final b = e.booking;
              return HbCard(
                onTap: () => context.push('/booking/${b.id}'),
                child: Row(children: [
                  HbIconTile(Icons.landscape_outlined, tone: p.ok),
                  const SizedBox(width: 14),
                  Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text('${b.mountain?.name ?? 'Gunung'}${b.mountain != null ? ' · ${b.mountain!.altitude} mdpl' : ''}', style: const TextStyle(fontWeight: FontWeight.w800)),
                    Text('${formatDate(b.hikeDate)}${b.trail != null ? ' · Jalur ${b.trail}' : ''} · ${b.isCamp ? 'Berkemah' : 'Tektok'}', style: TextStyle(color: p.mute, fontSize: 13)),
                    const SizedBox(height: 6),
                    e.certificate != null
                        ? StatusChip(e.certificate!.number, tone: StatusTone.ok, icon: Icons.workspace_premium_outlined)
                        : const StatusChip('Sertifikat belum terbit', tone: StatusTone.warn),
                  ])),
                ]),
              );
            },
          );
        },
      ),
    );
  }
}
