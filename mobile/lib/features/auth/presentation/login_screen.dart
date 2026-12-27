import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../shared/widgets/form_helpers.dart';
import '../../../shared/widgets/hb_button.dart';
import '../../../shared/widgets/hb_text_field.dart';
import 'auth_controller.dart';
import 'auth_scaffold.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});
  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> with FormSubmitState {
  final _email = TextEditingController();
  final _pass = TextEditingController();

  @override
  void dispose() {
    _email.dispose();
    _pass.dispose();
    super.dispose();
  }

  Future<void> _login() async {
    if (_email.text.trim().isEmpty || _pass.text.isEmpty) {
      setState(() => formError = 'Email dan kata sandi wajib diisi.');
      return;
    }
    await submit(() => ref.read(authControllerProvider.notifier).login(_email.text, _pass.text));
    // Navigasi ditangani redirect router saat status berubah menjadi signedIn.
  }

  @override
  Widget build(BuildContext context) => AuthScaffold(
        tab: 'login',
        title: 'Masuk ke HikerBest',
        subtitle: 'Rencanakan pendakian, pesan izin, dan simpan sertifikat summit Anda.',
        children: [
          FormErrorBanner(formError),
          HbTextField(
            controller: _email, label: 'Email', icon: Icons.mail_outline, error: err('email'),
            keyboardType: TextInputType.emailAddress, textInputAction: TextInputAction.next,
            autofillHints: const [AutofillHints.email],
          ),
          const SizedBox(height: 14),
          HbTextField(
            controller: _pass, label: 'Kata sandi', icon: Icons.lock_outline, obscure: true,
            error: err('password'), textInputAction: TextInputAction.done, onSubmitted: (_) => _login(),
            autofillHints: const [AutofillHints.password],
          ),
          Align(
            alignment: Alignment.centerRight,
            child: TextButton(onPressed: () => context.push('/lupa-sandi'), child: const Text('Lupa kata sandi?')),
          ),
          const SizedBox(height: 8),
          HbButton(label: 'Masuk', loading: busy, onPressed: _login),
          const SizedBox(height: 12),
          HbButton(label: 'Buat akun baru', outlined: true, onPressed: () => context.go('/registrasi')),
        ],
      );
}
