import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../shared/widgets/hb_card.dart';

class PrepareScreen extends StatelessWidget {
  const PrepareScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final items = [
      (Icons.map_outlined, 'Peta', 'Peta interaktif lokasi gunung', '/persiapan/peta', p.info),
      (Icons.cloud_outlined, 'Cuaca', 'Prakiraan BMKG untuk tiap gunung', '/persiapan/cuaca', p.info),
      (Icons.download_for_offline_outlined, 'Peta offline', 'Unduh peta untuk booking yang disetujui', '/persiapan/peta-offline', p.ok),
      (Icons.checklist, 'Checklist', 'Centang kesiapan perlengkapanmu', '/persiapan/checklist', p.ok),
      (Icons.backpack_outlined, 'Perlengkapan', 'Daftar peralatan pendakian', '/persiapan/peralatan', p.warn),
      (Icons.menu_book_outlined, 'Tips pendakian', 'Artikel persiapan dan keselamatan', '/persiapan/tips', p.warn),
    ];
    return Scaffold(
      appBar: AppBar(title: const Text('Persiapan')),
      body: ListView(padding: const EdgeInsets.all(16), children: [
        for (final (icon, title, sub, path, tone) in items)
          Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: HbCard(
              onTap: () => context.push(path),
              child: Row(children: [
                HbIconTile(icon, tone: tone),
                const SizedBox(width: 14),
                Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(title, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                  Text(sub, style: TextStyle(color: p.mute)),
                ])),
                Icon(Icons.chevron_right, color: p.mute),
              ]),
            ),
          ),
      ]),
    );
  }
}
