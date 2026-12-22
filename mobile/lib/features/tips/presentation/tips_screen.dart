import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/net_image.dart';
import '../../../shared/widgets/skeleton.dart';
import '../../../shared/widgets/state_views.dart';
import '../../../shared/widgets/status_chip.dart';
import '../data/tip.dart';
import '../data/tip_repository.dart';

class TipsScreen extends ConsumerStatefulWidget {
  const TipsScreen({super.key});
  @override
  ConsumerState<TipsScreen> createState() => _State();
}

class _State extends ConsumerState<TipsScreen> {
  String _cat = 'Semua';

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final prov = tipsProvider(_cat);
    return Scaffold(
      appBar: AppBar(title: const Text('Tips Pendakian')),
      body: Column(children: [
        SizedBox(
          height: 48,
          child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4), children: [
            for (final c in tipCategories)
              Padding(padding: const EdgeInsets.only(right: 8), child: ChoiceChip(label: Text(c), selected: _cat == c, onSelected: (_) => setState(() => _cat = c))),
          ]),
        ),
        Expanded(
          child: AsyncBody(
            value: ref.watch(prov),
            onRefresh: () async => ref.refresh(prov.future),
            builder: (list) {
              if (list.isEmpty) return const EmptyState(icon: Icons.menu_book_outlined, title: 'Belum ada artikel', message: 'Belum ada tips di kategori ini.');
              return ListView.separated(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(16),
                itemCount: list.length,
                separatorBuilder: (_, _) => const SizedBox(height: 12),
                itemBuilder: (_, i) {
                  final t = list[i];
                  return HbCard(
                    padding: EdgeInsets.zero,
                    onTap: () => context.push('/persiapan/tips/${t.slug}'),
                    child: Row(children: [
                      NetImage(t.thumbnailUrl, width: 96, height: 96),
                      Expanded(child: Padding(
                        padding: const EdgeInsets.all(12),
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          StatusChip(t.category),
                          const SizedBox(height: 6),
                          Text(t.title, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800)),
                          const SizedBox(height: 4),
                          Text('${formatDate(t.createdAt)} · ${t.views} kali dibaca', style: TextStyle(color: p.mute, fontSize: 12)),
                        ]),
                      )),
                    ]),
                  );
                },
              );
            },
            loading: Skeleton.list(),
          ),
        ),
      ]),
    );
  }
}

class TipDetailScreen extends ConsumerWidget {
  const TipDetailScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    final prov = tipDetailProvider(slug);
    return Scaffold(
      appBar: AppBar(title: const Text('Artikel')),
      body: AsyncBody(
        value: ref.watch(prov),
        onRefresh: () async => ref.refresh(prov.future),
        loading: ListView(padding: const EdgeInsets.all(16), children: [Skeleton(height: 28), const SizedBox(height: 12), Skeleton(height: 200, radius: 14), const SizedBox(height: 12), Skeleton(height: 160)]),
        builder: (d) {
          final t = d.tip;
          return ListView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(16),
            children: [
              Align(alignment: Alignment.centerLeft, child: StatusChip(t.category)),
              const SizedBox(height: 8),
              Text(t.title, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800, height: 1.2)),
              const SizedBox(height: 6),
              Text([if (t.author != null) t.author!, formatDate(t.createdAt), '${t.views} kali dibaca'].join(' · '), style: TextStyle(color: p.mute, fontSize: 13)),
              if (t.thumbnailUrl != null) Padding(padding: const EdgeInsets.only(top: 14), child: NetImage(t.thumbnailUrl, height: 200, radius: 14)),
              const SizedBox(height: 14),
              for (final para in t.paragraphs) Padding(padding: const EdgeInsets.only(bottom: 12), child: Text(para, style: const TextStyle(fontSize: 16, height: 1.55))),
              if (d.related.isNotEmpty) ...[
                const Divider(height: 32),
                Text('Artikel terkait', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
                for (final r in d.related)
                  ListTile(contentPadding: EdgeInsets.zero, title: Text(r.title, style: const TextStyle(fontWeight: FontWeight.w700)), subtitle: Text(r.category), trailing: const Icon(Icons.chevron_right), onTap: () => context.push('/persiapan/tips/${r.slug}')),
              ],
            ],
          );
        },
      ),
    );
  }
}
