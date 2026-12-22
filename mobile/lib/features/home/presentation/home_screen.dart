import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/logo_mark.dart';
import '../../../shared/widgets/net_image.dart';
import '../../../shared/widgets/skeleton.dart';
import '../../../shared/widgets/status_chip.dart';
import '../../auth/presentation/auth_controller.dart';
import '../../booking/presentation/booking_widgets.dart';
import '../data/dashboard.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    final user = ref.watch(authControllerProvider).user;
    return Scaffold(
      appBar: AppBar(title: const Row(children: [LogoMark(size: 30), SizedBox(width: 10), Text('HikerBest')])),
      body: AsyncBody(
        value: ref.watch(dashboardProvider),
        onRefresh: () async => ref.refresh(dashboardProvider.future),
        loading: ListView(padding: const EdgeInsets.all(16), children: [Skeleton(height: 28, width: 220), const SizedBox(height: 16), Skeleton(height: 90, radius: 14), const SizedBox(height: 12), Skeleton(height: 150, radius: 14)]),
        builder: (d) => ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          children: [
            Text('Halo, ${(user?.name ?? '').split(' ').first}', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
            Text(d.reward != null ? 'Level ${d.reward!.label}' : 'Mulai pendakian pertamamu.', style: TextStyle(color: p.mute)),
            const SizedBox(height: 16),
            Row(children: [
              _Stat('Pendakian', d.totalHikes, Icons.hiking),
              _Stat('Sertifikat', d.totalCerts, Icons.workspace_premium_outlined),
              _Stat('Menunggu', d.totalPending, Icons.hourglass_empty),
              _Stat('Disetujui', d.totalApproved, Icons.check_circle_outline),
            ]),
            const SizedBox(height: 20),
            Text('Booking aktif', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
            const SizedBox(height: 8),
            if (d.active == null)
              HbCard(
                onTap: () => context.go('/destinasi'),
                child: Row(children: [
                  HbIconTile(Icons.explore_outlined, tone: p.info),
                  const SizedBox(width: 14),
                  const Expanded(child: Text('Belum ada booking aktif. Pilih gunung dan pesan izin pendakian.', style: TextStyle(fontWeight: FontWeight.w600))),
                  Icon(Icons.chevron_right, color: p.mute),
                ]),
              )
            else
              HbCard(
                padding: EdgeInsets.zero,
                onTap: () => context.push('/booking/${d.active!.id}'),
                child: Row(children: [
                  NetImage(d.active!.mountain?.thumbnailUrl, width: 96, height: 104),
                  Expanded(child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Row(children: [Expanded(child: Text(d.active!.mountain?.name ?? '-', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16))), bookingStatusChip(d.active!.status)]),
                      const SizedBox(height: 4),
                      Text('${formatDate(d.active!.hikeDate)} · ${d.active!.participants} orang', style: TextStyle(color: p.mute)),
                      Text(d.active!.code, style: TextStyle(color: p.mute, fontFamily: 'monospace', fontSize: 12)),
                    ]),
                  )),
                ]),
              ),
            if (d.weather.isNotEmpty) ...[
              const SizedBox(height: 20),
              Row(children: [
                Expanded(child: Text('Cuaca terbaru', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800))),
                TextButton(onPressed: () => context.go('/persiapan/cuaca'), child: const Text('Semua')),
              ]),
              for (final w in d.weather)
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: HbIconTile(Icons.cloud_outlined, tone: p.info, size: 40),
                  title: Text(w.mountain, style: const TextStyle(fontWeight: FontWeight.w700)),
                  subtitle: Text('${w.condition ?? '-'}${w.temperature != null ? ' · ${w.temperature!.toStringAsFixed(0)}°C' : ''}'),
                  trailing: w.isSafe ? const StatusChip('Aman', tone: StatusTone.ok) : const StatusChip('Waspada', tone: StatusTone.warn),
                ),
            ],
            if (d.recent.isNotEmpty) ...[
              const SizedBox(height: 12),
              Row(children: [
                Expanded(child: Text('Booking terbaru', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800))),
                TextButton(onPressed: () => context.go('/booking'), child: const Text('Semua')),
              ]),
              for (final b in d.recent)
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  onTap: () => context.push('/booking/${b.id}'),
                  title: Text(b.mountain?.name ?? '-', style: const TextStyle(fontWeight: FontWeight.w700)),
                  subtitle: Text('${b.code} · ${formatDate(b.hikeDate)}'),
                  trailing: bookingStatusChip(b.status),
                ),
            ],
            if (d.certs.isNotEmpty) ...[
              const SizedBox(height: 12),
              Text('Sertifikat terbaru', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
              for (final c in d.certs)
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  onTap: () => context.push('/akun/sertifikat/${c.id}'),
                  leading: HbIconTile(Icons.workspace_premium_outlined, tone: p.warn, size: 40),
                  title: Text(c.mountainName ?? 'Gunung', style: const TextStyle(fontWeight: FontWeight.w700)),
                  subtitle: Text(c.number),
                ),
            ],
          ],
        ),
      ),
    );
  }
}

class _Stat extends StatelessWidget {
  const _Stat(this.label, this.value, this.icon);
  final String label;
  final int value;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return Expanded(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 3),
        child: HbCard(
          padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 4),
          child: Column(children: [
            Icon(icon, color: p.forest, size: 22),
            const SizedBox(height: 4),
            Text('$value', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 20)),
            Text(label, textAlign: TextAlign.center, style: TextStyle(color: p.mute, fontSize: 11), maxLines: 1, overflow: TextOverflow.ellipsis),
          ]),
        ),
      ),
    );
  }
}
