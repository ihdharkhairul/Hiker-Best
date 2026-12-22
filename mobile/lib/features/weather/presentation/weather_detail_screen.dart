import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/skeleton.dart';
import '../data/weather_repository.dart';
import 'weather_widgets.dart';

class WeatherDetailScreen extends ConsumerWidget {
  const WeatherDetailScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    final prov = weatherDetailProvider(slug);
    return Scaffold(
      appBar: AppBar(title: const Text('Detail Cuaca')),
      body: AsyncBody(
        value: ref.watch(prov),
        onRefresh: () async => ref.refresh(prov.future),
        loading: ListView(padding: const EdgeInsets.all(16), children: [Skeleton(height: 140, radius: 14), const SizedBox(height: 12), Skeleton(height: 220, radius: 14)]),
        builder: (w) => ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          children: [
            Text(w.name, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
            if (w.altitude != null) Text('${w.altitude} mdpl', style: TextStyle(color: p.mute)),
            const SizedBox(height: 12),
            if (w.current != null)
              HbCard(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Icon(weatherIcon(w.current!.condition), size: 44, color: p.info),
                    const SizedBox(width: 12),
                    Expanded(child: Text(w.current!.condition, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800))),
                    safetyChip(w.current!.level),
                  ]),
                  const SizedBox(height: 12),
                  WeatherMetrics(w.current!),
                  if (w.current!.reasons.isNotEmpty) ...[
                    const SizedBox(height: 10),
                    Text(w.current!.reasons.join(', '), style: TextStyle(color: p.warn, fontWeight: FontWeight.w600)),
                  ],
                ]),
              ),
            if (w.note != null) Padding(padding: const EdgeInsets.only(top: 10), child: Text(w.note!, style: TextStyle(color: p.mute, height: 1.4))),
            const SizedBox(height: 16),
            if (w.forecast.isNotEmpty) Text('Prakiraan 3 hari', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
            for (final d in w.forecast)
              Padding(
                padding: const EdgeInsets.only(top: 10),
                child: HbCard(
                  padding: EdgeInsets.zero,
                  child: ExpansionTile(
                    shape: const Border(), collapsedShape: const Border(),
                    leading: Icon(weatherIcon(d.condition), color: p.info),
                    title: Text(formatDate(d.date), style: const TextStyle(fontWeight: FontWeight.w800)),
                    subtitle: Text('${d.min?.toStringAsFixed(0) ?? '-'}–${d.max?.toStringAsFixed(0) ?? '-'}°C · ${d.condition} · hujan ${d.rainMm} mm'),
                    children: [
                      for (final s in d.slots)
                        ListTile(
                          dense: true,
                          title: Text('${(s.time ?? '').length >= 16 ? s.time!.substring(11, 16) : '-'}  ${s.condition}'),
                          subtitle: Text('${s.temperature?.toStringAsFixed(0) ?? '-'}°C · ${s.humidity}% · angin ${s.windSpeed.toStringAsFixed(0)} km/j'),
                          trailing: safetyChip(s.level),
                        ),
                    ],
                  ),
                ),
              ),
            const SizedBox(height: 16),
            Text(w.attribution, textAlign: TextAlign.center, style: TextStyle(color: p.mute, fontSize: 12)),
            if (w.updatedAt != null) Text('Diperbarui: ${w.updatedAt}', textAlign: TextAlign.center, style: TextStyle(color: p.mute, fontSize: 12)),
          ],
        ),
      ),
    );
  }
}
