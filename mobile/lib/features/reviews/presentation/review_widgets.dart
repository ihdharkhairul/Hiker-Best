import 'package:flutter/material.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/net_image.dart';
import '../../../shared/widgets/status_chip.dart';
import '../data/review.dart';

class Stars extends StatelessWidget {
  const Stars(this.rating, {super.key, this.size = 16});
  final double rating;
  final double size;

  @override
  Widget build(BuildContext context) {
    final c = context.hb.warn;
    return Semantics(
      label: 'Rating ${rating.toStringAsFixed(1)} dari 5',
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        for (var i = 1; i <= 5; i++) Icon(rating >= i ? Icons.star_rounded : (rating >= i - .5 ? Icons.star_half_rounded : Icons.star_outline_rounded), size: size, color: c),
      ]),
    );
  }
}

/// Pemilih bintang 1-5 yang bisa disentuh.
class StarPicker extends StatelessWidget {
  const StarPicker({super.key, required this.value, required this.onChanged});
  final int value;
  final ValueChanged<int> onChanged;

  static const labels = ['', 'Buruk', 'Kurang', 'Cukup', 'Bagus', 'Luar biasa'];

  @override
  Widget build(BuildContext context) => Row(children: [
        for (var i = 1; i <= 5; i++)
          IconButton(
            tooltip: '$i bintang', onPressed: () => onChanged(i),
            icon: Icon(value >= i ? Icons.star_rounded : Icons.star_outline_rounded, size: 34, color: context.hb.warn),
          ),
        if (value > 0) Text(labels[value], style: const TextStyle(fontWeight: FontWeight.w700)),
      ]);
}

class ReviewTile extends StatelessWidget {
  const ReviewTile(this.r, {super.key, this.trailing});
  final Review r;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Row(children: [
        Stars(r.rating.toDouble()),
        const SizedBox(width: 8),
        if (r.category != null) StatusChip(r.category!),
        const Spacer(),
        ?trailing,
      ]),
      if (r.title != null && r.title!.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 6), child: Text(r.title!, style: const TextStyle(fontWeight: FontWeight.w800))),
      Padding(padding: const EdgeInsets.only(top: 4), child: Text(r.body, style: const TextStyle(height: 1.4))),
      if (r.photos.isNotEmpty)
        Padding(
          padding: const EdgeInsets.only(top: 8),
          child: SizedBox(
            height: 72,
            child: ListView.separated(
              scrollDirection: Axis.horizontal, itemCount: r.photos.length,
              separatorBuilder: (_, _) => const SizedBox(width: 6),
              itemBuilder: (_, i) => NetImage(r.photos[i], width: 72, height: 72, radius: 8),
            ),
          ),
        ),
      const SizedBox(height: 6),
      Row(children: [
        Text('${r.author.isEmpty ? 'Pendaki' : r.author} · ${formatDate(r.createdAt)}', style: TextStyle(color: p.mute, fontSize: 12)),
        if (r.verified) ...[const SizedBox(width: 8), const StatusChip('Pendaki terverifikasi', tone: StatusTone.ok, icon: Icons.verified_outlined)],
      ]),
    ]);
  }
}

class RatingSummaryView extends StatelessWidget {
  const RatingSummaryView(this.s, {super.key});
  final ReviewSummary s;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return Row(children: [
      Column(children: [
        Text(s.average.toStringAsFixed(1), style: const TextStyle(fontSize: 36, fontWeight: FontWeight.w800)),
        Stars(s.average),
        Text('${s.count} ulasan', style: TextStyle(color: p.mute, fontSize: 12)),
      ]),
      const SizedBox(width: 20),
      Expanded(
        child: Column(children: [
          for (final star in [5, 4, 3, 2, 1])
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 2),
              child: Row(children: [
                Text('$star', style: TextStyle(color: p.mute, fontSize: 12)),
                const SizedBox(width: 6),
                Expanded(child: LinearProgressIndicator(value: s.count == 0 ? 0 : (s.distribution[star] ?? 0) / s.count, minHeight: 6, borderRadius: BorderRadius.circular(6), backgroundColor: p.surface2, color: p.warn)),
              ]),
            ),
        ]),
      ),
    ]);
  }
}
