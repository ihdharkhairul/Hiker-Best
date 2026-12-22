import '../../../core/utils/json.dart';
import '../../destinations/data/mountain.dart';

class BookingMember {
  const BookingMember({required this.position, required this.fullName, required this.nik, required this.phone, this.email, this.age, this.gender, this.bloodType, this.experience, this.emergencyName, this.emergencyPhone, this.emergencyRelation, this.medicalNotes});
  final int position;
  final String fullName, nik, phone;
  final String? email, gender, bloodType, experience, emergencyName, emergencyPhone, emergencyRelation, medicalNotes;
  final int? age;

  factory BookingMember.fromJson(Map<String, dynamic> j) => BookingMember(
        position: toInt(j['position']),
        fullName: (j['full_name'] ?? '').toString(),
        nik: (j['nik'] ?? '').toString(),
        phone: (j['phone'] ?? '').toString(),
        email: j['email'] as String?,
        age: j['age'] == null ? null : toInt(j['age']),
        gender: j['gender'] as String?,
        bloodType: j['blood_type'] as String?,
        experience: j['experience'] as String?,
        emergencyName: j['emergency_name'] as String?,
        emergencyPhone: j['emergency_phone'] as String?,
        emergencyRelation: j['emergency_relation'] as String?,
        medicalNotes: j['medical_notes'] as String?,
      );
}

class ProofInfo {
  const ProofInfo({required this.id, required this.status, this.photoPeakUrl, this.photoActUrl, this.description, this.rejectNote});
  final int id;
  final String status;
  final String? photoPeakUrl, photoActUrl, description, rejectNote;

  factory ProofInfo.fromJson(Map<String, dynamic> j) => ProofInfo(
        id: toInt(j['id']),
        status: (j['status'] ?? 'pending').toString(),
        photoPeakUrl: j['photo_peak_url'] as String?,
        photoActUrl: j['photo_act_url'] as String?,
        description: j['description'] as String?,
        rejectNote: j['reject_note'] as String?,
      );
}

class Booking {
  const Booking({
    required this.id, required this.code, required this.hikeDate, required this.participants, required this.hikingType,
    required this.totalPrice, required this.status, required this.paymentMethod, required this.fullName, required this.phone,
    this.hikeEndDate, this.trail, this.nik, this.emergencyName, this.emergencyPhone, this.adminNotes, this.createdAt,
    this.mountain, this.proof, this.certificateId, this.certificateNumber, this.members = const [],
  });

  final int id, participants;
  final String code, hikeDate, hikingType, status, paymentMethod, fullName, phone;
  final String? hikeEndDate, trail, nik, emergencyName, emergencyPhone, adminNotes, createdAt, certificateNumber;
  final double totalPrice;
  final Mountain? mountain;
  final ProofInfo? proof;
  final int? certificateId;
  final List<BookingMember> members;

  bool get isCamp => hikingType == 'camp';
  bool get canCancel => status == 'pending';
  bool get hasOfflineMapAccess => const ['approved', 'ongoing', 'completed'].contains(status);
  bool get canUploadProof => (status == 'approved' || status == 'ongoing') && (proof == null || proof!.status == 'rejected');

  factory Booking.fromJson(Map<String, dynamic> j) {
    final cert = j['certificate'] is Map ? asMap(j['certificate']) : null;
    return Booking(
      id: toInt(j['id']),
      code: (j['booking_code'] ?? '').toString(),
      hikeDate: (j['hike_date'] ?? '').toString(),
      hikeEndDate: j['hike_end_date'] as String?,
      participants: toInt(j['participants'], 1),
      trail: j['trail'] as String?,
      hikingType: (j['hiking_type'] ?? 'tektok').toString(),
      totalPrice: toDouble(j['total_price']) ?? 0,
      status: (j['status'] ?? 'pending').toString(),
      paymentMethod: (j['payment_method'] ?? '').toString(),
      fullName: (j['full_name'] ?? '').toString(),
      phone: (j['phone'] ?? '').toString(),
      nik: j['nik'] as String?,
      emergencyName: j['emergency_name'] as String?,
      emergencyPhone: j['emergency_phone'] as String?,
      adminNotes: j['admin_notes'] as String?,
      createdAt: j['created_at'] as String?,
      mountain: j['mountain'] is Map ? Mountain.fromJson({'location': '', 'city': '', 'quota': 0, ...asMap(j['mountain'])}) : null,
      proof: j['proof'] is Map ? ProofInfo.fromJson(asMap(j['proof'])) : null,
      certificateId: cert == null ? null : toInt(cert['id']),
      certificateNumber: cert?['cert_number'] as String?,
      members: asList(j['members']).map(BookingMember.fromJson).toList(),
    );
  }
}

const paymentLabels = {'qris': 'QRIS', 'transfer_bank': 'Transfer bank', 'ewallet': 'E-wallet', 'tunai': 'Tunai di pos'};
String paymentLabel(String v) => paymentLabels[v] ?? v;
