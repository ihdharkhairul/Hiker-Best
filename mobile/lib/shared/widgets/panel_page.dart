import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/hb_palette.dart';

/// Tinggi header kaca melayang (56) + jarak atas (12) + jarak ke konten (12), di luar area aman atas.
const double kHeaderSpace = 80;

/// Ruang di bawah daftar supaya isi terakhir tidak tertutup dock (dock 66 + jarak 12 + napas).
const double kDockSpace = 112;

class PanelMeta {
  const PanelMeta(this.title, this.sub, {this.group, this.big = false});
  final String title, sub;
  final String? group;
  final bool big;
}

/// Judul dan subjudul banner dari alamat halaman (mengikuti pageMeta di frontend/src/components/panel/menus.ts).
PanelMeta panelMeta(String path) {
  final parts = path.split('/').where((e) => e.isNotEmpty).toList();
  final a = parts.isEmpty ? '' : parts[0];
  final b = parts.length > 1 ? parts[1] : null;
  final c = parts.length > 2 ? parts[2] : null;
  switch (a) {
    case 'beranda':
      return const PanelMeta('Dashboard Pendaki', 'Pantau booking, cuaca gunung, dan pencapaianmu', big: true);
    case 'pesan':
      return const PanelMeta('Pendaftaran Pendakian', 'Ajukan izin pendakian dengan empat langkah mudah.', group: 'Rencana');
    case 'destinasi':
      return b == null
          ? const PanelMeta('Destinasi Gunung', 'Pilih gunung tujuan dan lanjutkan ke pemesanan', group: 'Rencana')
          : const PanelMeta('Detail Gunung', 'Informasi lengkap, cuaca, dan ulasan pendaki', group: 'Rencana');
    case 'booking':
      if (b == null) return const PanelMeta('Booking Saya', 'Semua pemesanan tiket pendakianmu', group: 'Rencana');
      if (c == 'bukti') return const PanelMeta('Unggah Bukti', 'Foto puncak dan foto aktivitas untuk sertifikat', group: 'Rencana');
      return const PanelMeta('Detail Booking', 'Status, peserta, dan bukti pendakian', group: 'Rencana');
    case 'persiapan':
      return switch (b) {
        'cuaca' => c == null
            ? const PanelMeta('Cuaca BMKG', 'Prakiraan cuaca resmi untuk setiap gunung', group: 'Persiapan')
            : const PanelMeta('Detail Cuaca', 'Prakiraan BMKG dan status keselamatan', group: 'Persiapan'),
        'peta' => const PanelMeta('Peta Gunung', 'Peta interaktif lokasi gunung Jawa Barat', group: 'Persiapan'),
        'peta-offline' => const PanelMeta('Peta Offline', 'Unduh peta sebelum berangkat, sinyal di jalur sering hilang', group: 'Persiapan'),
        'checklist' => const PanelMeta('Checklist', 'Kesiapan sebelum berangkat', group: 'Persiapan'),
        'peralatan' => const PanelMeta('Peralatan', 'Daftar perlengkapan pendakian', group: 'Persiapan'),
        'tips' => c == null
            ? const PanelMeta('Tips Pendakian', 'Panduan persiapan dan keselamatan', group: 'Persiapan')
            : const PanelMeta('Artikel Tips', 'Panduan persiapan dan keselamatan', group: 'Persiapan'),
        _ => const PanelMeta('Persiapan', 'HikerBest', group: 'Persiapan'),
      };
    case 'akun':
      return switch (b) {
        'riwayat' => const PanelMeta('Riwayat Pendakian', 'Semua gunung yang pernah kamu daki', group: 'Setelah mendaki'),
        'sertifikat' => const PanelMeta('Sertifikat', 'Sertifikat digital pendakian', group: 'Setelah mendaki'),
        'reward' => const PanelMeta('Reward', 'Level dan pencapaian pendaki', group: 'Setelah mendaki'),
        'ulasan' => const PanelMeta('Ulasan', 'Ulasan gunung dan platform', group: 'Setelah mendaki'),
        'profil' => const PanelMeta('Ubah Profil', 'Data akun dan foto profil', group: 'Akun'),
        'sandi' => const PanelMeta('Ganti Kata Sandi', 'Jaga keamanan akunmu', group: 'Akun'),
        'syarat' => const PanelMeta('Syarat dan Ketentuan', 'Aturan pendakian dan penggunaan HikerBest', group: 'Akun'),
        _ => const PanelMeta('Profil Saya', 'Data akun dan keamanan', group: 'Akun'),
      };
  }
  return const PanelMeta('Panel', 'HikerBest');
}

