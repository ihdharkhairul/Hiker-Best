import 'package:flutter_test/flutter_test.dart';
import 'package:hikerbest_mobile/features/booking/data/booking_rules.dart';

PersonDraft _p(String nik, {bool full = true}) {
  final p = PersonDraft(name: 'A', phone: '081');
  p.nik.text = nik;
  if (full) {
    p.emergencyName.text = 'Ibu';
    p.emergencyPhone.text = '082';
  }
  return p;
}

void main() {
  test('NIK harus tepat 16 digit angka', () {
    expect(isValidNik('1234567890123456'), isTrue);
    expect(isValidNik('123456789012345'), isFalse);
    expect(isValidNik('12345678901234567'), isFalse);
    expect(isValidNik('12345678901234ab'), isFalse);
  });

  test('tanggal hari ini memakai WIB, bukan UTC', () {
    // 22 Des 2026 18:30 UTC = 23 Des 2026 01:30 WIB
    expect(todayWib(DateTime.utc(2026, 12, 22, 18, 30)), '2026-12-23');
    expect(todayWib(DateTime.utc(2026, 12, 22, 16, 59)), '2026-12-22');
  });

  test('kelengkapan peserta dan NIK ganda', () {
    expect(_p('1111111111111111').isComplete, isTrue);
    expect(_p('1111111111111111', full: false).isComplete, isFalse);
    expect(_p('123').isComplete, isFalse);
    final dup = duplicateNiks([_p('1111111111111111'), _p('2222222222222222'), _p('1111111111111111')]);
    expect(dup, {'1111111111111111'});
    expect(duplicateNiks([_p('1111111111111111'), _p('2222222222222222')]), isEmpty);
  });

  test('payload: anggota = peserta-1, kolom kosong tidak dikirim, tektok tanpa tanggal turun', () {
    final leader = _p('1111111111111111')..gender = 'Laki-laki';
    final m = _p('2222222222222222');
    final body = buildBookingPayload(
      mountainId: 3, type: 'tektok', checklist: [1, 2], payment: 'qris', hikeDate: '2026-12-25',
      hikeEndDate: '2026-12-26', participants: 2, leader: leader, members: [m],
    );
    expect(body['mountain_id'], 3);
    expect(body.containsKey('hike_end_date'), isFalse);
    expect(body.containsKey('email'), isFalse);
    expect(body['gender'], 'Laki-laki');
    expect((body['members'] as List), hasLength(1));
    expect(((body['members'] as List).first as Map)['nik'], '2222222222222222');
    final solo = buildBookingPayload(
      mountainId: 3, type: 'camp', checklist: [], payment: 'tunai', hikeDate: '2026-12-25',
      hikeEndDate: '2026-12-27', participants: 1, leader: leader, members: [],
    );
    expect(solo['hike_end_date'], '2026-12-27');
    expect(solo.containsKey('members'), isFalse);
  });

  test('maskNik menyamarkan 8 digit tengah', () {
    expect(maskNik('3201234567890123'), '3201********0123');
  });
}
