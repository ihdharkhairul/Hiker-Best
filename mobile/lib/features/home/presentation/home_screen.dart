import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/net_image.dart';
import '../../../shared/widgets/panel_page.dart';
import '../../../shared/widgets/reveal.dart';
import '../../../shared/widgets/skeleton.dart';
import '../../../shared/widgets/state_views.dart';
import '../../booking/presentation/booking_widgets.dart';
import '../data/dashboard.dart';

/// Empat tahap alur pendakian (sama dengan STEPS di dashboard web).
const _steps = ['Pilih gunung', 'Booking ditinjau', 'Mendaki dan unggah bukti', 'Sertifikat terbit'];

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    return PanelScreen(body: AsyncBody(
      value: ref.watch(dashboardProvider),
      onRefresh: () async => ref.refresh(dashboardProvider.future),
      loading: PanelList(children: [
        Skeleton(height: 190, radius: 14),
        const SizedBox(height: 16),
        Row(children: [Expanded(child: Skeleton(height: 110, radius: 14)), const SizedBox(width: 12), Expanded(child: Skeleton(height: 110, radius: 14))]),
        const SizedBox(height: 12),
        Row(children: [Expanded(child: Skeleton(height: 110, radius: 14)), const SizedBox(width: 12), Expanded(child: Skeleton(height: 110, radius: 14))]),
      ]),
      builder: (d) {
        final ab = d.active;
        final step = ab == null ? (d.totalCerts > 0 ? 3 : 0) : (ab.status == 'pending' ? 1 : 2);
        final next = d.reward?.maxCert;
        final target = next == null ? d.totalCerts : next + 1;
        final left = math.max(target - d.totalCerts, 0);
        var i = 0;
        return PanelList(children: [
          Reveal(index: i++, child: _NextStep(ab: ab, certs: d.totalCerts, step: step)),
          const SizedBox(height: 16),
          Reveal(
            index: i++,
            child: GridView(
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: 2, mainAxisExtent: 150, crossAxisSpacing: 12, mainAxisSpacing: 12), shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              children: [
                Kpi(label: 'Total Pendakian', value: d.totalHikes, hint: 'Gunung yang sudah kamu daki', icon: Icons.landscape_outlined, tone: p.ok),
                Kpi(label: 'Booking Menunggu', value: d.totalPending, hint: 'Menunggu persetujuan admin', icon: Icons.confirmation_number_outlined, tone: p.warn),
                Kpi(label: 'Booking Disetujui', value: d.totalApproved, hint: 'Siap berangkat', icon: Icons.check_circle_outline, tone: p.info),
                Kpi(label: 'Sertifikat', value: d.totalCerts, hint: d.reward?.label ?? 'Belum punya level', icon: Icons.workspace_premium_outlined, tone: p.plum),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Reveal(
            index: i++,
            child: PanelCard(
              title: 'Booking Aktif', sub: 'Pendakian terdekat milikmu',
              child: ab == null
                  ? EmptyState(icon: Icons.inbox_outlined, title: 'Belum ada booking aktif.', message: 'Pilih gunung tujuan dan buat booking pertamamu.', action: 'Pilih gunung tujuan', onAction: () => context.go('/destinasi'))
                  : InkWell(
                      onTap: () => context.push('/booking/${ab.id}'),
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        ClipRRect(borderRadius: BorderRadius.circular(10), child: NetImage(ab.mountain?.thumbnailUrl, width: double.infinity, height: 130)),
                        const SizedBox(height: 12),
                        Row(children: [
                          Expanded(child: Text(ab.mountain?.name ?? '-', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800))),
                          bookingStatusChip(ab.status),
                        ]),
                        const SizedBox(height: 4),
                        Row(children: [
                          Icon(Icons.event_outlined, size: 16, color: p.info),
                          const SizedBox(width: 6),
                          Expanded(child: Text('${formatDate(ab.hikeDate)} · ${ab.participants} peserta · ${formatRupiah(ab.totalPrice)}', style: TextStyle(color: p.mute, fontSize: 13))),
                        ]),
                        const SizedBox(height: 2),
                        Text('Kode booking ${ab.code}', style: TextStyle(color: p.mute, fontSize: 12)),
                        const SizedBox(height: 12),
                        Row(children: [
                          OutlinedButton(onPressed: () => context.push('/booking/${ab.id}'), child: const Text('Lihat detail')),
                          if (ab.status != 'pending') ...[
                            const SizedBox(width: 8),
                            OutlinedButton(onPressed: () => context.go('/persiapan/peta-offline'), child: const Text('Peta offline')),
                          ],
                        ]),
                      ]),
                    ),
            ),
          ),
          const SizedBox(height: 16),
          Reveal(
            index: i++,
            child: PanelCard(
              title: 'Level Reward', sub: d.reward?.description ?? 'Kumpulkan sertifikat untuk naik level',
              child: Row(children: [
                SizedBox(
                  width: 120, height: 120,
                  child: TweenAnimationBuilder<double>(
                    tween: Tween(begin: 0, end: 1), duration: const Duration(milliseconds: 1000), curve: Curves.easeOutCubic,
                    builder: (_, v, _) => CustomPaint(painter: _DonutPainter(have: d.totalCerts.toDouble(), left: left.toDouble(), a: p.forest, b: p.surface2, t: v)),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(children: [
                      Icon(Icons.emoji_events_outlined, size: 20, color: p.warn),
                      const SizedBox(width: 6),
                      Expanded(child: Text(d.reward?.label ?? 'Pemula', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800))),
                    ]),
                    const SizedBox(height: 2),
                    Text(next == null && d.reward != null ? 'Level tertinggi tercapai' : '$left sertifikat lagi ke level berikutnya', style: TextStyle(color: p.mute, fontSize: 12)),
                  ]),
                ),
              ]),
            ),
          ),
          const SizedBox(height: 16),
          Reveal(
            index: i++,
            child: PanelCard(
              title: 'Cuaca Terbaru', sub: 'Catatan cuaca gunung',
              action: TextButton(onPressed: () => context.go('/persiapan/cuaca'), child: const Text('Lihat semua', style: TextStyle(fontSize: 12))),
              child: d.weather.isEmpty
                  ? Text('Belum ada data cuaca.', style: TextStyle(color: p.mute))
                  : Column(children: [
                      for (final w in d.weather)
                        Container(
                          margin: const EdgeInsets.only(bottom: 10),
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                          decoration: BoxDecoration(color: p.surface2, borderRadius: BorderRadius.circular(10)),
                          child: Row(children: [
                            Icon(Icons.wb_cloudy_outlined, size: 18, color: p.info),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                                Text(w.mountain, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14), overflow: TextOverflow.ellipsis),
                                Text(w.condition ?? '-', style: TextStyle(color: p.mute, fontSize: 11)),
                              ]),
                            ),
                            Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
                              Text(w.temperature == null ? '-' : '${w.temperature!.toStringAsFixed(0)}°', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
                              Text(w.isSafe ? 'Aman' : 'Waspada', style: TextStyle(color: w.isSafe ? p.ok : p.danger, fontSize: 11, fontWeight: FontWeight.w700)),
                            ]),
                          ]),
                        ),
                    ]),
            ),
          ),
          const SizedBox(height: 16),
          Reveal(
            index: i++,
            child: PanelCard(
              title: 'Booking Terbaru', sub: 'Lima pemesanan terakhir',
              action: TextButton(onPressed: () => context.go('/booking'), child: const Text('Semua booking', style: TextStyle(fontSize: 12))),
              child: d.recent.isEmpty
                  ? Text('Belum ada booking.', style: TextStyle(color: p.mute))
                  : Column(children: [
                      for (var k = 0; k < d.recent.length; k++) ...[
                        if (k > 0) Divider(color: p.line, height: 1),
                        InkWell(
                          onTap: () => context.push('/booking/${d.recent[k].id}'),
                          child: Padding(
                            padding: const EdgeInsets.symmetric(vertical: 12),
                            child: Row(children: [
                              Expanded(
                                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                                  Text(d.recent[k].mountain?.name ?? '-', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14), overflow: TextOverflow.ellipsis),
                                  Text('${formatDate(d.recent[k].hikeDate)} · ${d.recent[k].participants} peserta', style: TextStyle(color: p.mute, fontSize: 12)),
                                ]),
                              ),
                              bookingStatusChip(d.recent[k].status),
                            ]),
                          ),
                        ),
                      ],
                    ]),
            ),
          ),
          if (d.certs.isNotEmpty) ...[
            const SizedBox(height: 16),
            Reveal(
              index: i++,
              child: PanelCard(
                title: 'Sertifikat Terbaru',
                action: TextButton(onPressed: () => context.go('/akun/sertifikat'), child: const Text('Semua sertifikat', style: TextStyle(fontSize: 12))),
                child: Column(children: [
                  for (final c in d.certs)
                    Container(
                      margin: const EdgeInsets.only(bottom: 10),
                      decoration: BoxDecoration(borderRadius: BorderRadius.circular(10), border: Border.all(color: p.line)),
                      child: ListTile(
                        onTap: () => context.push('/akun/sertifikat/${c.id}'),
                        leading: Icon(Icons.workspace_premium_outlined, color: p.forest),
                        title: Text(c.mountainName ?? 'Gunung', style: const TextStyle(fontWeight: FontWeight.w800)),
                        subtitle: Text(c.number, style: TextStyle(color: p.mute, fontSize: 12)),
                      ),
                    ),
                ]),
              ),
            ),
          ],
        ]);
      },
    ));
  }
}

