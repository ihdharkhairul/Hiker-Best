import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/providers.dart';
import '../../../core/utils/json.dart';

class ChecklistItemModel {
  const ChecklistItemModel({required this.id, required this.item, required this.required, required this.group});
  final int id;
  final String item, group;
  final bool required;

  factory ChecklistItemModel.fromJson(Map<String, dynamic> j) => ChecklistItemModel(
        id: toInt(j['id']),
        item: (j['item'] ?? '').toString(),
        required: j['is_required'] == true || j['is_required'] == 1,
        group: (j['checklist_title'] ?? j['category'] ?? '').toString(),
      );
}

class MyChecklist {
  const MyChecklist(this.byCategory, this.checked);
  final Map<String, List<ChecklistItemModel>> byCategory;
  final Set<int> checked;

  MyChecklist toggled(int id, bool v) =>
      MyChecklist(byCategory, v ? {...checked, id} : ({...checked}..remove(id)));
}

class ChecklistController extends AsyncNotifier<MyChecklist> {
  @override
  Future<MyChecklist> build() async {
    final res = await ref.watch(apiClientProvider).get('my-checklist');
    final grouped = asMap(res['grouped']);
    final cats = {for (final e in grouped.entries) e.key: asList(e.value).map(ChecklistItemModel.fromJson).toList()};
    final progress = res['progress'];
    final checked = <int>{};
    if (progress is Map) {
      progress.forEach((k, v) {
        if (v == true) checked.add(int.parse(k.toString()));
      });
    }
    return MyChecklist(cats, checked);
  }

  /// Optimistis: UI langsung berubah, dibatalkan bila server menolak.
  Future<void> toggle(int id, bool value) async {
    final before = state.value;
    if (before == null) return;
    state = AsyncData(before.toggled(id, value));
    try {
      await ref.read(apiClientProvider).post('my-checklist/toggle', data: {'item_id': id, 'checked': value});
    } catch (_) {
      state = AsyncData(before);
      rethrow;
    }
  }
}

final myChecklistProvider = AsyncNotifierProvider<ChecklistController, MyChecklist>(ChecklistController.new);

/// Item checklist aktif per jenis pendakian (tektok/camp), dipakai juga sebagai persyaratan di detail gunung dan booking.
final checklistForTypeProvider = FutureProvider.family<List<ChecklistItemModel>, String>((ref, type) async {
  final res = await ref.watch(apiClientProvider).get('checklists', query: {'type': type});
  return asList(res).expand((c) => asList(c['items'])).map(ChecklistItemModel.fromJson).toList();
});
