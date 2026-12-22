import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/config/app_config.dart';
import '../../../core/network/api_exception.dart';
import '../../../core/network/providers.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../core/utils/json.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/state_views.dart';
import '../../booking/data/booking.dart';

class OfflineMap {
  const OfflineMap({required this.available, this.url, this.filename, required this.note, required this.mountainName});
  final bool available;
  final String? url, filename;
  final String note, mountainName;

  factory OfflineMap.fromJson(Map<String, dynamic> j) => OfflineMap(
        available: j['available'] == true,
        url: AppConfig.fixAssetUrl(j['url'] as String?),
        filename: j['filename'] as String?,
        note: (j['note'] ?? '').toString(),
        mountainName: (asMap(j['mountain'])['name'] ?? '').toString(),
      );
}

/// Booking yang berhak atas peta offline: disetujui, berjalan, atau selesai.
final offlineEligibleProvider = FutureProvider<List<Booking>>((ref) async {
  final res = await ref.watch(apiClientProvider).get('bookings', query: {'per_page': 100});
  return asList(res['data']).map(Booking.fromJson).where((b) => b.hasOfflineMapAccess).toList();
});

final offlineMapProvider = FutureProvider.family<OfflineMap, int>((ref, bookingId) async =>
    OfflineMap.fromJson(asMap(await ref.watch(apiClientProvider).get('bookings/$bookingId/offline-map'))));

class OfflineMapsScreen extends ConsumerWidget {
  const OfflineMapsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) => Scaffold(
        appBar: AppBar(title: const Text('Peta Offline')),
        body: AsyncBody(
          value: ref.watch(offlineEligibleProvider),
          onRefresh: () async => ref.refresh(offlineEligibleProvider.future),
          builder: (list) {
            if (list.isEmpty) {
              return const EmptyState(icon: Icons.map_outlined, title: 'Belum ada peta untuk diunduh', message: 'Peta offline tersedia setelah booking-mu disetujui admin.');
            }
            return ListView.separated(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              itemCount: list.length + 1,
              separatorBuilder: (_, _) => const SizedBox(height: 12),
              itemBuilder: (_, i) => i == 0
                  ? Text('Unduh peta saat masih ada sinyal. Sinyal di jalur pendakian sering tidak tersedia.', style: TextStyle(color: context.hb.mute))
                  : _Item(list[i - 1]),
            );
          },
        ),
      );
}

class _Item extends ConsumerStatefulWidget {
  const _Item(this.b);
  final Booking b;
  @override
  ConsumerState<_Item> createState() => _ItemState();
}

class _ItemState extends ConsumerState<_Item> {
  bool _open = false;

  Future<void> _download(OfflineMap m) async {
    final ok = await launchUrl(Uri.parse(m.url!), mode: LaunchMode.externalApplication);
    if (!ok && mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Tidak dapat membuka tautan peta.')));
  }

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final b = widget.b;
    return HbCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(b.mountain?.name ?? '-', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
        Text('${b.code} · ${formatDate(b.hikeDate)}', style: TextStyle(color: p.mute, fontSize: 12)),
        const SizedBox(height: 10),
        if (!_open)
          OutlinedButton.icon(icon: const Icon(Icons.file_download_outlined), label: const Text('Buka peta offline'), onPressed: () => setState(() => _open = true))
        else
          ref.watch(offlineMapProvider(b.id)).when(
                loading: () => const Center(child: Padding(padding: EdgeInsets.all(8), child: CircularProgressIndicator())),
                error: (e, _) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(e is ApiException ? e.message : 'Gagal memuat.', style: TextStyle(color: p.danger)),
                  TextButton(onPressed: () => ref.invalidate(offlineMapProvider(b.id)), child: const Text('Coba lagi')),
                ]),
                data: (m) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(m.note, style: TextStyle(color: p.mute, height: 1.4)),
                  if (m.available && m.url != null) ...[
                    const SizedBox(height: 10),
                    SizedBox(width: double.infinity, child: FilledButton.icon(icon: const Icon(Icons.download_outlined), label: Text('Unduh ${m.filename ?? 'peta'}'), onPressed: () => _download(m))),
                  ],
                ]),
              ),
      ]),
    );
  }
}
