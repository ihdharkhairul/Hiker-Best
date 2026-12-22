import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/state_views.dart';
import '../../../shared/widgets/status_chip.dart';
import '../data/equipment_repository.dart';

class EquipmentScreen extends ConsumerWidget {
  const EquipmentScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    return Scaffold(
      appBar: AppBar(title: const Text('Perlengkapan')),
      body: AsyncBody(
        value: ref.watch(equipmentProvider),
        onRefresh: () async => ref.refresh(equipmentProvider.future),
        builder: (groups) {
          if (groups.isEmpty) return const EmptyState(icon: Icons.backpack_outlined, title: 'Belum ada data perlengkapan');
          return ListView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(16),
            children: [
              for (final e in groups.entries) ...[
                Padding(
                  padding: const EdgeInsets.only(top: 8, bottom: 8),
                  child: Text(e.key, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
                ),
                for (final it in e.value)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: HbCard(
                      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Expanded(
                          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            Text(it.name, style: const TextStyle(fontWeight: FontWeight.w700)),
                            if (it.description != null && it.description!.isNotEmpty)
                              Padding(padding: const EdgeInsets.only(top: 4), child: Text(it.description!, style: TextStyle(color: p.mute, height: 1.4))),
                          ]),
                        ),
                        if (it.essential) const Padding(padding: EdgeInsets.only(left: 8), child: StatusChip('Penting', tone: StatusTone.warn)),
                      ]),
                    ),
                  ),
              ],
            ],
          );
        },
      ),
    );
  }
}
