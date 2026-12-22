import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../shared/widgets/form_helpers.dart';
import '../../../shared/widgets/hb_button.dart';
import '../../../shared/widgets/hb_text_field.dart';
import '../../auth/data/auth_repository.dart';

class ChangePasswordScreen extends ConsumerStatefulWidget {
  const ChangePasswordScreen({super.key});
  @override
  ConsumerState<ChangePasswordScreen> createState() => _ChangePasswordScreenState();
}

class _ChangePasswordScreenState extends ConsumerState<ChangePasswordScreen> with FormSubmitState {
  final _old = TextEditingController();
  final _new = TextEditingController();
  final _confirm = TextEditingController();

  @override
  void dispose() {
    _old.dispose();
    _new.dispose();
    _confirm.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final ok = await submit(() async {
      final msg = await ref.read(authRepositoryProvider).changePassword(_old.text, _new.text, _confirm.text);
      if (mounted) toast(msg);
    });
    if (ok && mounted) context.pop();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Ganti kata sandi')),
        body: ListView(padding: const EdgeInsets.all(20), children: [
          FormErrorBanner(formError),
          HbTextField(controller: _old, label: 'Kata sandi lama', icon: Icons.lock_outline, obscure: true, error: err('old_password'), textInputAction: TextInputAction.next),
          const SizedBox(height: 14),
          HbTextField(controller: _new, label: 'Kata sandi baru', icon: Icons.lock_outline, obscure: true, error: err('new_password'), helper: 'Minimal 8 karakter', textInputAction: TextInputAction.next),
          const SizedBox(height: 14),
          HbTextField(controller: _confirm, label: 'Ulangi kata sandi baru', icon: Icons.lock_outline, obscure: true, error: err('confirm_password'), textInputAction: TextInputAction.done, onSubmitted: (_) => _save()),
          const SizedBox(height: 24),
          HbButton(label: 'Simpan', loading: busy, onPressed: _save),
        ]),
      );
}
