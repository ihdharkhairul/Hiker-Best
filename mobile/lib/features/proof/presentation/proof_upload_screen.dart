import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../shared/widgets/form_helpers.dart';
import '../../../shared/widgets/hb_button.dart';
import '../../../shared/widgets/hb_text_field.dart';
import '../../booking/data/booking_repository.dart';
import '../data/proof_repository.dart';

class ProofUploadScreen extends ConsumerStatefulWidget {
  const ProofUploadScreen({super.key, required this.bookingId});
  final int bookingId;
  @override
  ConsumerState<ProofUploadScreen> createState() => _State();
}

class _State extends ConsumerState<ProofUploadScreen> with FormSubmitState {
  String? _peak, _act;
  final _desc = TextEditingController();

  @override
  void dispose() {
    _desc.dispose();
    super.dispose();
  }

  Future<void> _pick(bool peak) async {
    final src = await showModalBottomSheet<ImageSource>(
      context: context,
      builder: (c) => SafeArea(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          ListTile(leading: const Icon(Icons.photo_camera_outlined), title: const Text('Ambil foto'), onTap: () => c.pop(ImageSource.camera)),
          ListTile(leading: const Icon(Icons.photo_library_outlined), title: const Text('Pilih dari galeri'), onTap: () => c.pop(ImageSource.gallery)),
        ]),
      ),
    );
    if (src == null) return;
    final f = await ImagePicker().pickImage(source: src, imageQuality: 85, maxWidth: 2048);
    if (f == null) return;
    if (await File(f.path).length() > maxProofBytes) {
      setState(() => formError = 'Ukuran foto maksimal 5 MB.');
      return;
    }
    setState(() {
      formError = null;
      if (peak) {
        _peak = f.path;
      } else {
        _act = f.path;
      }
    });
  }

  Future<void> _send() async {
    if (_peak == null || _act == null) {
      setState(() => formError = 'Kedua foto wajib diunggah.');
      return;
    }
    final ok = await submit(() => ref.read(proofRepositoryProvider).upload(widget.bookingId, peakPath: _peak!, actPath: _act!, description: _desc.text));
    if (ok && mounted) {
      ref.invalidate(bookingDetailProvider(widget.bookingId));
      ref.invalidate(bookingListProvider);
      toast('Bukti terkirim. Menunggu verifikasi admin.');
      context.pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    Widget slot(String title, String? path, bool peak) => Semantics(
          button: true, label: title,
          child: InkWell(
            onTap: busy ? null : () => _pick(peak),
            borderRadius: BorderRadius.circular(14),
            child: Container(
              height: 170, width: double.infinity,
              decoration: BoxDecoration(color: p.surface, borderRadius: BorderRadius.circular(14), border: Border.all(color: p.line)),
              clipBehavior: Clip.antiAlias,
              child: path == null
                  ? Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                      Icon(Icons.add_a_photo_outlined, size: 34, color: p.forest),
                      const SizedBox(height: 8),
                      Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
                      Text('Ketuk untuk memilih foto', style: TextStyle(color: p.mute, fontSize: 12)),
                    ])
                  : Image.file(File(path), fit: BoxFit.cover),
            ),
          ),
        );
    return Scaffold(
      appBar: AppBar(title: const Text('Unggah Bukti Pendakian')),
      body: ListView(padding: const EdgeInsets.all(16), children: [
        Text('Dua foto wajib: di puncak dan saat beraktivitas. Maksimal 5 MB per foto. Setelah admin memverifikasi, sertifikat terbit otomatis.', style: TextStyle(color: p.mute, height: 1.4)),
        const SizedBox(height: 16),
        FormErrorBanner(formError ?? err('photo_peak') ?? err('photo_act')),
        slot('Foto di puncak *', _peak, true),
        const SizedBox(height: 12),
        slot('Foto aktivitas pendakian *', _act, false),
        const SizedBox(height: 12),
        HbTextField(controller: _desc, label: 'Cerita singkat (opsional)', maxLines: 3, error: err('description')),
        const SizedBox(height: 20),
        HbButton(label: 'Kirim bukti', icon: Icons.cloud_upload_outlined, loading: busy, onPressed: _send),
      ]),
    );
  }
}
