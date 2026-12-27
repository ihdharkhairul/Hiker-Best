import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/form_helpers.dart';
import '../../../shared/widgets/hb_button.dart';
import '../../../shared/widgets/hb_text_field.dart';
import '../data/auth_repository.dart';
import 'auth_scaffold.dart';

class RegisterScreen extends ConsumerStatefulWidget {
  const RegisterScreen({super.key});
  @override
  ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends ConsumerState<RegisterScreen> with FormSubmitState {
  final _name = TextEditingController();
  final _username = TextEditingController();
  final _email = TextEditingController();
  final _phone = TextEditingController();
  final _pass = TextEditingController();
  final _pass2 = TextEditingController();
  final _birth = TextEditingController();
  String? _gender;
  DateTime? _birthDate;

  @override
  void dispose() {
    for (final c in [_name, _username, _email, _phone, _pass, _pass2, _birth]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _pickBirth() async {
    final now = DateTime.now();
    final d = await showDatePicker(
      context: context,
      initialDate: _birthDate ?? DateTime(now.year - 20),
      firstDate: DateTime(1940),
      lastDate: now,
      helpText: 'Tanggal lahir',
    );
    if (d != null) {
      setState(() {
        _birthDate = d;
        _birth.text = formatDate(toApiDate(d));
      });
    }
  }

  Future<void> _register() async {
    final ok = await submit(() async {
      final msg = await ref.read(authRepositoryProvider).register({
        'name': _name.text.trim(),
        'username': _username.text.trim(),
        'email': _email.text.trim(),
        'phone': _phone.text.trim(),
        'password': _pass.text,
        'password_confirmation': _pass2.text,
        'gender': _gender ?? '',
        'birth_date': _birthDate == null ? '' : toApiDate(_birthDate!),
      });
      if (mounted) toast(msg);
    });
    if (ok && mounted) context.go('/login');
  }

  @override
  Widget build(BuildContext context) => AuthScaffold(
        tab: 'register',
        title: 'Buat akun pendaki',
        subtitle: 'Isi data berikut dengan benar. Data ini dipakai untuk pemesanan izin pendakian.',
        showBack: true,
        children: [
          FormErrorBanner(formError),
          HbTextField(controller: _name, label: 'Nama lengkap', icon: Icons.person_outline, error: err('name'), textInputAction: TextInputAction.next),
          const SizedBox(height: 14),
          HbTextField(controller: _username, label: 'Username', icon: Icons.alternate_email, error: err('username'), helper: 'Huruf dan angka, minimal 4 karakter', textInputAction: TextInputAction.next),
          const SizedBox(height: 14),
          HbTextField(controller: _email, label: 'Email', icon: Icons.mail_outline, error: err('email'), keyboardType: TextInputType.emailAddress, textInputAction: TextInputAction.next),
          const SizedBox(height: 14),
          HbTextField(controller: _phone, label: 'No. HP', icon: Icons.phone_outlined, error: err('phone'), keyboardType: TextInputType.phone, textInputAction: TextInputAction.next),
          const SizedBox(height: 14),
          DropdownButtonFormField<String>(
            initialValue: _gender,
            decoration: InputDecoration(labelText: 'Jenis kelamin', prefixIcon: const Icon(Icons.wc_outlined), errorText: err('gender')),
            items: const [
              DropdownMenuItem(value: 'L', child: Text('Laki-laki')),
              DropdownMenuItem(value: 'P', child: Text('Perempuan')),
            ],
            onChanged: (v) => setState(() => _gender = v),
          ),
          const SizedBox(height: 14),
          TextField(
            controller: _birth, readOnly: true, onTap: _pickBirth,
            decoration: InputDecoration(labelText: 'Tanggal lahir', prefixIcon: const Icon(Icons.cake_outlined), errorText: err('birth_date')),
          ),
          const SizedBox(height: 14),
          HbTextField(controller: _pass, label: 'Kata sandi', icon: Icons.lock_outline, obscure: true, error: err('password'), helper: 'Minimal 8 karakter', textInputAction: TextInputAction.next),
          const SizedBox(height: 14),
          HbTextField(controller: _pass2, label: 'Ulangi kata sandi', icon: Icons.lock_outline, obscure: true, textInputAction: TextInputAction.done, onSubmitted: (_) => _register()),
          const SizedBox(height: 24),
          HbButton(label: 'Daftar', loading: busy, onPressed: _register),
        ],
      );
}