/// Banner judul halaman: kertas peta dengan garis kontur (halaman biasa) atau foto gunung (dashboard).
class PanelBanner extends StatelessWidget {
  const PanelBanner({super.key, this.title, this.subtitle});
  final String? title, subtitle;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    String path = '/';
    var canPop = false;
    try {
      path = GoRouterState.of(context).uri.path;
      canPop = context.canPop();
    } catch (_) {}
    final m = panelMeta(path);
    final t = title ?? m.title;
    final s = subtitle ?? m.sub;
    final top = MediaQuery.of(context).padding.top + kHeaderSpace;
    final canBack = !m.big && canPop;

    final Widget card = m.big
        ? ClipRRect(
            borderRadius: BorderRadius.circular(14),
            child: Container(
              height: 220,
              decoration: BoxDecoration(boxShadow: [BoxShadow(color: p.forest.withValues(alpha: .35), blurRadius: 40, offset: const Offset(0, 18), spreadRadius: -18)]),
              child: Stack(fit: StackFit.expand, children: [
                TweenAnimationBuilder<double>(
                  tween: Tween(begin: 1.12, end: 1.0),
                  duration: const Duration(milliseconds: 1400),
                  curve: Curves.easeOutCubic,
                  builder: (_, v, child) => Transform.scale(scale: v, child: child),
                  child: Image.asset('assets/images/hero_dashboard.jpg', fit: BoxFit.cover, alignment: Alignment.center),
                ),
                DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter, end: Alignment.bottomCenter,
                      colors: p.isDark
                          ? const [Color(0x80000A06), Color(0x40000A06), Color(0xF208120D)]
                          : const [Color(0x590F281C), Color(0x1A0F281C), Color(0xE60C2017)],
                      stops: const [0, .38, 1],
                    ),
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(mainAxisAlignment: MainAxisAlignment.end, crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text('Panel Pendaki', style: TextStyle(color: Colors.white.withValues(alpha: .8), fontSize: 12, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 4),
                    SplitWords(t, style: const TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.w800, height: 1.08, letterSpacing: -.5, fontFamily: kDisplay)),
                    const SizedBox(height: 6),
                    Text(s, style: TextStyle(color: Colors.white.withValues(alpha: .88), fontSize: 14, fontWeight: FontWeight.w500)),
                  ]),
                ),
              ]),
            ),
          )
        : Container(
            width: double.infinity,
            decoration: BoxDecoration(
              color: p.surface, borderRadius: BorderRadius.circular(14), border: Border.all(color: p.line),
              boxShadow: [BoxShadow(color: const Color(0xFF1C2A22).withValues(alpha: p.isDark ? .5 : .12), blurRadius: 18, offset: const Offset(0, 6), spreadRadius: -12)],
              gradient: p.tinted
                  ? const LinearGradient(colors: [Color(0xFFA7F3D0), Color(0xFFBAE6FD), Color(0xFFDDD6FE)], begin: Alignment.centerLeft, end: Alignment.centerRight)
                  : null,
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(14),
              child: Stack(children: [
                Positioned.fill(child: CustomPaint(painter: ContourPainter(p.forest.withValues(alpha: p.isDark ? .16 : .09)))),
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 18, 20, 18),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.center, children: [
                    if (canBack) ...[
                      Material(
                        color: p.surface2, shape: const CircleBorder(),
                        child: InkWell(
                          customBorder: const CircleBorder(), onTap: () => context.pop(),
                          child: SizedBox(width: 40, height: 40, child: Icon(Icons.arrow_back_rounded, color: p.ink, size: 20)),
                        ),
                      ),
                      const SizedBox(width: 12),
                    ],
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        if (m.group != null) Text(m.group!, style: TextStyle(color: p.forest, fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: .2)),
                        const SizedBox(height: 2),
                        SplitWords(t, style: TextStyle(color: p.ink, fontSize: 24, fontWeight: FontWeight.w800, height: 1.12, letterSpacing: -.3, fontFamily: kDisplay)),
                        const SizedBox(height: 4),
                        Text(s, style: TextStyle(color: p.mute, fontSize: 13.5, fontWeight: FontWeight.w500, height: 1.35)),
                      ]),
                    ),
                  ]),
                ),
              ]),
            ),
          );

    return Padding(padding: EdgeInsets.fromLTRB(16, top, 16, 16), child: card);
  }
}

/// Judul yang muncul kata demi kata (SplitWords di web).
class SplitWords extends StatelessWidget {
  const SplitWords(this.text, {super.key, required this.style});
  final String text;
  final TextStyle style;

  @override
  Widget build(BuildContext context) {
    final words = text.split(' ');
    return Wrap(
      children: [
        for (var i = 0; i < words.length; i++)
          TweenAnimationBuilder<double>(
            key: ValueKey('$text$i'),
            tween: Tween(begin: 0, end: 1),
            duration: Duration(milliseconds: 420 + i * 70),
            curve: const Cubic(.22, 1, .36, 1),
            builder: (_, v, child) => Opacity(opacity: v.clamp(0, 1), child: Transform.translate(offset: Offset(0, (1 - v) * 14), child: child)),
            child: Text('${words[i]}${i == words.length - 1 ? '' : ' '}', style: style),
          ),
      ],
    );
  }
}

