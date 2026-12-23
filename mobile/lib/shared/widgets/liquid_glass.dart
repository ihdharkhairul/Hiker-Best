import 'dart:math' as math;
import 'dart:ui';
import 'package:flutter/material.dart';
import '../../core/theme/hb_palette.dart';

/// Kaca cair seperti `.hb-liquid` di web: gradien lembut, blob warna yang mengalir, dan kilau yang menyapu.
class LiquidGlass extends StatefulWidget {
  const LiquidGlass({super.key, required this.child, this.radius = 28, this.padding = EdgeInsets.zero, this.height});
  final Widget child;
  final double radius;
  final EdgeInsetsGeometry padding;
  final double? height;

  @override
  State<LiquidGlass> createState() => _LiquidGlassState();
}

class _LiquidGlassState extends State<LiquidGlass> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(seconds: 14))..repeat();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final reduce = MediaQuery.of(context).disableAnimations;
    final r = BorderRadius.circular(widget.radius);
    return RepaintBoundary(
      child: ClipRRect(
        borderRadius: r,
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 18, sigmaY: 18),
          child: Container(
            height: widget.height,
            decoration: BoxDecoration(
              borderRadius: r,
              gradient: LinearGradient(colors: p.glass, begin: Alignment.centerLeft, end: Alignment.centerRight),
              border: Border.all(color: p.glassBorder),
              boxShadow: [BoxShadow(color: p.blobs.first.withValues(alpha: .25), blurRadius: 30, offset: const Offset(0, 10), spreadRadius: -10)],
            ),
            child: Stack(fit: StackFit.passthrough, children: [
              if (!reduce)
                Positioned.fill(
                  child: IgnorePointer(
                    child: AnimatedBuilder(
                      animation: _c,
                      builder: (_, _) => CustomPaint(painter: _GlassPainter(_c.value, p.blobs, p.isDark)),
                    ),
                  ),
                ),
              Padding(padding: widget.padding, child: widget.child),
            ]),
          ),
        ),
      ),
    );
  }
}

class _GlassPainter extends CustomPainter {
  _GlassPainter(this.t, this.blobs, this.dark);
  final double t;
  final List<Color> blobs;
  final bool dark;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width, h = size.height;
    final a = t * 2 * math.pi;
    void blob(Color c, double cx, double cy, double rx) {
      final center = Offset(w * cx, h * cy);
      final shader = RadialGradient(colors: [c, c.withValues(alpha: 0)]).createShader(Rect.fromCircle(center: center, radius: rx));
      canvas.drawCircle(center, rx, Paint()..shader = shader);
    }

    final big = math.max(w * .42, h * 1.6);
    blob(blobs[0], .2 + .06 * math.sin(a), .35 + .25 * math.cos(a), big);
    blob(blobs[1], .8 + .06 * math.cos(a), .25 + .3 * math.sin(a * 1.0), big * .9);
    blob(blobs[2], .55 + .1 * math.sin(a + 2), .9 + .2 * math.cos(a + 1), big);

    // Kilau yang menyapu dari kiri ke kanan.
    final sweep = (t * 2) % 1.0;
    final x = -w * .4 + sweep * w * 1.8;
    final rect = Rect.fromLTWH(x, 0, w * .35, h);
    canvas.drawRect(
      rect,
      Paint()
        ..shader = LinearGradient(colors: [
          Colors.white.withValues(alpha: 0),
          Colors.white.withValues(alpha: dark ? .10 : .28),
          Colors.white.withValues(alpha: 0),
        ]).createShader(rect),
    );
  }

  @override
  bool shouldRepaint(_GlassPainter old) => old.t != t;
}
