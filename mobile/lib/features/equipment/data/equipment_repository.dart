import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/providers.dart';
import '../../../core/utils/json.dart';

class EquipmentItem {
  const EquipmentItem(this.name, this.category, this.description, this.essential);
  final String name, category;
  final String? description;
  final bool essential;
}

/// Peralatan dikelompokkan per kategori oleh backend.
final equipmentProvider = FutureProvider<Map<String, List<EquipmentItem>>>((ref) async {
  final res = await ref.watch(apiClientProvider).get('equipment');
  final out = <String, List<EquipmentItem>>{};
  asMap(res).forEach((cat, v) {
    out[cat] = asList(v)
        .map((e) => EquipmentItem((e['name'] ?? '').toString(), cat, e['description'] as String?, e['is_essential'] == true || e['is_essential'] == 1))
        .toList();
  });
  return out;
});
