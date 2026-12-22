import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/providers.dart';
import '../../../core/utils/json.dart';
import 'tip.dart';

final tipsProvider = FutureProvider.family<List<Tip>, String>((ref, category) async {
  final res = await ref.watch(apiClientProvider).get('tips', query: {
    'per_page': 50,
    if (category != 'Semua') 'category': category,
  });
  return asList(res['data']).map(Tip.fromJson).toList();
});

final tipDetailProvider = FutureProvider.family<TipDetail, String>((ref, slug) async {
  final res = await ref.watch(apiClientProvider).get('tips/$slug');
  return TipDetail(Tip.fromJson(asMap(res['tip'])), asList(res['related']).map(Tip.fromJson).toList());
});
