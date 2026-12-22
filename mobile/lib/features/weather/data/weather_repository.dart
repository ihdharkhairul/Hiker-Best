import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/providers.dart';
import '../../../core/utils/json.dart';
import 'weather.dart';

final weatherAllProvider = FutureProvider<List<MountainWeather>>((ref) async {
  final res = await ref.watch(apiClientProvider).get('weather/live');
  return asList(res['data']).map(MountainWeather.fromJson).toList();
});

final weatherDetailProvider = FutureProvider.family<MountainWeather, String>((ref, slug) async {
  final res = await ref.watch(apiClientProvider).get('mountains/$slug/weather');
  return MountainWeather.fromJson(asMap(res['data']));
});
