import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';

import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/form_helpers.dart';
import '../../../shared/widgets/hb_button.dart';
import '../../../shared/widgets/hb_text_field.dart';
import '../../../shared/widgets/user_avatar.dart';
import '../../auth/data/auth_repository.dart';
import '../../auth/data/hb_user.dart';
import '../../auth/presentation/auth_controller.dart';

class EditProfileScreen extends ConsumerStatefulWidget {
  const EditProfileScreen({super.key});
  @override
  ConsumerState<EditProfileScreen> createState() => _EditProfileScreenState();
}

class _EditProfileScreenState extends ConsumerState<EditProfileScreen> with FormSubmitState {
  late final _name = TextEditingController(text: _u.name);
  late final _phone = TextEditingController(text: _u.phone ?? '');
  late final _birth = TextEditingController(text: _u.birthDate == null ? '' : formatDate(_u.birthDate));
  late String? _gender = _u.gender;
  late String? _birthApi = _u.birthDate;
  String? _photoPath;

  HbUser get _u => ref.read(authControllerProvider).user!;

  @override
  void dispose() {
    _name.dispose();
    _phone.dispose();
    _birth.dispose();
    super.dispose();
  }

  Future<void> _pickPhoto() async {
    final f = await ImagePicker().pickImage(source: ImageSource.gallery, imageQuality: 80, maxWidth: 1280);
    if (f != null) setState(() => _photoPath = f.path);
  }

  Future<void> _pickBirth() async {
    final now = DateTime.now();
    final d = await showDatePicker(
      context: context,
      initialDate: DateTime.tryParse(_birthApi ?? '') ?? DateTime(now.year - 20),
      firstDate: DateTime(1940),
      lastDate: now,
      helpText: 'Tanggal lahir',
    );
    if (d != null) {
      setState(() {
        _birthApi = toApiDate(d);
        _birth.text = formatDate(_birthApi);
      });
    }
  }

  Future<void> _save() async {
    final ok = await submit(() async {
      final u = await ref.read(authRepositoryProvider).updateProfile(
            name: _name.text.trim(), phone: _phone.text.trim(), gender: _gender,
            birthDate: _birthApi, photoPath: _photoPath,
          );
      ref.read(authControllerProvider.notifier).setUser(u);
      if (mounted) toast('Profil berhasil disimpan.');
    });
    if (ok && mounted) context.pop();
  }

  @override
  Widget build(BuildContext context) {
    final u = _u;
    return Scaffold(
      appBar: AppBar(title: const Text('Ubah profil')),
      body: ListView(padding: const EdgeInsets.all(20), children: [
        FormErrorBanner(formError),
        Center(
          child: Stack(children: [
            _photoPath != null
                ? CircleAvatar(radius: 48, backgroundImage: FileImage(File(_photoPath!)))
                : UserAvatar(name: u.name, photoUrl: u.photoUrl, radius: 48),
            Positioned(
              right: 0, bottom: 0,
              child: IconButton.filled(
                tooltip: 'Pilih foto', onPressed: _pickPhoto, icon: const Icon(Icons.photo_camera_outlined, size: 18),
              ),
            ),
          ]),
        ),
        if (err('photo') != null)
          Padding(padding: const EdgeInsets.only(top: 8), child: Text(err('photo')!, textAlign: TextAlign.center, style: TextStyle(color: Theme.of(context).colorScheme.error))),
        const SizedBox(height: 4),
        const Text('JPG, PNG, atau WebP, maksimal 2 MB.', textAlign: TextAlign.center, style: TextStyle(fontSize: 12)),
        const SizedBox(height: 20),
        HbTextField(controller: _name, label: 'Nama lengkap', icon: Icons.person_outline, error: err('name'), textInputAction: TextInputAction.next),
        const SizedBox(height: 14),
        HbTextField(controller: _phone, label: 'No. HP', icon: Icons.phone_outlined, error: err('phone'), keyboardType: TextInputType.phone, textInputAction: TextInputAction.next),
        const SizedBox(height: 14),
        DropdownButtonFormField<String>(
          initialValue: _gender,
          decoration: InputDecoration(labelText: 'Jenis kelamin', prefixIcon: const Icon(Icons.wc_outlined), errorText: err('gender')),
          items: const [DropdownMenuItem(value: 'L', child: Text('Laki-laki')), DropdownMenuItem(value: 'P', child: Text('Perempuan'))],
          onChanged: (v) => setState(() => _gender = v),
        ),
        const SizedBox(height: 14),
        TextField(
          controller: _birth, readOnly: true, onTap: _pickBirth,
          decoration: InputDecoration(labelText: 'Tanggal lahir', prefixIcon: const Icon(Icons.cake_outlined), errorText: err('birth_date')),
        ),
        const SizedBox(height: 24),
        HbButton(label: 'Simpan', loading: busy, onPressed: _save),
      ]),
    );
  }
}
