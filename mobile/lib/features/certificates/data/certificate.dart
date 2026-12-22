import '../../../core/utils/json.dart';

class Certificate {
  const Certificate({required this.id, required this.number, this.hikeDate, this.issuedAt, required this.isValid, this.bookingId, this.mountainName, this.mountainAltitude, this.mountainLocation, this.holderName});
  final int id;
  final String number;
  final String? hikeDate, issuedAt, mountainName, mountainLocation, holderName;
  final bool isValid;
  final int? bookingId, mountainAltitude;

  factory Certificate.fromJson(Map<String, dynamic> j) {
    final m = asMap(j['mountain']);
    final u = asMap(j['user']);
    return Certificate(
      id: toInt(j['id']),
      number: (j['cert_number'] ?? '').toString(),
      hikeDate: j['hike_date'] as String?,
      issuedAt: j['issued_at'] as String?,
      isValid: j['is_valid'] != false,
      bookingId: j['booking_id'] == null ? null : toInt(j['booking_id']),
      mountainName: m['name'] as String?,
      mountainAltitude: m['altitude'] == null ? null : toInt(m['altitude']),
      mountainLocation: m['location'] as String?,
      holderName: u['name'] as String?,
    );
  }
}

class CertificateCheck {
  const CertificateCheck(this.valid, this.certificate);
  final bool valid;
  final Certificate? certificate;
}
