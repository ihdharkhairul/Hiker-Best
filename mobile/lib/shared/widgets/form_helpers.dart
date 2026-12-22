import 'package:flutter/material.dart';
import '../../core/network/api_exception.dart';

/// Mixin untuk layar form: simpan error per kolom dari 422 dan status kirim.
mixin FormSubmitState<T extends StatefulWidget> on State<T> {
  bool busy = false;
  Map<String, String> fieldErrors = {};
  String? formError;

  String? err(String f) => fieldErrors[f];

  /// Jalankan [action]; error API dipetakan ke fieldErrors / formError.
  Future<bool> submit(Future<void> Function() action) async {
    setState(() {
      busy = true;
      fieldErrors = {};
      formError = null;
    });
    try {
      await action();
      return true;
    } on ApiException catch (e) {
      if (mounted) {
        setState(() {
          fieldErrors = e.fieldErrors;
          formError = e.fieldErrors.isEmpty || e.kind != ApiErrorKind.validation ? e.message : null;
        });
      }
      return false;
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  void toast(String msg) =>
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
}

class FormErrorBanner extends StatelessWidget {
  const FormErrorBanner(this.message, {super.key});
  final String? message;

  @override
  Widget build(BuildContext context) {
    if (message == null) return const SizedBox.shrink();
    final c = Theme.of(context).colorScheme.error;
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: c.withValues(alpha: .12), borderRadius: BorderRadius.circular(10)),
      child: Row(children: [
        Icon(Icons.error_outline, color: c, size: 20),
        const SizedBox(width: 8),
        Expanded(child: Text(message!, style: TextStyle(color: c, fontWeight: FontWeight.w600))),
      ]),
    );
  }
}
