import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/providers.dart';
import '../../../core/utils/json.dart';

class Reward {
  const Reward({required this.id, required this.label, required this.minCert, this.maxCert, this.description});
  final int id, minCert;
  final int? maxCert;
  final String label;
  final String? description;

  factory Reward.fromJson(Map<String, dynamic> j) => Reward(
        id: toInt(j['id']), label: (j['label'] ?? '').toString(), minCert: toInt(j['min_cert']),
        maxCert: j['max_cert'] == null ? null : toInt(j['max_cert']), description: j['description'] as String?,
      );
}

class RewardData {
  const RewardData(this.current, this.certCount, this.all);
  final Reward? current;
  final int certCount;
  final List<Reward> all;

  /// Level berikutnya yang belum tercapai, atau null bila sudah tertinggi.
  Reward? get next => all.where((r) => certCount < r.minCert).firstOrNull;
}

final rewardProvider = FutureProvider<RewardData>((ref) async {
  final res = await ref.watch(apiClientProvider).get('rewards');
  return RewardData(
    res['reward'] is Map ? Reward.fromJson(asMap(res['reward'])) : null,
    toInt(res['cert_count']),
    asList(res['all_rewards']).map(Reward.fromJson).toList(),
  );
});
