import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import '../../../shared/widgets/form_helpers.dart';
import '../../../shared/widgets/hb_button.dart';
import '../../../shared/widgets/hb_text_field.dart';
import '../data/review.dart';
import '../data/review_repository.dart';
import 'review_widgets.dart';

/// Tulis ulasan baru (type + bookingId untuk gunung) atau ubah ulasan sendiri ([existing]).
class ReviewFormScreen extends ConsumerStatefulWidget {
  const ReviewFormScreen({super.key, required this.type, this.bookingId, this.heading, this.existing});
  final String type;
  final int? bookingId;
  final String? heading;
  final Review? existing;
  @override
  ConsumerState<ReviewFormScreen> createState() => _State();
}

class _State extends ConsumerState<ReviewFormScreen> with FormSubmitState {
  late int _rating = widget.existing?.rating ?? 0;
  late final List<String> _cats = widget.type == 'platform' ? platformCategories : mountainCategories;
  late String _cat = widget.existing?.category ?? _cats.first;
  late final _title = TextEditingController(text: widget.existing?.title ?? '');
  late final _body = TextEditingController(text: widget.existing?.body ?? '');
  final List<String> _photos = [];

  @override
  void dispose() {
    _title.dispose();
    _body.dispose();
    super.dispose();
  }

  Future<void> _addPhoto() async {
    if (_photos.length >= maxReviewPhotos) return;
    final f = await ImagePicker().pickImage(source: ImageSource.gallery, imageQuality: 85, maxWidth: 2048);
    if (f == null) return;
    if (await File(f.path).length() > maxReviewPhotoBytes) {
      setState(() => formError = 'Ukuran foto maksimal 4 MB.');
      return;
    }
    setState(() {
      formError = null;
      _photos.add(f.path);
    });
  }

  Future<void> _send() async {
    if (_rating < 1) return setState(() => formError = 'Pilih rating bintang dulu.');
    if (_body.text.trim().length < 10) return setState(() => formError = 'Ulasan minimal 10 karakter.');
    final repo = ref.read(reviewRepositoryProvider);
    final ok = await submit(() => widget.existing == null
        ? repo.create(type: widget.type, bookingId: widget.bookingId, category: _cat, rating: _rating, title: _title.text, body: _body.text, photoPaths: _photos)
        : repo.update(widget.existing!.id, category: _cat, rating: _rating, title: _title.text, body: _body.text));
    if (ok && mounted) {
      toast(widget.existing == null ? 'Terima kasih! Ulasanmu sudah terbit.' : 'Ulasan diperbarui.');
      Navigator.of(context).pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final editing = widget.existing != null;
    return Scaffold(
      appBar: AppBar(title: Text(editing ? 'Ubah ulasan' : 'Tulis ulasan')),
      body: ListView(padding: const EdgeInsets.all(16), children: [
        if (widget.heading != null) Padding(padding: const EdgeInsets.only(bottom: 8), child: Text(widget.heading!, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800))),
        FormErrorBanner(formError),
        StarPicker(value: _rating, onChanged: (v) => setState(() => _rating = v)),
        const SizedBox(height: 8),
        DropdownButtonFormField<String>(
          initialValue: _cat, isExpanded: true,
          decoration: InputDecoration(labelText: 'Kategori', errorText: err('category')),
          items: [for (final c in _cats) DropdownMenuItem(value: c, child: Text(c))],
          onChanged: (v) => setState(() => _cat = v ?? _cat),
        ),
        const SizedBox(height: 12),
        HbTextField(controller: _title, label: 'Judul (opsional)', maxLength: 120, error: err('title')),
        const SizedBox(height: 12),
        HbTextField(controller: _body, label: 'Ceritakan pengalamanmu *', maxLines: 5, maxLength: 2000, error: err('body'), helper: 'Minimal 10 karakter'),
        if (!editing) ...[
          const SizedBox(height: 12),
          Wrap(spacing: 8, runSpacing: 8, children: [
            for (final (i, path) in _photos.indexed)
              Stack(children: [
                ClipRRect(borderRadius: BorderRadius.circular(10), child: Image.file(File(path), width: 80, height: 80, fit: BoxFit.cover)),
                Positioned(top: 0, right: 0, child: IconButton.filled(visualDensity: VisualDensity.compact, tooltip: 'Hapus foto', onPressed: () => setState(() => _photos.removeAt(i)), icon: const Icon(Icons.close, size: 16))),
              ]),
            if (_photos.length < maxReviewPhotos)
              OutlinedButton.icon(onPressed: _addPhoto, icon: const Icon(Icons.add_photo_alternate_outlined), label: Text('Foto (${_photos.length}/$maxReviewPhotos)')),
          ]),
        ],
        const SizedBox(height: 20),
        HbButton(label: editing ? 'Simpan perubahan' : 'Kirim ulasan', icon: Icons.send_outlined, loading: busy, onPressed: _send),
      ]),
    );
  }
}
