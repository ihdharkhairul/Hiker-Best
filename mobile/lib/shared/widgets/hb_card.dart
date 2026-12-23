import 'package:flutter/material.dart';
import '../../core/theme/hb_palette.dart';

/// Kartu dasar HikerBest (.hb-card di web); bila [onTap] diisi menjadi dapat disentuh dengan ripple.
class HbCard extends StatelessWidget {
  const HbCard({super.key, required this.child, this.onTap, this.padding = const EdgeInsets.all(16)});
  final Widget child;
  final VoidCallback? onTap;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) => PanelCard(onTap: onTap, padding: padding, child: child);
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

/// Kartu panel seperti `Card` di web: judul, subjudul, aksi di kanan atas, lalu isi.
class PanelCard extends StatelessWidget {
  const PanelCard({super.key, this.title, this.sub, this.action, required this.child, this.padding = const EdgeInsets.all(16), this.onTap});
  final String? title, sub;
  final Widget? action;
  final Widget child;
  final EdgeInsetsGeometry padding;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return Container(
      decoration: BoxDecoration(
        color: p.surface, borderRadius: BorderRadius.circular(14), border: Border.all(color: p.line),
        gradient: p.tinted
            ? const LinearGradient(colors: [Color(0xF0FFFFFF), Color(0xE6F0FDF4), Color(0xE6EFF6FF)], begin: Alignment.topLeft, end: Alignment.bottomRight)
            : null,
        boxShadow: [BoxShadow(color: const Color(0xFF1C2A22).withValues(alpha: p.isDark ? .55 : .14), blurRadius: 18, offset: const Offset(0, 6), spreadRadius: -12)],
      ),
      child: Material(
        color: Colors.transparent, borderRadius: BorderRadius.circular(14), clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: padding,
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              if (title != null || action != null)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        if (title != null) Text(title!, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                        if (sub != null) Text(sub!, style: TextStyle(fontSize: 12, color: p.mute)),
                      ]),
                    ),
                    ?action,
                  ]),
                ),
              child,
            ]),
          ),
        ),
      ),
    );
  }
}

/// Kartu angka ringkasan (KPI) dengan garis kiri 3 px, ikon di kanan atas, dan angka yang menghitung naik.
class Kpi extends StatelessWidget {
  const Kpi({super.key, required this.label, required this.value, required this.hint, required this.icon, required this.tone});
  final String label, hint;
  final int value;
  final IconData icon;
  final Color tone;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final line = p.tinted ? tone : p.ink;
    final chip = p.tinted ? tone : p.forest;
    return Container(
      decoration: BoxDecoration(
        color: p.surface, borderRadius: BorderRadius.circular(14), border: Border.all(color: p.line),
        boxShadow: [BoxShadow(color: const Color(0xFF1C2A22).withValues(alpha: p.isDark ? .55 : .14), blurRadius: 18, offset: const Offset(0, 6), spreadRadius: -12)],
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(14),
        child: Container(
          decoration: BoxDecoration(
            border: Border(left: BorderSide(color: line, width: 3)),
            gradient: p.tinted ? LinearGradient(colors: [tone.withValues(alpha: .2), Colors.white], stops: const [0, .7], begin: Alignment.topLeft, end: Alignment.bottomRight) : null,
          ),
          padding: const EdgeInsets.all(14),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Expanded(child: Text(label, style: TextStyle(color: p.mute, fontSize: 12, fontWeight: FontWeight.w700))),
              Container(
                width: 36, height: 36,
                decoration: BoxDecoration(color: p.tinted ? tone.withValues(alpha: .16) : p.surface2, borderRadius: BorderRadius.circular(10)),
                child: Icon(icon, size: 18, color: chip),
              ),
            ]),
            const SizedBox(height: 2),
            _Num(value),
            const SizedBox(height: 2),
            Text(hint, style: TextStyle(color: p.mute, fontSize: 11.5, fontWeight: FontWeight.w600), maxLines: 2, overflow: TextOverflow.ellipsis),
          ]),
        ),
      ),
    );
  }
}

class _Num extends StatelessWidget {
  const _Num(this.v);
  final int v;
  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: v.toDouble()),
        duration: const Duration(milliseconds: 800),
        curve: Curves.easeOutCubic,
        builder: (_, x, _) => Text('${x.round()}',
            style: const TextStyle(fontSize: 34, fontWeight: FontWeight.w700, height: 1.15, fontFeatures: [FontFeature.tabularFigures()])),
      );
}
