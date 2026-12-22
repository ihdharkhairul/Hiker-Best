import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_button.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/net_image.dart';
import '../../../shared/widgets/skeleton.dart';
import '../../../shared/widgets/status_chip.dart';
import '../../checklist/data/checklist_repository.dart';
import '../../weather/data/weather_repository.dart';
import '../../weather/presentation/weather_widgets.dart';
import '../../reviews/data/review_repository.dart';
import '../../reviews/presentation/review_widgets.dart';
import '../data/destination_repository.dart';
import '../data/mountain.dart';
import 'mountain_card.dart';

class DestinationDetailScreen extends ConsumerWidget {
  const DestinationDetailScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final prov = mountainDetailProvider(slug);
    return Scaffold(
      appBar: AppBar(title: const Text('Detail Gunung')),
      body: AsyncBody(
        value: ref.watch(prov),
        onRefresh: () async => ref.refresh(prov.future),
        loading: ListView(padding: const EdgeInsets.all(16), children: [Skeleton(height: 220, radius: 14), const SizedBox(height: 16), Skeleton(height: 28, width: 200), const SizedBox(height: 12), Skeleton(height: 120, radius: 14)]),
        builder: (d) => _Body(d),
      ),
      bottomNavigationBar: ref.watch(prov).value?.mountain.isOpen == true
          ? SafeArea(child: Padding(padding: const EdgeInsets.fromLTRB(16, 8, 16, 12), child: HbButton(label: 'Pesan izin pendakian', icon: Icons.confirmation_number_outlined, onPressed: () => context.push('/pesan?gunung=$slug'))))
          : null,
    );
  }
}

class _Body extends ConsumerStatefulWidget {
  const _Body(this.d);
  final MountainDetail d;
  @override
  ConsumerState<_Body> createState() => _BodyState();
}

class _BodyState extends ConsumerState<_Body> {
  String _type = 'tektok';

