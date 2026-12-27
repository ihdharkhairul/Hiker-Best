import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../shared/widgets/contour_decoration.dart';
import '../../../shared/widgets/logo_mark.dart';
import '../../../shared/widgets/state_views.dart';
import '../../auth/presentation/auth_controller.dart';

/// Pembuka aplikasi. Router menahan pengguna di /splash sampai animasi ini selesai (sekali per peluncuran),
/// jadi login atau beranda tidak muncul sebelum pembuka tuntas, secepat apa pun sesi dipulihkan.
final ValueNotifier<bool> introDone = ValueNotifier<bool>(false);

/// Total durasi animasi pembuka.
const _total = Duration(milliseconds: 2400);

class SplashScreen extends ConsumerStatefulWidget {
  const SplashScreen({super.key});

  @override
  ConsumerState<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends ConsumerState<SplashScreen> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: _total);

  @override
  void initState() {
    super.initState();
    if (introDone.value) {
      _c.value = 1;
    } else {
      _c.forward().whenComplete(() => introDone.value = true);
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // Hormati pengaturan "kurangi gerakan": lewati animasi, tampilkan logo sebentar saja.
    if (!introDone.value && MediaQuery.of(context).disableAnimations && _c.isAnimating) {
      _c.stop();
      _c.value = 1;
      Future.delayed(const Duration(milliseconds: 400), () => introDone.value = true);
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = ref.watch(authControllerProvider);
    if (s.status == AuthStatus.error) {
      return Scaffold(
        body: ErrorState(error: Exception(s.error), onRetry: () => ref.read(authControllerProvider.notifier).bootstrap()),
      );
    }
    final p = context.hb;
    return DecoratedBox(
      decoration: BoxDecoration(color: p.paper, image: hbContour(context)),
      child: Scaffold(
        backgroundColor: Colors.transparent,
        body: AnimatedBuilder(
          animation: _c,
          builder: (context, _) {
            double seg(double a, double b, [Curve curve = Curves.easeOutCubic]) =>
                curve.transform(((_c.value - a) / (b - a)).clamp(0.0, 1.0));
            final draw = seg(0.0, 0.55, Curves.easeInOutCubic);   // punggungan gunung tergambar
            final logo = seg(0.30, 0.72, Curves.easeOutBack);      // logo muncul dan sedikit memantul
            final text = seg(0.62, 0.95);                          // nama aplikasi naik
            return Center(
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                SizedBox(
                  width: 240, height: 190,
                  child: Stack(alignment: Alignment.center, children: [
                    Positioned(
                      left: 0, right: 0, bottom: 14,
                      child: Opacity(
                        opacity: 1 - seg(0.7, 1.0) * 0.7,
                        child: CustomPaint(size: const Size(240, 90), painter: _RidgePainter(draw, p.forest, p.mute)),
                      ),
                    ),
                    Opacity(
                      opacity: logo.clamp(0.0, 1.0),
                      child: Transform.scale(scale: 0.55 + 0.45 * logo, child: const LogoMark(size: 168)),
                    ),
                  ]),
                ),
                const SizedBox(height: 12),
                Opacity(
                  opacity: text,
                  child: Transform.translate(
                    offset: Offset(0, 14 * (1 - text)),
                    child: Text.rich(
                      TextSpan(children: [
                        TextSpan(text: 'Hiker', style: TextStyle(color: p.ink)),
                        TextSpan(text: 'Best', style: TextStyle(color: p.forest)),
                      ]),
                      style: const TextStyle(fontSize: 30, fontWeight: FontWeight.w900, letterSpacing: -0.5),
                    ),
                  ),
                ),
                const SizedBox(height: 22),
                // Bila sesi belum selesai dipulihkan saat animasi usai, tampilkan penanda memuat halus.
                SizedBox(
                  height: 18,
                  child: _c.value >= 1 && s.status == AuthStatus.loading
                      ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2))
                      : null,
                ),
              ]),
            );
          },
        ),
      ),
    );
  }
}

/// Dua punggungan gunung yang digambar bertahap dari kiri ke kanan (garis tepi progresif).
class _RidgePainter extends CustomPainter {
  _RidgePainter(this.t, this.front, this.back);
  final double t;
  final Color front, back;

  static const _front = <double>[0, 104, 40, 80, 60, 89, 98, 50, 124, 72, 152, 30, 180, 60, 200, 47, 236, 84, 262, 69, 292, 93, 320, 84];
  static const _back = <double>[0, 92, 30, 74, 66, 84, 110, 58, 140, 66, 176, 44, 214, 70, 250, 54, 284, 76, 320, 64];

  Path _path(List<double> v, Size s) {
    final sx = s.width / 320, sy = s.height / 120;
    final p = Path()..moveTo(v[0] * sx, v[1] * sy);
    for (var i = 2; i < v.length; i += 2) {
      p.lineTo(v[i] * sx, v[i + 1] * sy);
    }
    return p;
  }

  void _draw(Canvas canvas, Path path, Paint paint) {
    for (final m in path.computeMetrics()) {
      canvas.drawPath(m.extractPath(0, m.length * t), paint);
    }
  }

  @override
  void paint(Canvas canvas, Size size) {
    Paint pen(Color c, double w) => Paint()
      ..color = c
      ..style = PaintingStyle.stroke
      ..strokeWidth = w
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    _draw(canvas, _path(_back, size), pen(back.withValues(alpha: .55), 2));
    _draw(canvas, _path(_front, size), pen(front, 2.6));
  }

  @override
  bool shouldRepaint(_RidgePainter o) => o.t != t || o.front != front || o.back != back;
}
