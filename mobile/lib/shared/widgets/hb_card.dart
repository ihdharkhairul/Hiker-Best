import 'package:flutter/material.dart';
import '../../core/theme/hb_palette.dart';

/// Kartu dasar HikerBest; bila [onTap] diisi menjadi dapat disentuh dengan ripple.
class HbCard extends StatelessWidget {
  const HbCard({super.key, required this.child, this.onTap, this.padding = const EdgeInsets.all(16)});
  final Widget child;
  final VoidCallback? onTap;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return Material(
      color: p.surface,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14), side: BorderSide(color: p.line)),
      clipBehavior: Clip.antiAlias,
      child: InkWell(onTap: onTap, child: Padding(padding: padding, child: child)),
    );
  }
}

/// Kotak ikon (di tema Warna ikon memakai nada [tone]).
class HbIconTile extends StatelessWidget {
  const HbIconTile(this.icon, {super.key, this.tone, this.size = 44});
  final IconData icon;
  final Color? tone;
  final double size;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final c = p.tinted && tone != null ? tone! : p.forest;
    return Container(
      width: size, height: size,
      decoration: BoxDecoration(
        color: p.tinted ? c.withValues(alpha: .16) : p.surface2,
        borderRadius: BorderRadius.circular(10),
      ),
      child: Icon(icon, color: c, size: size * .5),
    );
  }
}

class SectionHeader extends StatelessWidget {
  const SectionHeader(this.title, {super.key, this.action, this.onAction});
  final String title;
  final String? action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) => Row(children: [
        Expanded(child: Text(title, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800))),
        if (action != null) TextButton(onPressed: onAction, child: Text(action!)),
      ]);
}