/// Garis kontur topografi dekoratif (padanan `.hb-contour` di web).
class ContourPainter extends CustomPainter {
  ContourPainter(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.1;
    final c = Offset(size.width * .86, size.height * .35);
    for (var i = 1; i <= 7; i++) {
      final r = 22.0 * i;
      final path = Path();
      for (var a = 0; a <= 360; a += 6) {
        final rad = a * math.pi / 180;
        final wob = 1 + .09 * math.sin(rad * 3 + i * .7) + .05 * math.sin(rad * 5 - i);
        final pt = Offset(c.dx + r * 1.35 * wob * math.cos(rad), c.dy + r * wob * math.sin(rad));
        a == 0 ? path.moveTo(pt.dx, pt.dy) : path.lineTo(pt.dx, pt.dy);
      }
      path.close();
      canvas.drawPath(path, paint);
    }
  }

  @override
  bool shouldRepaint(ContourPainter old) => old.color != color;
}

/// Daftar halaman panel: banner judul di atas, isi di bawahnya, ruang untuk dock di dasar.
/// Memakai satu ListView supaya tarik-untuk-segarkan dan gulir tetap bekerja.
class PanelList extends StatelessWidget {
  const PanelList({super.key, required this.children, this.banner = false, this.controller, this.title, this.subtitle, this.padding = const EdgeInsets.fromLTRB(16, 4, 16, kDockSpace)});
  final List<Widget> children;
  final bool banner;
  final ScrollController? controller;
  final String? title, subtitle;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) => ListView(
        controller: controller,
        physics: const AlwaysScrollableScrollPhysics(),
        padding: EdgeInsets.zero,
        children: [
          if (banner) PanelBanner(title: title, subtitle: subtitle),
          Padding(padding: padding, child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: children)),
        ],
      );
}

/// Halaman panel dengan bilah bawah tetap (tombol aksi utama) di atas dock.
class PanelScaffold extends StatelessWidget {
  const PanelScaffold({super.key, required this.body, this.bottomBar});
  final Widget body;
  final Widget? bottomBar;

  @override
  Widget build(BuildContext context) => Material(
        color: Colors.transparent,
        child: Stack(children: [
          Positioned.fill(child: body),
          if (bottomBar != null) Positioned(left: 12, right: 12, bottom: MediaQuery.of(context).padding.bottom + 88, child: bottomBar!),
        ]),
      );
}

/// Versi malas (lazy) dari [PanelList] untuk daftar panjang: banner, [header], lalu item dengan jarak 12.
class PanelListBuilder extends StatelessWidget {
  const PanelListBuilder({super.key, required this.itemCount, required this.itemBuilder, this.header = const [], this.controller});
  final int itemCount;
  final Widget Function(BuildContext, int) itemBuilder;
  final List<Widget> header;
  final ScrollController? controller;

  @override
  Widget build(BuildContext context) => ListView.builder(
        controller: controller,
        physics: const AlwaysScrollableScrollPhysics(),
        padding: EdgeInsets.zero,
        itemCount: itemCount + 2,
        itemBuilder: (ctx, i) {
          if (i == 0) {
            return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              const PanelBanner(),
              if (header.isNotEmpty) Padding(padding: const EdgeInsets.fromLTRB(16, 0, 16, 12), child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: header)),
            ]);
          }
          if (i == itemCount + 1) return const SizedBox(height: kDockSpace);
          return Padding(padding: const EdgeInsets.fromLTRB(16, 0, 16, 12), child: itemBuilder(ctx, i - 1));
        },
      );
}

/// Pengganti Scaffold+AppBar untuk layar di dalam kerangka panel: banner judul ikut bergulir bersama isi
/// (NestedScrollView), isi boleh berupa ListView/Column apa pun. [bottom] menempel di atas dock.
class PanelScreen extends StatelessWidget {
  const PanelScreen({super.key, required this.body, this.bottom, this.title, this.subtitle, this.banner = true});
  final Widget body;
  final Widget? bottom;
  final String? title, subtitle;
  final bool banner;

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.of(context).padding.top + kHeaderSpace;
    final content = NestedScrollView(
      headerSliverBuilder: (_, _) => [
        SliverToBoxAdapter(child: banner ? PanelBanner(title: title, subtitle: subtitle) : SizedBox(height: top)),
      ],
      body: body,
    );
    return Material(
      type: MaterialType.transparency,
      child: Stack(children: [
        Positioned.fill(child: content),
        if (bottom != null)
          Positioned(left: 12, right: 12, bottom: MediaQuery.of(context).padding.bottom + 88, child: bottom!),
      ]),
    );
  }
}

/// Padding bawah standar daftar di dalam panel (menghindari dock).
const EdgeInsets kListPad = EdgeInsets.fromLTRB(16, 4, 16, kDockSpace);
