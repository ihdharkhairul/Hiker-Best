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

class _Centered extends StatelessWidget {
  const _Centered({required this.icon, required this.title, this.message, this.action, this.onAction});
  final IconData icon;
  final String title;
  final String? message, action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return Center(
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(32),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Container(
            width: 72, height: 72,
            decoration: BoxDecoration(color: p.surface2, shape: BoxShape.circle),
            child: Icon(icon, size: 34, color: p.forest),
          ),
          const SizedBox(height: 16),
          Text(title, textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
          if (message != null) ...[
            const SizedBox(height: 6),
            Text(message!, textAlign: TextAlign.center, style: TextStyle(color: p.mute, height: 1.4)),
          ],
          if (action != null) ...[
            const SizedBox(height: 20),
            FilledButton(onPressed: onAction, child: Text(action!)),
          ],
        ]),
      ),
    );
  }
}
