import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../shared/widgets/form_helpers.dart';
import '../../../shared/widgets/hb_button.dart';
import '../../../shared/widgets/hb_text_field.dart';
import '../data/auth_repository.dart';
import 'auth_scaffold.dart';

/// Token reset ada di tautan email (parameter `token`). Tempel token tersebut di sini.
class ResetScreen extends ConsumerStatefulWidget {
  const ResetScreen({super.key, this.email});
  final String? email;
  @override
  ConsumerState<ResetScreen> createState() => _ResetScreenState();
}

class _ResetScreenState extends ConsumerState<ResetScreen> with FormSubmitState {
  late final _email = TextEditingController(text: widget.email);
  final _token = TextEditingController();
  final _pass = TextEditingController();
  final _pass2 = TextEditingController();

  @override
  void dispose() {
    for (final c in [_email, _token, _pass, _pass2]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _reset() async {
    final ok = await submit(() async {
      final msg = await ref.read(authRepositoryProvider).resetPassword(
          token: _token.text.trim(), email: _email.text.trim(), password: _pass.text, confirm: _pass2.text);
      if (mounted) toast(msg);
    });
    if (ok && mounted) context.go('/login');
  }

  @override
  Widget build(BuildContext context) => AuthScaffold(
        title: 'Atur ulang kata sandi',
        subtitle: 'Salin kode token dari tautan di email (bagian setelah "token=" sebelum tanda &).',
        showBack: true,
        children: [
          FormErrorBanner(formError),
          HbTextField(controller: _email, label: 'Email', icon: Icons.mail_outline, error: err('email'), keyboardType: TextInputType.emailAddress, textInputAction: TextInputAction.next),
          const SizedBox(height: 14),
          HbTextField(controller: _token, label: 'Token dari email', icon: Icons.key_outlined, error: err('token'), textInputAction: TextInputAction.next),
          const SizedBox(height: 14),
          HbTextField(controller: _pass, label: 'Kata sandi baru', icon: Icons.lock_outline, obscure: true, error: err('password'), helper: 'Minimal 8 karakter', textInputAction: TextInputAction.next),
          const SizedBox(height: 14),
          HbTextField(controller: _pass2, label: 'Ulangi kata sandi baru', icon: Icons.lock_outline, obscure: true, textInputAction: TextInputAction.done, onSubmitted: (_) => _reset()),
          const SizedBox(height: 24),
          HbButton(label: 'Simpan kata sandi baru', loading: busy, onPressed: _reset),
        ],
      );
}
