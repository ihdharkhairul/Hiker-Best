import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/state_views.dart';
import '../data/weather_repository.dart';
import 'weather_widgets.dart';

class WeatherScreen extends ConsumerWidget {
  const WeatherScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    return Scaffold(
      appBar: AppBar(title: const Text('Cuaca Gunung')),
      body: AsyncBody(
        value: ref.watch(weatherAllProvider),
        onRefresh: () async => ref.refresh(weatherAllProvider.future),
        builder: (list) {
          if (list.isEmpty) return const EmptyState(icon: Icons.cloud_off_outlined, title: 'Belum ada data cuaca');
          return ListView.separated(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(16),
            itemCount: list.length + 1,
            separatorBuilder: (_, _) => const SizedBox(height: 12),
            itemBuilder: (_, i) {
              if (i == list.length) {
                return Text('Sumber data: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)',
                    textAlign: TextAlign.center, style: TextStyle(color: p.mute, fontSize: 12));
              }
              final w = list[i];
              return HbCard(
                onTap: () => context.push('/persiapan/cuaca/${w.slug}'),
                child: Row(children: [
                  Icon(weatherIcon(w.current?.condition ?? ''), size: 36, color: p.info),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(w.name, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                      const SizedBox(height: 2),
                      Text(w.current == null ? (w.note ?? 'Data belum tersedia') : w.current!.condition, style: TextStyle(color: p.mute)),
                      if (w.current != null) ...[const SizedBox(height: 8), WeatherMetrics(w.current!)],
                    ]),
                  ),
                  if (w.current != null) safetyChip(w.current!.level),
                ]),
              );
            },
          );
        },
      ),
    );
  }
}
