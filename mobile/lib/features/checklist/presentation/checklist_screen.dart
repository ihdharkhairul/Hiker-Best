import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/api_exception.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/state_views.dart';
import '../data/checklist_repository.dart';

const _catLabel = {'tektok': 'Tektok (sehari)', 'camp': 'Camping (menginap)'};

class ChecklistScreen extends ConsumerWidget {
  const ChecklistScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    return Scaffold(
      appBar: AppBar(title: const Text('Checklist Perlengkapan')),
      body: AsyncBody(
        value: ref.watch(myChecklistProvider),
        onRefresh: () async => ref.refresh(myChecklistProvider.future),
        builder: (c) {
          if (c.byCategory.isEmpty) return const EmptyState(icon: Icons.checklist, title: 'Belum ada checklist');
          return ListView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
            children: [
              for (final e in c.byCategory.entries) ...[
                Padding(
                  padding: const EdgeInsets.only(top: 12, bottom: 4),
                  child: Row(children: [
                    Expanded(child: Text(_catLabel[e.key] ?? e.key, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800))),
                    Text('${e.value.where((i) => c.checked.contains(i.id)).length}/${e.value.length}', style: TextStyle(color: p.mute, fontWeight: FontWeight.w700)),
                  ]),
                ),
                LinearProgressIndicator(
                  value: e.value.isEmpty ? 0 : e.value.where((i) => c.checked.contains(i.id)).length / e.value.length,
                  minHeight: 6, borderRadius: BorderRadius.circular(6), backgroundColor: p.surface2, color: p.ok,
                ),
                for (final it in e.value)
                  CheckboxListTile(
                    contentPadding: EdgeInsets.zero,
                    controlAffinity: ListTileControlAffinity.leading,
                    value: c.checked.contains(it.id),
                    title: Text(it.item),
                    subtitle: it.required ? Text('Wajib', style: TextStyle(color: p.warn, fontSize: 12, fontWeight: FontWeight.w700)) : null,
                    onChanged: (v) async {
                      try {
                        await ref.read(myChecklistProvider.notifier).toggle(it.id, v ?? false);
                      } on ApiException catch (e) {
                        if (context.mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
                      }
                    },
                  ),
              ],
            ],
          );
        },
      ),
    );
  }
}
