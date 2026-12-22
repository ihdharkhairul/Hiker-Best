import 'package:intl/intl.dart';

String formatDate(String? iso) {
  if (iso == null || iso.isEmpty) return '-';
  final d = DateTime.tryParse(iso);
  return d == null ? iso : DateFormat('d MMM yyyy', 'id_ID').format(d.toLocal());
}

String formatRupiah(num v) => NumberFormat.currency(locale: 'id_ID', symbol: 'Rp', decimalDigits: 0).format(v);

String toApiDate(DateTime d) => DateFormat('yyyy-MM-dd').format(d);

String initials(String name) {
  final parts = name.trim().split(RegExp(r'\s+')).where((e) => e.isNotEmpty).toList();
  if (parts.isEmpty) return '?';
  return (parts.first[0] + (parts.length > 1 ? parts.last[0] : '')).toUpperCase();
}
