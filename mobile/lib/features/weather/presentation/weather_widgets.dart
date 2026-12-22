import 'package:flutter/material.dart';
import '../../../shared/widgets/status_chip.dart';
import '../data/weather.dart';

StatusChip safetyChip(String level) => switch (level) {
      'bahaya' => const StatusChip('Bahaya', tone: StatusTone.danger, icon: Icons.warning_amber_rounded),
      'waspada' => const StatusChip('Waspada', tone: StatusTone.warn, icon: Icons.error_outline),
      _ => const StatusChip('Aman', tone: StatusTone.ok, icon: Icons.check_circle_outline),
    };

IconData weatherIcon(String condition) {
  final c = condition.toLowerCase();
  if (c.contains('petir')) return Icons.thunderstorm_outlined;
  if (c.contains('hujan')) return Icons.grain;
  if (c.contains('kabut') || c.contains('asap')) return Icons.foggy;
  if (c.contains('berawan')) return Icons.cloud_outlined;
  return Icons.wb_sunny_outlined;
}

class WeatherMetrics extends StatelessWidget {
  const WeatherMetrics(this.s, {super.key});
  final WeatherSlot s;

  @override
  Widget build(BuildContext context) => Wrap(spacing: 16, runSpacing: 8, children: [
        _m(Icons.thermostat, s.temperature == null ? '-' : '${s.temperature!.toStringAsFixed(0)}°C'),
        _m(Icons.water_drop_outlined, '${s.humidity}%'),
        _m(Icons.air, '${s.windSpeed.toStringAsFixed(0)} km/j'),
        _m(Icons.umbrella_outlined, '${s.rainMm.toStringAsFixed(1)} mm'),
      ]);

  Widget _m(IconData i, String t) => Row(mainAxisSize: MainAxisSize.min, children: [
        Icon(i, size: 16),
        const SizedBox(width: 4),
        Text(t, style: const TextStyle(fontWeight: FontWeight.w600)),
      ]);
}
