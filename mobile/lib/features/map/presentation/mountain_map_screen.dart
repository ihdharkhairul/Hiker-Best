import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:latlong2/latlong.dart';
import '../../../shared/widgets/net_image.dart';
import '../../../shared/widgets/panel_page.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/state_views.dart';
import '../../destinations/data/destination_repository.dart';
import '../../destinations/data/mountain.dart';
import '../../destinations/presentation/mountain_card.dart';

enum _Base {
  topo('Topografi', 'https://a.tile.opentopomap.org/{z}/{x}/{y}.png', 'Data OpenStreetMap, SRTM | OpenTopoMap (CC-BY-SA)', 17),
  standar('Standar', 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', '© OpenStreetMap contributors', 19),
  satelit('Satelit', 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', 'Esri, Maxar, Earthstar Geographics', 18);

  const _Base(this.label, this.url, this.attribution, this.maxZoom);
  final String label, url, attribution;
  final int maxZoom;
}

/// Peta interaktif semua gunung (koordinat dari API). Tile butuh internet.
class MountainMapScreen extends ConsumerStatefulWidget {
  const MountainMapScreen({super.key});
  @override
  ConsumerState<MountainMapScreen> createState() => _State();
}

class _State extends ConsumerState<MountainMapScreen> {
  _Base _base = _Base.topo;

  void _show(Mountain m) {
    final p = context.hb;
    showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      builder: (c) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(m.name, style: Theme.of(c).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
            Text('${m.location} · ${m.altitude} mdpl', style: TextStyle(color: p.mute)),
            const SizedBox(height: 8),
            Wrap(spacing: 8, children: [difficultyChip(m.difficulty)]),
            const SizedBox(height: 6),
            Text(formatRupiah(m.ticketPrice), style: TextStyle(color: p.trail, fontWeight: FontWeight.w800)),
            const SizedBox(height: 14),
            SizedBox(width: double.infinity, child: FilledButton(onPressed: () { c.pop(); context.push('/destinasi/${m.slug}'); }, child: const Text('Lihat detail'))),
          ]),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final async = ref.watch(allMountainsProvider);
    return PanelScreen(body: async.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => ErrorState(error: e, onRetry: () => ref.invalidate(allMountainsProvider)),
        data: (all) {
          final pts = all.where((m) => m.latitude != null && m.longitude != null).toList();
          if (pts.isEmpty) return const EmptyState(icon: Icons.map_outlined, title: 'Belum ada koordinat gunung');
          final bounds = LatLngBounds.fromPoints([for (final m in pts) LatLng(m.latitude!, m.longitude!)]);
          return Stack(children: [
            FlutterMap(
              key: ValueKey(_base),
              options: MapOptions(
                initialCameraFit: CameraFit.bounds(bounds: bounds, padding: const EdgeInsets.all(48), maxZoom: 11),
                minZoom: 4,
                interactionOptions: const InteractionOptions(flags: InteractiveFlag.all & ~InteractiveFlag.rotate),
              ),
              children: [
                TileLayer(urlTemplate: _base.url, maxNativeZoom: _base.maxZoom, userAgentPackageName: 'id.hikerbest.hikerbest_mobile'),
                MarkerLayer(markers: [
                  for (final m in pts)
                    Marker(
                      point: LatLng(m.latitude!, m.longitude!), width: 56, height: 66, alignment: Alignment.topCenter,
                      child: Semantics(
                        button: true, label: 'Gunung ${m.name}',
                        child: GestureDetector(
                          onTap: () => _show(m),
                          child: _PhotoPin(m),
                        ),
                      ),
                    ),
                ]),
              ],
            ),
            Positioned(
              left: 8, bottom: 8,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(color: p.surface.withValues(alpha: .85), borderRadius: BorderRadius.circular(6)),
                child: Text(_base.attribution, style: TextStyle(fontSize: 10, color: p.mute)),
              ),
            ),
            Positioned(
              top: 12, left: 12, right: 12,
              child: Align(
                alignment: Alignment.topLeft,
                child: SegmentedButton<_Base>(
                  showSelectedIcon: false,
                  style: SegmentedButton.styleFrom(backgroundColor: p.surface),
                  segments: [for (final b in _Base.values) ButtonSegment(value: b, label: Text(b.label))],
                  selected: {_base},
                  onSelectionChanged: (s) => setState(() => _base = s.first),
                ),
              ),
            ),
          ]);
        },
      ),
    );
  }
}

/// Penanda peta berupa foto gunung bulat dengan cincin warna tingkat kesulitan dan ekor penunjuk (sama dengan web).
class _PhotoPin extends StatelessWidget {
  const _PhotoPin(this.m);
  final Mountain m;

  @override
  Widget build(BuildContext context) {
    final c = difficultyColor(m.difficulty);
    return Stack(alignment: Alignment.topCenter, children: [
      Positioned(
        bottom: 6,
        child: Transform.rotate(angle: 0.785398, child: Container(width: 14, height: 14, decoration: BoxDecoration(color: c, borderRadius: BorderRadius.circular(3)))),
      ),
      Container(
        width: 56, height: 56, padding: const EdgeInsets.all(3),
        decoration: BoxDecoration(shape: BoxShape.circle, color: c, boxShadow: const [BoxShadow(blurRadius: 8, color: Colors.black38, offset: Offset(0, 3))]),
        child: Container(
          decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: Colors.white, width: 2.5)),
          child: ClipOval(child: NetImage(m.thumbnailUrl, width: 44, height: 44)),
        ),
      ),
    ]);
  }
}
