import 'package:flutter/material.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/net_image.dart';
import '../../../shared/widgets/status_chip.dart';
import '../data/mountain.dart';

/// Warna tingkat kesulitan (sama dengan web): Mudah hijau, Sedang kuning, Sulit merah, Sangat Sulit ungu.
Color difficultyColor(String d) => switch (d) {
      'Mudah' => const Color(0xFF10B981),
      'Sulit' => const Color(0xFFF43F5E),
      'Sangat Sulit' => const Color(0xFF8B5CF6),
      _ => const Color(0xFFF59E0B),
    };

StatusChip difficultyChip(String d) => StatusChip(d, color: difficultyColor(d));

class MountainCard extends StatelessWidget {
  const MountainCard(this.m, {super.key, required this.onTap});
  final Mountain m;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return HbCard(
      padding: EdgeInsets.zero,
      onTap: onTap,
      child: Row(children: [
        NetImage(m.thumbnailUrl, width: 104, height: 112),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(m.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
              const SizedBox(height: 2),
              Text('${m.city} · ${m.altitude} mdpl', maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(color: p.mute, fontSize: 13)),
              const SizedBox(height: 8),
              Wrap(spacing: 6, runSpacing: 4, crossAxisAlignment: WrapCrossAlignment.center, children: [
                difficultyChip(m.difficulty),
                if (!m.isOpen) const StatusChip('Tutup', tone: StatusTone.danger),
                if (m.ratingCount > 0)
                  Row(mainAxisSize: MainAxisSize.min, children: [
                    Icon(Icons.star_rounded, size: 16, color: p.warn),
                    Text(' ${m.ratingAvg}', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                  ]),
              ]),
              const SizedBox(height: 6),
              Text(formatRupiah(m.ticketPrice), style: TextStyle(color: p.trail, fontWeight: FontWeight.w800)),
            ]),
          ),
        ),
      ]),
    );
  }
}
