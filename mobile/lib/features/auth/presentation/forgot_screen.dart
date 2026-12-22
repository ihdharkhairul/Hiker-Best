import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../shared/widgets/form_helpers.dart';
import '../../../shared/widgets/hb_button.dart';
import '../../../shared/widgets/hb_text_field.dart';
import '../data/auth_repository.dart';
import 'auth_scaffold.dart';

class ForgotScreen extends ConsumerStatefulWidget {
  const ForgotScreen({super.key});
  @override
  ConsumerState<ForgotScreen> createState() => _ForgotScreenState();
}

class _ForgotScreenState extends ConsumerState<ForgotScreen> with FormSubmitState {
  final _email = TextEditingController();
  String? _done;

  @override
  void dispose() {
    _email.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    await submit(() async {
      final msg = await ref.read(authRepositoryProvider).forgotPassword(_email.text.trim());
      if (mounted) setState(() => _done = msg);
    });
  }

  @override
  Widget build(BuildContext context) => AuthScaffold(
        title: 'Lupa kata sandi',
        subtitle: 'Masukkan email akun Anda. Kami kirim tautan untuk mengatur ulang kata sandi.',
        showBack: true,
        children: [
          FormErrorBanner(formError),
          if (_done != null) ...[
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(color: Theme.of(context).colorScheme.surfaceContainerHighest, borderRadius: BorderRadius.circular(12)),
              child: Text(_done!, style: const TextStyle(height: 1.4)),
            ),
            const SizedBox(height: 16),
            HbButton(label: 'Saya sudah punya kode dari email', onPressed: () => context.push('/reset-sandi?email=${Uri.encodeQueryComponent(_email.text.trim())}')),
          ] else ...[
            HbTextField(controller: _email, label: 'Email', icon: Icons.mail_outline, error: err('email'), keyboardType: TextInputType.emailAddress, textInputAction: TextInputAction.done, onSubmitted: (_) => _send()),
            const SizedBox(height: 20),
            HbButton(label: 'Kirim tautan reset', loading: busy, onPressed: _send),
          ],
        ],
      );
}