  @override
  Widget build(BuildContext context) {
    final m = widget.d.mountain;
    final p = context.hb;
    final photos = [if (m.thumbnailUrl != null) m.thumbnailUrl!, ...m.images.map((i) => i.url)];
    final weather = ref.watch(weatherDetailProvider(m.slug));
    final req = ref.watch(checklistForTypeProvider(_type));
    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 32),
      children: [
        SizedBox(
          height: 220,
          child: photos.isEmpty
              ? const NetImage(null, height: 220, radius: 14)
              : PageView(children: [for (final u in photos) Padding(padding: const EdgeInsets.only(right: 4), child: NetImage(u, height: 220, radius: 14))]),
        ),
        if (photos.length > 1) Center(child: Padding(padding: const EdgeInsets.only(top: 6), child: Text('Geser untuk melihat ${photos.length} foto', style: TextStyle(color: p.mute, fontSize: 12)))),
        const SizedBox(height: 14),
        Text(m.name, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
        const SizedBox(height: 2),
        Text(m.location, style: TextStyle(color: p.mute)),
        const SizedBox(height: 10),
        Wrap(spacing: 8, runSpacing: 6, children: [
          difficultyChip(m.difficulty),
          StatusChip('${m.altitude} mdpl', icon: Icons.terrain),
          if (m.estDuration != null) StatusChip(m.estDuration!, icon: Icons.schedule),
          StatusChip(m.isOpen ? 'Dibuka' : 'Ditutup', tone: m.isOpen ? StatusTone.ok : StatusTone.danger),
          if (m.ratingCount > 0) StatusChip('${m.ratingAvg} (${m.ratingCount} ulasan)', tone: StatusTone.warn, icon: Icons.star_rounded),
        ]),
        const SizedBox(height: 14),
        HbCard(
          child: Row(children: [
            Expanded(child: _kv('Harga tiket', formatRupiah(m.ticketPrice), color: p.trail)),
            Expanded(child: _kv('Kuota', '${m.quota} pendaki')),
          ]),
        ),
        if (m.description != null && m.description!.isNotEmpty) ...[
          const SizedBox(height: 18),
          _h(context, 'Tentang gunung ini'),
          Text(m.description!, style: const TextStyle(height: 1.5)),
        ],
        if (m.trails.isNotEmpty) ...[
          const SizedBox(height: 18),
          _h(context, 'Jalur pendakian'),
          for (final t in m.trails)
            ListTile(dense: true, contentPadding: EdgeInsets.zero, leading: Icon(Icons.route_outlined, color: p.forest), title: Text(t)),
        ],
        const SizedBox(height: 18),
        _h(context, 'Persyaratan pendakian'),
        Text('Item wajib yang harus dicentang sebelum memesan izin.', style: TextStyle(color: p.mute)),
        const SizedBox(height: 8),
        SegmentedButton<String>(
          showSelectedIcon: false,
          segments: const [ButtonSegment(value: 'tektok', label: Text('Tektok')), ButtonSegment(value: 'camp', label: Text('Camping'))],
          selected: {_type},
          onSelectionChanged: (s) => setState(() => _type = s.first),
        ),
        req.when(
          loading: () => const Padding(padding: EdgeInsets.all(16), child: Center(child: CircularProgressIndicator())),
          error: (e, _) => Padding(padding: const EdgeInsets.all(12), child: Text(e.toString(), style: TextStyle(color: p.danger))),
          data: (items) => Column(children: [
            for (final it in items.where((i) => i.required))
              ListTile(dense: true, contentPadding: EdgeInsets.zero, leading: Icon(Icons.check_circle_outline, color: p.ok), title: Text(it.item)),
          ]),
        ),
        const SizedBox(height: 18),
        _h(context, 'Cuaca saat ini'),
        weather.when(
          loading: () => Skeleton(height: 90, radius: 14),
          error: (e, _) => Text('Cuaca belum dapat dimuat.', style: TextStyle(color: p.mute)),
          data: (w) => HbCard(
            onTap: () => context.push('/persiapan/cuaca/${m.slug}'),
            child: w.current == null
                ? Text(w.note ?? 'Data cuaca belum tersedia.', style: TextStyle(color: p.mute))
                : Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(children: [
                      Icon(weatherIcon(w.current!.condition), color: p.info),
                      const SizedBox(width: 8),
                      Expanded(child: Text(w.current!.condition, style: const TextStyle(fontWeight: FontWeight.w800))),
                      safetyChip(w.current!.level),
                    ]),
                    const SizedBox(height: 8),
                    WeatherMetrics(w.current!),
                    const SizedBox(height: 6),
                    Text('Sumber: BMKG. Ketuk untuk prakiraan 3 hari.', style: TextStyle(color: p.mute, fontSize: 12)),
                  ]),
          ),
        ),
        const SizedBox(height: 18),
        _h(context, 'Ulasan pendaki'),
        ref.watch(mountainReviewsProvider(m.slug)).when(
          loading: () => Skeleton(height: 100, radius: 14),
          error: (e, _) => Text('Ulasan belum dapat dimuat.', style: TextStyle(color: p.mute)),
          data: (l) => l.items.isEmpty
              ? Text('Belum ada ulasan untuk gunung ini.', style: TextStyle(color: p.mute))
              : Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  RatingSummaryView(l.summary),
                  const Divider(height: 24),
                  for (final r in l.items) Padding(padding: const EdgeInsets.only(bottom: 16), child: ReviewTile(r)),
                ]),
        ),
        if (widget.d.related.isNotEmpty) ...[
          const SizedBox(height: 18),
          _h(context, 'Gunung serupa'),
          for (final r in widget.d.related)
            Padding(padding: const EdgeInsets.only(bottom: 10), child: MountainCard(r, onTap: () => context.push('/destinasi/${r.slug}'))),
        ],
      ],
    );
  }

  Widget _h(BuildContext c, String t) =>
      Padding(padding: const EdgeInsets.only(bottom: 8), child: Text(t, style: Theme.of(c).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)));

  Widget _kv(String k, String v, {Color? color}) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(k, style: TextStyle(color: context.hb.mute, fontSize: 12)),
        const SizedBox(height: 2),
        Text(v, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 17, color: color)),
      ]);
}
