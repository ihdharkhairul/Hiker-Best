import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/network/api_exception.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/async_body.dart';
import '../../../shared/widgets/hb_button.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/net_image.dart';
import '../../../shared/widgets/skeleton.dart';
import '../data/booking.dart';
import '../data/booking_repository.dart';
import 'booking_widgets.dart';

class BookingDetailScreen extends ConsumerStatefulWidget {
  const BookingDetailScreen({super.key, required this.id});
  final int id;
  @override
  ConsumerState<BookingDetailScreen> createState() => _State();
}

class _State extends ConsumerState<BookingDetailScreen> {
  bool _busy = false;

  Future<void> _cancel() async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Batalkan booking?'),
        content: const Text('Booking ini akan dibatalkan dan tidak dapat dikembalikan.'),
        actions: [
          TextButton(onPressed: () => c.pop(false), child: const Text('Kembali')),
          TextButton(onPressed: () => c.pop(true), child: const Text('Ya, batalkan')),
        ],
      ),
    );
    if (ok != true) return;
    setState(() => _busy = true);
    try {
      await ref.read(bookingRepositoryProvider).cancel(widget.id);
      ref.invalidate(bookingDetailProvider(widget.id));
      ref.invalidate(bookingListProvider);
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Booking dibatalkan.')));
    } on ApiException catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final prov = bookingDetailProvider(widget.id);
    return Scaffold(
      appBar: AppBar(title: const Text('Detail Booking')),
      body: AsyncBody(
        value: ref.watch(prov),
        onRefresh: () async => ref.refresh(prov.future),
        loading: ListView(padding: const EdgeInsets.all(16), children: [Skeleton(height: 120, radius: 14), const SizedBox(height: 12), Skeleton(height: 260, radius: 14)]),
        builder: _content,
      ),
    );
  }

  Widget _content(Booking b) {
    final p = context.hb;
    final rows = <(String, String)>[
      ('Kode booking', b.code),
      ('Gunung', b.mountain?.name ?? '-'),
      ('Jenis', b.isCamp ? 'Camp' : 'Tektok'),
      ('Jalur', b.trail ?? '-'),
      ('Tanggal', b.hikeEndDate != null ? '${formatDate(b.hikeDate)} s/d ${formatDate(b.hikeEndDate)}' : formatDate(b.hikeDate)),
      ('Peserta', '${b.participants} orang'),
      ('Pendaki utama', '${b.fullName} (${b.phone})'),
      ('Kontak darurat', '${b.emergencyName ?? '-'} (${b.emergencyPhone ?? '-'})'),
      ('Pembayaran', paymentLabel(b.paymentMethod)),
      ('Total', formatRupiah(b.totalPrice)),
    ];
    Widget note(String t, Color c) => Container(
          margin: const EdgeInsets.only(top: 12), padding: const EdgeInsets.all(12), width: double.infinity,
          decoration: BoxDecoration(color: c.withValues(alpha: .12), borderRadius: BorderRadius.circular(10)),
          child: Text(t, style: TextStyle(color: c, fontWeight: FontWeight.w600, height: 1.4)),
        );
    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.all(16),
      children: [
        HbCard(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              Expanded(child: Text(b.mountain?.name ?? '-', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800))),
              bookingStatusChip(b.status),
            ]),
            Text('Dibuat ${formatDate(b.createdAt)}', style: TextStyle(color: p.mute)),
            const SizedBox(height: 16),
            StatusFlow(b.status),
            if (b.adminNotes != null && b.adminNotes!.isNotEmpty) note('Catatan admin: ${b.adminNotes}', p.warn),
            if (b.proof?.status == 'rejected') note('Bukti ditolak: ${b.proof!.rejectNote ?? '-'}. Silakan unggah ulang.', p.danger),
            if (b.proof?.status == 'pending') note('Bukti sudah diunggah dan menunggu verifikasi admin.', p.info),
          ]),
        ),
        const SizedBox(height: 12),
        HbCard(
          child: Column(children: [
            for (final (k, v) in rows)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 6),
                child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Expanded(flex: 4, child: Text(k, style: TextStyle(color: p.mute))),
                  Expanded(flex: 6, child: Text(v, textAlign: TextAlign.right, style: const TextStyle(fontWeight: FontWeight.w700))),
                ]),
              ),
          ]),
        ),
        if (b.members.isNotEmpty) ...[
          const SizedBox(height: 12),
          HbCard(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Anggota rombongan', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
              Text('Peserta 1 adalah ${b.fullName} (ketua).', style: TextStyle(color: p.mute)),
              const SizedBox(height: 4),
              for (final m in b.members) MemberTile(m),
            ]),
          ),
        ],
        if (b.proof != null) ...[
          const SizedBox(height: 12),
          HbCard(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                Expanded(child: Text('Bukti pendakian', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800))),
                proofStatusChip(b.proof!.status),
              ]),
              const SizedBox(height: 10),
              Row(children: [
                Expanded(child: NetImage(b.proof!.photoPeakUrl, height: 110, radius: 10)),
                const SizedBox(width: 8),
                Expanded(child: NetImage(b.proof!.photoActUrl, height: 110, radius: 10)),
              ]),
              if (b.proof!.description != null && b.proof!.description!.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 8), child: Text(b.proof!.description!)),
            ]),
          ),
        ],
        const SizedBox(height: 16),
        if (b.canUploadProof) ...[
          HbButton(label: b.proof?.status == 'rejected' ? 'Unggah ulang bukti' : 'Unggah bukti pendakian', icon: Icons.photo_camera_outlined, onPressed: () => context.push('/booking/${b.id}/bukti')),
          const SizedBox(height: 8),
        ],
        if (b.certificateId != null) ...[
          HbButton(label: 'Lihat sertifikat ${b.certificateNumber ?? ''}', icon: Icons.workspace_premium_outlined, outlined: true, onPressed: () => context.push('/akun/sertifikat/${b.certificateId}')),
          const SizedBox(height: 8),
        ],
        if (b.canCancel) HbButton(label: 'Batalkan booking', outlined: true, loading: _busy, onPressed: _cancel),
      ],
    );
  }
}
