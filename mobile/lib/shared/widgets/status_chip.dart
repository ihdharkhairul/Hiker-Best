import 'package:flutter/material.dart';
import '../../core/theme/hb_palette.dart';

enum StatusTone { ok, warn, danger, info, neutral }

/// Lencana status (booking, bukti, cuaca). Teks selalu ada, bukan hanya warna.
class StatusChip extends StatelessWidget {
  const StatusChip(this.label, {super.key, this.tone = StatusTone.neutral, this.icon, this.color});
  final String label;
  final StatusTone tone;
  final IconData? icon;

  /// Warna khusus (menimpa warna dari [tone]), mis. tingkat kesulitan gunung.
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final c = color ?? switch (tone) {
      StatusTone.ok => p.ok, StatusTone.warn => p.warn, StatusTone.danger => p.danger,
      StatusTone.info => p.info, StatusTone.neutral => p.mute,
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(color: c.withValues(alpha: .14), borderRadius: BorderRadius.circular(999)),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        if (icon != null) ...[Icon(icon, size: 14, color: c), const SizedBox(width: 4)],
        Text(label, style: TextStyle(color: c, fontSize: 12, fontWeight: FontWeight.w700)),
      ]),
    );
  }
}
