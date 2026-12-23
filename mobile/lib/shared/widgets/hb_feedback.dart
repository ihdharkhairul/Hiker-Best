import 'dart:async';
import 'dart:ui';
import 'package:flutter/material.dart';
import '../../core/theme/hb_palette.dart';

enum ToastKind { success, error, info }

class _ToastItem {
  _ToastItem(this.id, this.kind, this.text);
  final int id;
  final ToastKind kind;
  final String text;
}

/// Pengganti SnackBar: toast kaca di atas dock, sama dengan toast di web (sukses, gagal, info).
class ToastController extends ChangeNotifier {
  final List<_ToastItem> _items = [];
  int _seq = 0;

  void show(ToastKind kind, String text) {
    final id = ++_seq;
    _items.add(_ToastItem(id, kind, text));
    if (_items.length > 3) _items.removeAt(0);
    notifyListeners();
    Timer(Duration(seconds: kind == ToastKind.error ? 6 : 4), () => dismiss(id));
  }

  void dismiss(int id) {
    _items.removeWhere((e) => e.id == id);
    notifyListeners();
  }
}

final toastController = ToastController();

void toastSuccess(String text) => toastController.show(ToastKind.success, text);
void toastError(String text) => toastController.show(ToastKind.error, text);
void toastInfo(String text) => toastController.show(ToastKind.info, text);

class ToastHost extends StatelessWidget {
  const ToastHost({super.key});

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: toastController,
        builder: (context, _) {
          final items = toastController._items;
          if (items.isEmpty) return const SizedBox.shrink();
          final bottom = MediaQuery.of(context).padding.bottom;
          return Positioned(
            left: 16, right: 16, bottom: bottom + 104,
            child: Material(type: MaterialType.transparency, child: Column(mainAxisSize: MainAxisSize.min, children: [
              for (final t in items) _ToastTile(key: ValueKey(t.id), item: t),
            ])),
          );
        },
      );
}

class _ToastTile extends StatelessWidget {
  const _ToastTile({super.key, required this.item});
  final _ToastItem item;

  @override
  Widget build(BuildContext context) {
    final (icon, colors) = switch (item.kind) {
      ToastKind.success => (Icons.check_circle_outline, [const Color(0xF0047857), const Color(0xEB0E7490)]),
      ToastKind.error => (Icons.cancel_outlined, [const Color(0xF0B91C1C), const Color(0xEBC2410C)]),
      ToastKind.info => (Icons.info_outline, [const Color(0xF01E5A8A), const Color(0xEB0E7490)]),
    };
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: const Duration(milliseconds: 380),
      curve: const Cubic(.22, 1, .36, 1),
      builder: (_, v, child) => Opacity(opacity: v, child: Transform.translate(offset: Offset(0, (1 - v) * 24), child: child)),
      child: Padding(
        padding: const EdgeInsets.only(top: 8),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(18),
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 14, sigmaY: 14),
            child: Container(
              padding: const EdgeInsets.fromLTRB(14, 10, 6, 10),
              decoration: BoxDecoration(
                gradient: LinearGradient(colors: colors),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: Colors.white.withValues(alpha: .35)),
                boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: .35), blurRadius: 28, offset: const Offset(0, 14), spreadRadius: -12)],
              ),
              child: Row(children: [
                Icon(icon, color: Colors.white, size: 22),
                const SizedBox(width: 10),
                Expanded(child: Text(item.text, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 14, height: 1.3))),
                Semantics(
                  button: true, label: 'Tutup notifikasi',
                  child: IconButton(
                    onPressed: () => toastController.dismiss(item.id),
                    icon: Icon(Icons.close, color: Colors.white.withValues(alpha: .8), size: 18),
                  ),
                ),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}

/// Dialog konfirmasi kaca (pengganti AlertDialog). Mengembalikan true bila dikonfirmasi.
Future<bool> hbConfirm(
  BuildContext context, {
  String? title,
  required String message,
  String? confirmLabel,
  String cancelLabel = 'Batal',
  bool danger = false,
}) async {
  final r = await showGeneralDialog<bool>(
    context: context,
    barrierDismissible: true,
    barrierLabel: 'Tutup',
    barrierColor: const Color(0x800C1812),
    transitionDuration: const Duration(milliseconds: 280),
    transitionBuilder: (_, a, _, child) {
      final c = CurvedAnimation(parent: a, curve: const Cubic(.22, 1, .36, 1));
      return BackdropFilter(
        filter: ImageFilter.blur(sigmaX: 4 * c.value, sigmaY: 4 * c.value),
        child: FadeTransition(opacity: c, child: ScaleTransition(scale: Tween(begin: .94, end: 1.0).animate(c), child: child)),
      );
    },
    pageBuilder: (ctx, _, _) {
      final p = ctx.hb;
      final tone = danger ? p.danger : p.forest;
      return Center(
        child: Material(
          color: Colors.transparent,
          child: Container(
            margin: const EdgeInsets.symmetric(horizontal: 28),
            padding: const EdgeInsets.fromLTRB(22, 22, 22, 18),
            constraints: const BoxConstraints(maxWidth: 420),
            decoration: BoxDecoration(
              color: p.surface, borderRadius: BorderRadius.circular(20),
              border: Border.all(color: p.line),
              boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: .3), blurRadius: 40, offset: const Offset(0, 20), spreadRadius: -12)],
            ),
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
              Container(
                width: 48, height: 48,
                decoration: BoxDecoration(color: tone.withValues(alpha: .14), borderRadius: BorderRadius.circular(14)),
                child: Icon(Icons.warning_amber_rounded, color: tone, size: 26),
              ),
              const SizedBox(height: 14),
              Text(title ?? (danger ? 'Konfirmasi penghapusan' : 'Konfirmasi'),
                  style: Theme.of(ctx).textTheme.titleLarge?.copyWith(fontSize: 18)),
              const SizedBox(height: 6),
              Text(message, style: TextStyle(color: p.mute, height: 1.45, fontSize: 14)),
              const SizedBox(height: 20),
              Row(children: [
                Expanded(child: OutlinedButton(onPressed: () => Navigator.of(ctx).pop(false), child: Text(cancelLabel))),
                const SizedBox(width: 10),
                Expanded(
                  child: FilledButton(
                    style: FilledButton.styleFrom(backgroundColor: danger ? p.danger : p.trail, foregroundColor: danger ? Colors.white : p.onTrail),
                    onPressed: () => Navigator.of(ctx).pop(true),
                    child: Text(confirmLabel ?? (danger ? 'Hapus' : 'Ya, lanjutkan')),
                  ),
                ),
              ]),
            ]),
          ),
        ),
      );
    },
  );
  return r ?? false;
}
