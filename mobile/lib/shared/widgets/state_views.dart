import 'package:flutter/material.dart';
import '../../core/network/api_exception.dart';
import '../../core/theme/hb_palette.dart';

/// Tampilan kosong (belum ada data).
class EmptyState extends StatelessWidget {
  const EmptyState({super.key, required this.icon, required this.title, this.message, this.action, this.onAction});
  final IconData icon;
  final String title;
  final String? message, action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) => _Centered(
        icon: icon, title: title, message: message, action: action, onAction: onAction,
      );
}

/// Tampilan gagal-muat dengan tombol coba lagi; ikon menyesuaikan jenis error.
class ErrorState extends StatelessWidget {
  const ErrorState({super.key, required this.error, this.onRetry});
  final Object error;
  final VoidCallback? onRetry;

  @override
  Widget build(BuildContext context) {
    final kind = error is ApiException ? (error as ApiException).kind : ApiErrorKind.other;
    final icon = switch (kind) {
      ApiErrorKind.network => Icons.wifi_off_rounded,
      ApiErrorKind.server => Icons.cloud_off_rounded,
      ApiErrorKind.forbidden => Icons.lock_outline_rounded,
      _ => Icons.error_outline_rounded,
    };
    final title = switch (kind) {
      ApiErrorKind.network => 'Tidak ada koneksi',
      ApiErrorKind.server => 'Server bermasalah',
      _ => 'Gagal memuat data',
    };
    return _Centered(
      icon: icon, title: title, message: error is ApiException ? (error as ApiException).message : 'Terjadi kesalahan.',
      action: onRetry == null ? null : 'Coba lagi', onAction: onRetry,
    );
  }
}

/// Kotak kosong/gagal bergaris putus, padanan komponen Empty di web.
class _Centered extends StatelessWidget {
  const _Centered({required this.icon, required this.title, this.message, this.action, this.onAction});
  final IconData icon;
  final String title;
  final String? message, action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return CustomPaint(
      painter: _DashedBorder(p.line),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 28),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Container(
            width: 44, height: 44,
            decoration: BoxDecoration(color: p.surface2, shape: BoxShape.circle),
            child: Icon(icon, size: 22, color: p.mute),
          ),
          const SizedBox(height: 10),
          Text(title, textAlign: TextAlign.center, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
          if (message != null) ...[
            const SizedBox(height: 4),
            Text(message!, textAlign: TextAlign.center, style: TextStyle(color: p.mute, height: 1.4, fontSize: 14, fontWeight: FontWeight.w500)),
          ],
          if (action != null) ...[
            const SizedBox(height: 14),
            FilledButton(onPressed: onAction, child: Text(action!)),
          ],
        ]),
      ),
    );
  }
}

class _DashedBorder extends CustomPainter {
  _DashedBorder(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final path = Path()..addRRect(RRect.fromRectAndRadius(Offset.zero & size, const Radius.circular(14)));
    final paint = Paint()..color = color..style = PaintingStyle.stroke..strokeWidth = 1.2;
    for (final m in path.computeMetrics()) {
      var d = 0.0;
      while (d < m.length) {
        canvas.drawPath(m.extractPath(d, d + 5), paint);
        d += 9;
      }
    }
  }

  @override
  bool shouldRepaint(_DashedBorder old) => old.color != color;
}
