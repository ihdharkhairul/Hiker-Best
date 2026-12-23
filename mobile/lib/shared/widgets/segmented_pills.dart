import 'package:flutter/material.dart';
import '../../core/theme/hb_palette.dart';

/// Pilihan satu dari beberapa seperti `Segmented` di web: wadah kaca tipis dengan pil yang meluncur ke pilihan aktif.
class SegmentedPills<T> extends StatelessWidget {
  const SegmentedPills({super.key, required this.options, required this.value, required this.label, required this.onChanged});
  final List<T> options;
  final T value;
  final String Function(T) label;
  final ValueChanged<T> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final idx = options.indexOf(value).clamp(0, options.length - 1);
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(14), border: Border.all(color: p.glassBorder.withValues(alpha: .6)),
        gradient: LinearGradient(colors: [p.surface.withValues(alpha: .7), p.surface2.withValues(alpha: .5)]),
      ),
      child: LayoutBuilder(builder: (_, cs) {
        final w = cs.maxWidth / options.length;
        return SizedBox(
          height: 44,
          child: Stack(children: [
            AnimatedPositioned(
              duration: const Duration(milliseconds: 360), curve: Curves.easeOutBack,
              left: idx * w, width: w, top: 0, bottom: 0,
              child: Container(
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(10),
                  gradient: LinearGradient(colors: [p.forest.withValues(alpha: .26), p.info.withValues(alpha: .18)]),
                  border: Border.all(color: p.forest.withValues(alpha: .45)),
                ),
              ),
            ),
            Row(children: [
              for (final o in options)
                Expanded(
                  child: InkWell(
                    borderRadius: BorderRadius.circular(10), onTap: () => onChanged(o),
                    child: Center(
                      child: AnimatedDefaultTextStyle(
                        duration: const Duration(milliseconds: 250),
                        style: TextStyle(fontFamily: kSans, fontSize: 14, fontWeight: FontWeight.w700, color: o == value ? p.ink : p.mute),
                        child: Text(label(o), maxLines: 1, overflow: TextOverflow.ellipsis),
                      ),
                    ),
                  ),
                ),
            ]),
          ]),
        );
      }),
    );
  }
}
