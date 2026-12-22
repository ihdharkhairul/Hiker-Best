import 'package:flutter/material.dart';

/// Logo HikerBest: matahari berkacamata di atas gunung (dari frontend/src/app/icon.svg, kanvas 64x64).
class LogoMark extends StatelessWidget {
  const LogoMark({super.key, this.size = 40});
  final double size;

  @override
  Widget build(BuildContext context) => Semantics(
        label: 'Logo HikerBest',
        child: SizedBox(width: size, height: size, child: CustomPaint(painter: _LogoPainter())),
      );
}

class _LogoPainter extends CustomPainter {
  Paint _fill(int c) => Paint()..color = Color(c);
  Paint _stroke(int c, double w, {double a = 1}) => Paint()
    ..color = Color(c).withValues(alpha: a)
    ..style = PaintingStyle.stroke
    ..strokeWidth = w
    ..strokeCap = StrokeCap.round
    ..strokeJoin = StrokeJoin.round;

  Path _poly(List<double> p) {
    final path = Path()..moveTo(p[0], p[1]);
    for (var i = 2; i < p.length; i += 2) {
      path.lineTo(p[i], p[i + 1]);
    }
    return path..close();
  }

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 64, size.height / 64);
    canvas.clipRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(0, 0, 64, 64), const Radius.circular(16)));
    canvas.drawRect(const Rect.fromLTWH(0, 0, 64, 64), _fill(0xFF1F4D3A));

    final ray = _stroke(0xFFFDE047, 2.6);
    for (final r in const [
      [32.0, 11.5, 32.4, 5.5], [42.4, 15.8, 46.2, 11.6], [21.8, 16.2, 18.6, 12.9],
      [46.6, 25.4, 52.6, 24.6], [17.4, 26.1, 12.2, 26.9],
    ]) {
      canvas.drawLine(Offset(r[0], r[1]), Offset(r[2], r[3]), ray);
    }
    canvas.drawLine(const Offset(45.8, 33.2), const Offset(49.8, 35.4), _stroke(0xFFFDE047, 2));

    canvas.drawCircle(const Offset(32, 26), 11, _fill(0xFFFACC15));
    canvas.drawCircle(const Offset(32.5, 25.6), 11.3, _stroke(0xFFEAB308, 1.3, a: .6));

    // Kacamata hitam
    final glass = _fill(0xFF111827);
    canvas.drawPath(
        Path()..moveTo(24.6, 22.4)..lineTo(31, 22.4)..lineTo(30.4, 25.6)
          ..quadraticBezierTo(30, 27.5, 27.7, 27.5)..quadraticBezierTo(25.3, 27.4, 25, 25.6)..close(),
        glass);
    canvas.drawPath(
        Path()..moveTo(33, 22.4)..lineTo(39.4, 22.4)..lineTo(39, 25.6)
          ..quadraticBezierTo(38.6, 27.5, 36.3, 27.5)..quadraticBezierTo(34, 27.4, 33.6, 25.6)..close(),
        glass);
    canvas.drawPath(
        Path()..moveTo(23.6, 22.1)..cubicTo(28, 21.6, 36, 21.6, 40.4, 22.1), _stroke(0xFF111827, 1.7));
    canvas.drawLine(const Offset(26.2, 23.6), const Offset(28, 23.4), _stroke(0xFFFFFFFF, 1, a: .75));
    canvas.drawPath(
        Path()..moveTo(29.6, 30.6)..quadraticBezierTo(32.1, 32.9, 34.6, 30.4), _stroke(0xFF92400E, 1.6));

    // Gunung belakang dan depan
    final back = _poly([25, 64, 44, 40.5, 51.5, 48.5, 57.5, 44.5, 64, 50, 64, 64]);
    canvas.drawPath(back, _fill(0xFF2E7D5B));
    canvas.drawPath(back, _stroke(0xFF14532D, 1.2));
    final front = _poly([0, 64, 0, 51, 12, 40.5, 19, 46.5, 30.5, 35.5, 47, 64]);
    canvas.drawPath(front, _fill(0xFFBEF264));
    canvas.drawPath(front, _stroke(0xFF14532D, 1.4));
    canvas.drawPath(_poly([30.5, 35.5, 26.6, 40.2, 29, 39.4, 30.6, 41.6, 32.9, 39.2]), _fill(0xFFFFFFFF));
    canvas.drawPath(
        Path()..moveTo(8, 56)..quadraticBezierTo(15, 53, 22, 56), _stroke(0xFF14532D, 1.2, a: .45));
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant CustomPainter old) => false;
}
