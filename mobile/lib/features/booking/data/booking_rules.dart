import 'package:flutter/widgets.dart';

/// Aturan form booking yang mencerminkan validasi backend (StoreBookingRequest).
/// Hanya pemeriksaan tampilan; keputusan akhir tetap di server.
final _nikRe = RegExp(r'^\d{16}$');

bool isValidNik(String v) => _nikRe.hasMatch(v);

/// Tanggal "hari ini" menurut WIB (UTC+7), sama dengan aturan backend (Asia/Jakarta).
String todayWib([DateTime? now]) {
  final d = (now ?? DateTime.now()).toUtc().add(const Duration(hours: 7));
  return '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
}

String maskNik(String n) => n.length == 16 ? '${n.substring(0, 4)}********${n.substring(12)}' : n;

/// Data satu peserta (ketua = peserta 1, anggota = peserta 2 dst.): sama lengkapnya.
class PersonDraft {
  PersonDraft({String name = '', String phone = '', String email = ''})
      : fullName = TextEditingController(text: name),
        nik = TextEditingController(),
        phone = TextEditingController(text: phone),
        email = TextEditingController(text: email),
        age = TextEditingController(),
        address = TextEditingController(),
        emergencyName = TextEditingController(),
        emergencyPhone = TextEditingController(),
        emergencyRelation = TextEditingController(),
        medicalNotes = TextEditingController();

  final TextEditingController fullName, nik, phone, email, age, address, emergencyName, emergencyPhone, emergencyRelation, medicalNotes;
  String? gender, bloodType, experience;

  /// Syarat minimal sama dengan web (memberOk) dan backend.
  bool get isComplete =>
      fullName.text.trim().isNotEmpty && isValidNik(nik.text) && phone.text.trim().isNotEmpty &&
      emergencyName.text.trim().isNotEmpty && emergencyPhone.text.trim().isNotEmpty;

  void copyEmergencyFrom(PersonDraft o) {
    emergencyName.text = o.emergencyName.text;
    emergencyPhone.text = o.emergencyPhone.text;
    emergencyRelation.text = o.emergencyRelation.text;
  }

  /// Kolom kosong tidak dikirim, seperti web.
  Map<String, dynamic> toJson() {
    final m = <String, dynamic>{
      'full_name': fullName.text.trim(),
      'nik': nik.text,
      'phone': phone.text.trim(),
      'email': email.text.trim(),
      'age': int.tryParse(age.text.trim()),
      'gender': gender,
      'blood_type': bloodType,
      'address': address.text.trim(),
      'emergency_name': emergencyName.text.trim(),
      'emergency_phone': emergencyPhone.text.trim(),
      'emergency_relation': emergencyRelation.text.trim(),
      'experience': experience,
      'medical_notes': medicalNotes.text.trim(),
    };
    m.removeWhere((_, v) => v == null || v == '');
    return m;
  }

  void dispose() {
    for (final c in [fullName, nik, phone, email, age, address, emergencyName, emergencyPhone, emergencyRelation, medicalNotes]) {
      c.dispose();
    }
  }
}

/// NIK yang dipakai lebih dari satu peserta (ketua termasuk).
Set<String> duplicateNiks(Iterable<PersonDraft> people) {
  final all = people.map((p) => p.nik.text).where(isValidNik).toList();
  return {for (final n in all) if (all.where((x) => x == n).length > 1) n};
}

Map<String, dynamic> buildBookingPayload({
  required int mountainId,
  required String type,
  required List<int> checklist,
  required String payment,
  required String hikeDate,
  String? hikeEndDate,
  String? trail,
  required int participants,
  required PersonDraft leader,
  required List<PersonDraft> members,
  String? notes,
}) {
  final body = <String, dynamic>{
    'mountain_id': mountainId,
    'hiking_type': type,
    'checklist': checklist,
    'payment_method': payment,
    'hike_date': hikeDate,
    'participants': participants,
    if (type == 'camp' && hikeEndDate != null && hikeEndDate.isNotEmpty) 'hike_end_date': hikeEndDate,
    if (trail != null && trail.isNotEmpty) 'trail': trail,
    if (notes != null && notes.isNotEmpty) 'notes': notes,
    ...leader.toJson(),
  };
  if (members.isNotEmpty) body['members'] = members.map((m) => m.toJson()).toList();
  return body;
}