class _NextStep extends StatelessWidget {
  const _NextStep({required this.ab, required this.certs, required this.step});
  final dynamic ab;
  final int certs, step;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final String t, d, cta, href;
    if (ab == null) {
      t = certs > 0 ? 'Siap untuk pendakian berikutnya?' : 'Mulai dengan memilih gunung';
      d = 'Lihat kuota, cuaca, dan jalur, lalu buat booking dalam empat langkah.';
      cta = 'Pilih gunung';
      href = '/destinasi';
    } else if (ab.status == 'pending') {
      t = 'Booking ${ab.mountain?.name ?? ''} sedang ditinjau';
      d = 'Admin memeriksa data dan pembayaranmu. Status berubah otomatis setelah disetujui.';
      cta = 'Lihat status booking';
      href = '/booking/${ab.id}';
    } else {
      t = 'Siapkan pendakian ke ${ab.mountain?.name ?? 'gunung'}';
      d = 'Berangkat ${formatDate(ab.hikeDate)}. Setelah turun, unggah foto puncak di detail booking agar sertifikat terbit.';
      cta = 'Buka detail booking';
      href = '/booking/${ab.id}';
    }
    return PanelCard(
      padding: const EdgeInsets.all(20),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Langkah berikutnya', style: TextStyle(color: p.forest, fontSize: 12, fontWeight: FontWeight.w700)),
        const SizedBox(height: 8),
        Text(t, style: const TextStyle(fontSize: 21, fontWeight: FontWeight.w800, height: 1.2)),
        const SizedBox(height: 4),
        Text(d, style: TextStyle(color: p.mute, fontSize: 14, height: 1.4)),
        const SizedBox(height: 14),
        Wrap(spacing: 8, runSpacing: 8, children: [
          FilledButton.icon(onPressed: () => context.push(href), icon: const Icon(Icons.arrow_forward, size: 18), iconAlignment: IconAlignment.end, label: Text(cta)),
          if (ab != null && ab.status != 'pending') OutlinedButton(onPressed: () => context.go('/persiapan/checklist'), child: const Text('Cek perlengkapan')),
        ]),
        const SizedBox(height: 18),
        GridView(
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: 2, mainAxisExtent: 46, crossAxisSpacing: 8, mainAxisSpacing: 4), shrinkWrap: true, physics: const NeverScrollableScrollPhysics(),
          children: [
            for (var i = 0; i < _steps.length; i++) _StepDot(no: i + 1, label: _steps[i], state: i < step ? 0 : (i == step ? 1 : 2)),
          ],
        ),
      ]),
    );
  }
}

