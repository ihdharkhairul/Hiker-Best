import 'package:flutter/material.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../shared/widgets/status_chip.dart';
import '../data/booking.dart';

StatusChip bookingStatusChip(String s) => switch (s) {
      'approved' => const StatusChip('Disetujui', tone: StatusTone.ok),
      'ongoing' => const StatusChip('Berjalan', tone: StatusTone.info),
      'completed' => const StatusChip('Selesai', tone: StatusTone.ok, icon: Icons.verified_outlined),
      'rejected' => const StatusChip('Ditolak', tone: StatusTone.danger),
      'cancelled' => const StatusChip('Dibatalkan', tone: StatusTone.danger),
      _ => const StatusChip('Menunggu', tone: StatusTone.warn),
    };

/// Alur status: diajukan, disetujui, bukti diunggah, selesai (sama dengan StatusFlow web).
class StatusFlow extends StatelessWidget {
  const StatusFlow(this.status, {super.key});
  final String status;

  static const _labels = ['Diajukan', 'Disetujui', 'Bukti diunggah', 'Selesai'];
  static const _at = {'pending': 1, 'approved': 2, 'ongoing': 3, 'completed': 4};

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    if (status == 'rejected' || status == 'cancelled') {
      return Row(children: [
        Icon(Icons.cancel_outlined, color: p.danger),
        const SizedBox(width: 8),
        Text(status == 'rejected' ? 'Booking ditolak admin' : 'Booking dibatalkan', style: TextStyle(color: p.danger, fontWeight: FontWeight.w700)),
      ]);
    }
    final at = _at[status] ?? 1;
    return Row(children: [
      for (var i = 0; i < 4; i++)
        Expanded(
          child: Column(children: [
            CircleAvatar(
              radius: 14,
              backgroundColor: i + 1 <= at ? p.forest : p.surface2,
              child: i + 1 < at || status == 'completed'
                  ? Icon(Icons.check, size: 16, color: p.paper)
                  : Text('${i + 1}', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: i + 1 <= at ? p.paper : p.mute)),
            ),
            const SizedBox(height: 4),
            Text(_labels[i], textAlign: TextAlign.center, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: i + 1 <= at ? p.ink : p.mute)),
          ]),
        ),
    ]);
  }
}

class MemberTile extends StatelessWidget {
  const MemberTile(this.m, {super.key});
  final BookingMember m;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    final info = [m.gender, m.age == null ? null : '${m.age} th', m.bloodType == null ? null : 'Gol. ${m.bloodType}', m.experience]
        .whereType<String>().join(' · ');
    return ListTile(
      contentPadding: EdgeInsets.zero,
      leading: CircleAvatar(backgroundColor: p.forest, child: Text('${m.position}', style: TextStyle(color: p.paper, fontWeight: FontWeight.w800))),
      title: Text(m.fullName, style: const TextStyle(fontWeight: FontWeight.w800)),
      subtitle: Text([
        'NIK ${m.nik.length == 16 ? '${m.nik.substring(0, 4)}********${m.nik.substring(12)}' : m.nik}',
        if (info.isNotEmpty) info,
        'HP ${m.phone}',
        if (m.emergencyName != null) 'Darurat: ${m.emergencyName} (${m.emergencyPhone ?? '-'})',
      ].join('\n')),
      isThreeLine: true,
    );
  }
}

StatusChip proofStatusChip(String s) => switch (s) {
      'approved' => const StatusChip('Terverifikasi', tone: StatusTone.ok, icon: Icons.verified_outlined),
      'rejected' => const StatusChip('Ditolak', tone: StatusTone.danger),
      _ => const StatusChip('Menunggu verifikasi', tone: StatusTone.warn),
    };
