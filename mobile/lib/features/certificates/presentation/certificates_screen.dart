import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/skeleton.dart';
import '../../../shared/widgets/state_views.dart';
import '../../../shared/widgets/status_chip.dart';
import '../data/certificate_repository.dart';

class CertificatesScreen extends ConsumerWidget {
  const CertificatesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    return Scaffold(
      appBar: AppBar(title: const Text('Sertifikat')),
      body: AsyncBody(
        value: ref.watch(certificatesProvider),
        onRefresh: () async => ref.refresh(certificatesProvider.future),
        builder: (list) {
          if (list.isEmpty) {
            return const EmptyState(icon: Icons.workspace_premium_outlined, title: 'Belum ada sertifikat', message: 'Sertifikat terbit otomatis setelah bukti pendakianmu diverifikasi admin.');
          }
          return ListView.separated(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(16),
            itemCount: list.length,
            separatorBuilder: (_, _) => const SizedBox(height: 12),
            itemBuilder: (_, i) {
              final c = list[i];
              return HbCard(
                onTap: () => context.push('/akun/sertifikat/${c.id}'),
                child: Row(children: [
                  HbIconTile(Icons.workspace_premium_outlined, tone: p.warn),
                  const SizedBox(width: 14),
                  Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(c.mountainName ?? 'Gunung', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                    Text('Mendaki ${formatDate(c.hikeDate)}', style: TextStyle(color: p.mute)),
                    const SizedBox(height: 4),
                    Text(c.number, style: TextStyle(color: p.mute, fontFamily: 'monospace', fontSize: 12)),
                  ])),
                  c.isValid ? const StatusChip('Sah', tone: StatusTone.ok) : const StatusChip('Dicabut', tone: StatusTone.danger),
                ]),
              );
            },
          );
        },
      ),
    );
  }
}

class CertificateDetailScreen extends ConsumerWidget {
  const CertificateDetailScreen({super.key, required this.id});
  final int id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    final prov = certificateDetailProvider(id);
    return Scaffold(
      appBar: AppBar(title: const Text('Sertifikat Summit')),
      body: AsyncBody(
        value: ref.watch(prov),
        onRefresh: () async => ref.refresh(prov.future),
        loading: ListView(padding: const EdgeInsets.all(16), children: [Skeleton(height: 320, radius: 16)]),
        builder: (c) => ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          children: [
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: p.surface, borderRadius: BorderRadius.circular(16),
                border: Border.all(color: p.forest, width: 2),
              ),
              child: Column(children: [
                Icon(Icons.workspace_premium, size: 56, color: p.warn),
                const SizedBox(height: 8),
                Text('SERTIFIKAT SUMMIT', style: TextStyle(letterSpacing: 2, color: p.mute, fontWeight: FontWeight.w700, fontSize: 12)),
                const SizedBox(height: 16),
                Text('Diberikan kepada', style: TextStyle(color: p.mute)),
                Text(c.holderName ?? '-', textAlign: TextAlign.center, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
                const SizedBox(height: 16),
                Text('telah mencapai puncak', style: TextStyle(color: p.mute)),
                Text(c.mountainName ?? '-', textAlign: TextAlign.center, style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: p.forest)),
                if (c.mountainAltitude != null) Text('${c.mountainAltitude} mdpl${c.mountainLocation != null ? ' · ${c.mountainLocation}' : ''}', textAlign: TextAlign.center, style: TextStyle(color: p.mute)),
                const SizedBox(height: 12),
                Text(formatDate(c.hikeDate), style: const TextStyle(fontWeight: FontWeight.w700)),
                const Divider(height: 28),
                SelectableText(c.number, style: const TextStyle(fontFamily: 'monospace', fontWeight: FontWeight.w700)),
                const SizedBox(height: 8),
                c.isValid ? const StatusChip('Sertifikat sah', tone: StatusTone.ok, icon: Icons.verified_outlined) : const StatusChip('Sertifikat dicabut', tone: StatusTone.danger),
              ]),
            ),
            const SizedBox(height: 16),
            OutlinedButton.icon(
              icon: const Icon(Icons.copy_outlined),
              label: const Text('Salin nomor sertifikat'),
              onPressed: () {
                Clipboard.setData(ClipboardData(text: c.number));
                ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Nomor sertifikat disalin.')));
              },
            ),
            const SizedBox(height: 8),
            _VerifyButton(c.number),
          ],
        ),
      ),
    );
  }
}

class _VerifyButton extends ConsumerStatefulWidget {
  const _VerifyButton(this.number);
  final String number;
  @override
  ConsumerState<_VerifyButton> createState() => _VerifyState();
}

class _VerifyState extends ConsumerState<_VerifyButton> {
  bool _go = false;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    if (!_go) {
      return FilledButton.icon(icon: const Icon(Icons.verified_outlined), label: const Text('Verifikasi keaslian'), onPressed: () => setState(() => _go = true));
    }
    return ref.watch(certificateVerifyProvider(widget.number)).when(
          loading: () => const Center(child: Padding(padding: EdgeInsets.all(12), child: CircularProgressIndicator())),
          error: (e, _) => Column(children: [
            Text(e.toString(), style: TextStyle(color: p.danger)),
            TextButton(onPressed: () => ref.invalidate(certificateVerifyProvider(widget.number)), child: const Text('Coba lagi')),
          ]),
          data: (r) => Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: (r.valid ? p.ok : p.danger).withValues(alpha: .12), borderRadius: BorderRadius.circular(12)),
            child: Row(children: [
              Icon(r.valid ? Icons.check_circle : Icons.cancel, color: r.valid ? p.ok : p.danger),
              const SizedBox(width: 10),
              Expanded(child: Text(r.valid ? 'Sertifikat terdaftar di HikerBest dan asli.' : 'Sertifikat tidak ditemukan.', style: TextStyle(color: r.valid ? p.ok : p.danger, fontWeight: FontWeight.w700))),
            ]),
          ),
        );
  }
}
