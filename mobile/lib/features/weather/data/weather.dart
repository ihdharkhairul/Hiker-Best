import '../../../core/utils/json.dart';

class WeatherSlot {
  const WeatherSlot({this.time, this.temperature, this.humidity = 0, this.windSpeed = 0, this.rainMm = 0, this.condition = '-', this.visibility, this.level = 'aman', this.reasons = const []});
  final String? time, visibility;
  final double? temperature;
  final int humidity;
  final double windSpeed, rainMm;
  final String condition, level;
  final List<String> reasons;

  factory WeatherSlot.fromJson(Map<String, dynamic> j) {
    final s = asMap(j['safety']);
    return WeatherSlot(
      time: j['time']?.toString(),
      temperature: toDouble(j['temperature']),
      humidity: toInt(j['humidity']),
      windSpeed: toDouble(j['wind_speed']) ?? 0,
      rainMm: toDouble(j['rain_mm']) ?? 0,
      condition: (j['condition'] ?? '-').toString(),
      visibility: j['visibility']?.toString(),
      level: (s['level'] ?? 'aman').toString(),
      reasons: (s['reasons'] is List) ? (s['reasons'] as List).map((e) => e.toString()).toList() : const [],
    );
  }
}

class WeatherDay {
  const WeatherDay({required this.date, this.min, this.max, this.rainMm = 0, this.condition = '-', this.slots = const []});
  final String date, condition;
  final double? min, max;
  final double rainMm;
  final List<WeatherSlot> slots;

  factory WeatherDay.fromJson(Map<String, dynamic> j) => WeatherDay(
        date: (j['date'] ?? '').toString(),
        min: toDouble(j['min']),
        max: toDouble(j['max']),
        rainMm: toDouble(j['rain_mm']) ?? 0,
        condition: (j['condition'] ?? '-').toString(),
        slots: asList(j['slots']).map(WeatherSlot.fromJson).toList(),
      );
}

class MountainWeather {
  const MountainWeather({required this.mountainId, required this.name, required this.slug, this.altitude, required this.source, this.note, this.current, this.forecast = const [], this.updatedAt, required this.attribution});
  final int mountainId;
  final String name, slug, source, attribution;
  final int? altitude;
  final String? note, updatedAt;
  final WeatherSlot? current;
  final List<WeatherDay> forecast;

  bool get hasData => current != null;

  factory MountainWeather.fromJson(Map<String, dynamic> j) {
    final m = asMap(j['mountain']);
    return MountainWeather(
      mountainId: toInt(m['id']),
      name: (m['name'] ?? '').toString(),
      slug: (m['slug'] ?? '').toString(),
      altitude: m['altitude'] == null ? null : toInt(m['altitude']),
      source: (j['source'] ?? 'none').toString(),
      note: j['note']?.toString(),
      current: j['current'] == null ? null : WeatherSlot.fromJson(asMap(j['current'])),
      forecast: asList(j['forecast']).map(WeatherDay.fromJson).toList(),
      updatedAt: j['updated_at']?.toString(),
      attribution: (j['attribution'] ?? 'Sumber data: BMKG').toString(),
    );
  }
}
