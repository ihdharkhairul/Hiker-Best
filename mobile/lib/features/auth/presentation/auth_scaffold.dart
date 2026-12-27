import 'dart:ui' show ImageFilter;
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../shared/widgets/contour_decoration.dart';
import '../../../shared/widgets/logo_mark.dart';

/// Kerangka layar auth: logo, judul, isi bisa digulir (aman untuk keyboard dan layar kecil).
class AuthScaffold extends StatelessWidget {
  const AuthScaffold({super.key, required this.title, this.subtitle, required this.children, this.showBack = false, this.tab});
  final String title;
  final String? subtitle;
  final List<Widget> children;
  final bool showBack;

  /// 'login' atau 'register': tampilkan tab Masuk/Daftar (peralihan geser antar layar). null = tanpa tab.
  final String? tab;

  @override
  Widget build(BuildContext context) => DecoratedBox(
      decoration: BoxDecoration(color: context.hb.paper, image: hbContour(context)),
      child: Scaffold(
        backgroundColor: Colors.transparent,
        appBar: showBack ? AppBar(backgroundColor: Colors.transparent) : null,
        body: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(24, 16, 24, 32),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 440),
                child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  const Align(alignment: Alignment.centerLeft, child: LogoMark(size: 56)),
                  if (tab != null) ...[const SizedBox(height: 16), _AuthTabs(active: tab!)],
                  const SizedBox(height: 20),
                  Text(title, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
                  if (subtitle != null) ...[
                    const SizedBox(height: 6),
                    Text(subtitle!, style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant, height: 1.4)),
                  ],
                  const SizedBox(height: 24),
                  ...children,
                ]),
              ),
            ),
          ),
        ),
      ));
}

/// Tab Masuk/Daftar bergaya segmen. Berpindah tab = berpindah layar dengan geser + pudar (lihat rute di app_router).
class _AuthTabs extends StatelessWidget {
  const _AuthTabs({required this.active});
  final String active;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    Widget item(String key, String label, String path) {
      final on = active == key;
      return Expanded(
        child: Semantics(
          button: true, selected: on, label: label,
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            onTap: on ? null : () => context.go(path),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 220), curve: Curves.easeOutCubic,
              height: 44, alignment: Alignment.center,
              decoration: BoxDecoration(
                color: on ? p.surface : Colors.transparent,
                borderRadius: BorderRadius.circular(10),
                border: on ? Border.all(color: p.line) : null,
              ),
              child: Text(label, style: TextStyle(fontWeight: FontWeight.w800, color: on ? p.ink : p.mute)),
            ),
          ),
        ),
      );
    }

    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(color: p.surface2, borderRadius: BorderRadius.circular(14)),
      child: Row(children: [item('login', 'Masuk', '/login'), item('register', 'Daftar', '/registrasi')]),
    );
  }
}

/// Kartu kaca layar auth: bentuk sudut, ornamen sudut, cahaya neon, dan gradien berganti antara tab Masuk dan Daftar.
/// Setiap layar baru memulai dari bentuk tab lawannya lalu berubah ke bentuknya sendiri, sehingga saat peralihan
/// terlihat seperti satu panel yang berubah bentuk (digabung dengan geser + pudar antar layar di app_router).
class _GlassCard extends StatefulWidget {
  const _GlassCard({required this.tab, required this.child});
  final String? tab;
  final Widget child;

  @override
  State<_GlassCard> createState() => _GlassCardState();
}

