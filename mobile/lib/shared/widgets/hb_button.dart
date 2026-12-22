import 'package:flutter/material.dart';

/// Tombol aksi utama dengan status loading (mencegah kirim ganda).
class HbButton extends StatelessWidget {
  const HbButton({super.key, required this.label, this.onPressed, this.loading = false, this.icon, this.outlined = false});
  final String label;
  final VoidCallback? onPressed;
  final bool loading, outlined;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    final child = loading
        ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2.4, color: Colors.white))
        : Row(mainAxisSize: MainAxisSize.min, children: [
            if (icon != null) ...[Icon(icon, size: 18), const SizedBox(width: 8)],
            Flexible(child: Text(label, overflow: TextOverflow.ellipsis)),
          ]);
    final cb = loading ? null : onPressed;
    return SizedBox(
      width: double.infinity,
      child: outlined ? OutlinedButton(onPressed: cb, child: child) : FilledButton(onPressed: cb, child: child),
    );
  }
}
