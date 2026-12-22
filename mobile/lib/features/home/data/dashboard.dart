import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/providers.dart';
import '../../../core/utils/json.dart';
import '../../booking/data/booking.dart';
import '../../certificates/data/certificate.dart';
import '../../rewards/data/reward_repository.dart';

class WeatherNote {
  const WeatherNote({required this.mountain, this.temperature, this.condition, this.isSafe = true, this.date});
  final String mountain;
  final double? temperature;
  final String? condition, date;
  final bool isSafe;
}

class Dashboard {
  const Dashboard({required this.totalHikes, required this.totalCerts, required this.totalPending, required this.totalApproved, this.reward, this.active, this.weather = const [], this.recent = const [], this.certs = const []});
  final int totalHikes, totalCerts, totalPending, totalApproved;
  final Reward? reward;
  final Booking? active;
  final List<WeatherNote> weather;
  final List<Booking> recent;
  final List<Certificate> certs;

  factory Dashboard.fromJson(Map<String, dynamic> j) => Dashboard(
        totalHikes: toInt(j['total_hikes']),
        totalCerts: toInt(j['total_certs']),
        totalPending: toInt(j['total_pending']),
        totalApproved: toInt(j['total_approved']),
        reward: j['reward'] is Map ? Reward.fromJson(asMap(j['reward'])) : null,
        active: j['active_booking'] is Map ? Booking.fromJson(asMap(j['active_booking'])) : null,
        weather: asList(j['latest_weather'])
            .map((w) => WeatherNote(
                  mountain: (asMap(w['mountain'])['name'] ?? '').toString(),
                  temperature: toDouble(w['temperature']),
                  condition: w['weather_condition'] as String?,
                  isSafe: w['is_safe'] != false && w['is_safe'] != 0,
                  date: w['record_date']?.toString(),
                ))
            .toList(),
        recent: asList(j['recent_bookings']).map(Booking.fromJson).toList(),
        certs: asList(j['latest_certs']).map(Certificate.fromJson).toList(),
      );
}

final dashboardProvider = FutureProvider<Dashboard>((ref) async =>
    Dashboard.fromJson(asMap(await ref.watch(apiClientProvider).get('dashboard'))));