class _GlassCardState extends State<_GlassCard> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 750));

  static const _login = (tl: 34.0, tr: 12.0, br: 34.0, bl: 12.0);
  static const _register = (tl: 12.0, tr: 34.0, br: 12.0, bl: 34.0);
  static const _neutral = (tl: 22.0, tr: 22.0, br: 22.0, bl: 22.0);

  ({double tl, double tr, double br, double bl}) _shape(String? t) => t == 'login' ? _login : t == 'register' ? _register : _neutral;
  Color _glow(String? t) => t == 'login' ? const Color(0xFF34D399) : t == 'register' ? const Color(0xFFFACC15) : const Color(0xFF22D3EE);

  @override
  void initState() {
    super.initState();
    _c.value = widget.tab == null ? 1 : 0;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (widget.tab == null || _c.value == 1 || _c.isAnimating) return;
    if (MediaQuery.of(context).disableAnimations) {
      _c.value = 1;
    } else {
      _c.forward();
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final tab = widget.tab;
    final from = tab == 'login' ? 'register' : tab == 'register' ? 'login' : null;
    return AnimatedBuilder(
      animation: _c,
      builder: (context, child) {
        final t = Curves.easeInOutCubic.transform(_c.value);
        final a = _shape(from), b = _shape(tab);
        double l(double x, double y) => x + (y - x) * t;
        final radius = BorderRadius.only(
          topLeft: Radius.circular(l(a.tl, b.tl)), topRight: Radius.circular(l(a.tr, b.tr)),
          bottomRight: Radius.circular(l(a.br, b.br)), bottomLeft: Radius.circular(l(a.bl, b.bl)),
        );
        final glow = Color.lerp(_glow(from), _glow(tab), t)!;
        // Pasangan sudut yang besar: login = kiri-atas dan kanan-bawah, daftar = kanan-atas dan kiri-bawah.
        double corner(bool bigOnLogin) {
          final bigNow = tab == null ? false : (tab == 'login') == bigOnLogin;
          final bigBefore = from == null ? false : (from == 'login') == bigOnLogin;
          return l(bigBefore ? 30 : 12, bigNow ? 30 : 12);
        }
        final blobX = from == null ? 0.0 : l(from == 'login' ? -1.0 : 1.0, tab == 'login' ? -1.0 : 1.0);
        Widget bracket({required Alignment at, required double size, required Border border, required BorderRadius r}) => Align(
              alignment: at,
              child: Padding(
                padding: const EdgeInsets.all(10),
                child: Container(
                  width: size, height: size,
                  decoration: BoxDecoration(
                    border: border, borderRadius: r,
                    boxShadow: [BoxShadow(color: glow.withValues(alpha: .7), blurRadius: 8)],
                  ),
                ),
              ),
            );
        final side = BorderSide(color: glow, width: 2);
        return DecoratedBox(
          decoration: BoxDecoration(
            borderRadius: radius,
            boxShadow: [BoxShadow(color: glow.withValues(alpha: .28), blurRadius: 30, spreadRadius: 1)],
          ),
          child: ClipRRect(
            borderRadius: radius,
            child: BackdropFilter(
              filter: ImageFilter.blur(sigmaX: 18, sigmaY: 18),
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: p.surface.withValues(alpha: .78),
                  borderRadius: radius,
                  border: Border.all(color: glow.withValues(alpha: .55)),
                ),
                child: Stack(children: [
                  Positioned.fill(
                    child: IgnorePointer(
                      child: DecoratedBox(
                        decoration: BoxDecoration(
                          gradient: RadialGradient(center: Alignment(blobX, -1.1), radius: 1.0, colors: [glow.withValues(alpha: .30), Colors.transparent]),
                        ),
                      ),
                    ),
                  ),
                  Positioned.fill(child: IgnorePointer(child: bracket(at: Alignment.topLeft, size: corner(true), border: Border(top: side, left: side), r: const BorderRadius.only(topLeft: Radius.circular(8))))),
                  Positioned.fill(child: IgnorePointer(child: bracket(at: Alignment.topRight, size: corner(false), border: Border(top: side, right: side), r: const BorderRadius.only(topRight: Radius.circular(8))))),
                  Positioned.fill(child: IgnorePointer(child: bracket(at: Alignment.bottomLeft, size: corner(false), border: Border(bottom: side, left: side), r: const BorderRadius.only(bottomLeft: Radius.circular(8))))),
                  Positioned.fill(child: IgnorePointer(child: bracket(at: Alignment.bottomRight, size: corner(true), border: Border(bottom: side, right: side), r: const BorderRadius.only(bottomRight: Radius.circular(8))))),
                  child!,
                ]),
              ),
            ),
          ),
        );
      },
      child: Padding(padding: const EdgeInsets.fromLTRB(20, 20, 20, 24), child: widget.child),
    );
  }
}
