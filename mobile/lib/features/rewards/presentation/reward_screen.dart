import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/status_chip.dart';
import '../data/reward_repository.dart';

IconData rewardIcon(String label) {
  final k = label.toLowerCase();
  if (k.contains('silver')) return Icons.workspace_premium_outlined;
  if (k.contains('gold')) return Icons.emoji_events_outlined;
  if (k.contains('expert')) return Icons.stars_outlined;
  return Icons.military_tech_outlined;
}

class RewardScreen extends ConsumerWidget {
  const RewardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    return Scaffold(
      appBar: AppBar(title: const Text('Reward')),
      body: AsyncBody(
        value: ref.watch(rewardProvider),
        onRefresh: () async => ref.refresh(rewardProvider.future),
        builder: (d) => ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          children: [
            HbCard(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('Sertifikat yang kamu punya', style: TextStyle(color: p.mute, fontWeight: FontWeight.w600)),
                Text('${d.certCount}', style: const TextStyle(fontSize: 40, fontWeight: FontWeight.w800)),
                Text('Level sekarang: ${d.current?.label ?? 'Belum ada'}', style: const TextStyle(fontWeight: FontWeight.w700)),
                const SizedBox(height: 6),
                Text(
                  d.next != null
                      ? 'Butuh ${d.next!.minCert - d.certCount} sertifikat lagi untuk naik ke ${d.next!.label}.'
                      : (d.all.isNotEmpty ? 'Kamu sudah mencapai level tertinggi.' : ''),
                  style: TextStyle(color: p.mute),
                ),
              ]),
            ),
            const SizedBox(height: 12),
            for (final r in d.all)
              Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: HbCard(
                  child: Row(children: [
                    HbIconTile(rewardIcon(r.label), tone: p.warn),
                    const SizedBox(width: 14),
                    Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(r.label, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                      Text(r.description ?? '${r.minCert}${r.maxCert != null ? '-${r.maxCert}' : '+'} sertifikat', style: TextStyle(color: p.mute, height: 1.3)),
                    ])),
                    const SizedBox(width: 8),
                    d.certCount >= r.minCert
                        ? const StatusChip('Terbuka', tone: StatusTone.ok, icon: Icons.check)
                        : StatusChip('Butuh ${r.minCert}', icon: Icons.lock_outline),
                  ]),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
