/// Pembantu parsing JSON dari Laravel (daftar kosong kadang dikirim sebagai [] bukan {}).
List<Map<String, dynamic>> asList(dynamic v) =>
    v is List ? v.map((e) => Map<String, dynamic>.from(e as Map)).toList() : <Map<String, dynamic>>[];

Map<String, dynamic> asMap(dynamic v) => v is Map ? Map<String, dynamic>.from(v) : <String, dynamic>{};

double? toDouble(dynamic v) => v == null ? null : (v is num ? v.toDouble() : double.tryParse(v.toString()));

int toInt(dynamic v, [int d = 0]) => v == null ? d : (v is num ? v.toInt() : int.tryParse(v.toString()) ?? d);