class _StepDot extends StatelessWidget {
  const _StepDot({required this.no, required this.label, required this.state});
  final int no, state; // 0 selesai, 1 sekarang, 2 berikutnya
  final String label;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final done = state == 0, now = state == 1;
    return Row(children: [
      AnimatedContainer(
        duration: const Duration(milliseconds: 300),
        width: 28, height: 28, alignment: Alignment.center,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: done ? p.forest : (now ? p.trail : Colors.transparent),
          border: Border.all(color: done ? p.forest : (now ? p.trail : p.line)),
        ),
        child: done
            ? Icon(Icons.check, size: 15, color: p.surface)
            : Text('$no', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: now ? p.onTrail : p.mute)),
      ),
      const SizedBox(width: 8),
      Expanded(child: Text(label, maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: state == 2 ? p.mute : p.ink, height: 1.2))),
    ]);
  }
}

class _DonutPainter extends CustomPainter {
  _DonutPainter({required this.have, required this.left, required this.a, required this.b, required this.t});
  final double have, left, t;
  final Color a, b;

  @override
  void paint(Canvas canvas, Size size) {
    final r = Rect.fromCircle(center: size.center(Offset.zero), radius: size.shortestSide / 2 - 9);
    final total = math.max(have + left, .0001);
    final paint = Paint()..style = PaintingStyle.stroke..strokeWidth = 16..strokeCap = StrokeCap.butt;
    canvas.drawArc(r, -math.pi / 2, 2 * math.pi, false, paint..color = b);
    canvas.drawArc(r, -math.pi / 2, 2 * math.pi * (have / total) * t, false, paint..color = a);
  }

  @override
  bool shouldRepaint(_DonutPainter old) => old.t != t || old.have != have || old.left != left;
}
