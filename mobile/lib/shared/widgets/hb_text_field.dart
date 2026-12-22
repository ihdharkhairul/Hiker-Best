import 'package:flutter/material.dart';

/// Kolom isian dengan pesan error per kolom dari validasi server (422).
class HbTextField extends StatefulWidget {
  const HbTextField({
    super.key, required this.controller, required this.label, this.error, this.icon,
    this.obscure = false, this.keyboardType, this.maxLines = 1, this.maxLength,
    this.textInputAction, this.onSubmitted, this.autofillHints, this.helper,
  });
  final TextEditingController controller;
  final String label;
  final String? error, helper;
  final IconData? icon;
  final bool obscure;
  final TextInputType? keyboardType;
  final int maxLines;
  final int? maxLength;
  final TextInputAction? textInputAction;
  final ValueChanged<String>? onSubmitted;
  final Iterable<String>? autofillHints;

  @override
  State<HbTextField> createState() => _HbTextFieldState();
}

class _HbTextFieldState extends State<HbTextField> {
  late bool _hide = widget.obscure;

  @override
  Widget build(BuildContext context) => TextField(
        controller: widget.controller,
        obscureText: _hide,
        keyboardType: widget.keyboardType,
        maxLines: widget.obscure ? 1 : widget.maxLines,
        maxLength: widget.maxLength,
        textInputAction: widget.textInputAction,
        onSubmitted: widget.onSubmitted,
        autofillHints: widget.autofillHints,
        decoration: InputDecoration(
          labelText: widget.label,
          errorText: widget.error,
          helperText: widget.helper,
          counterText: '',
          prefixIcon: widget.icon == null ? null : Icon(widget.icon),
          suffixIcon: widget.obscure
              ? IconButton(
                  tooltip: _hide ? 'Tampilkan kata sandi' : 'Sembunyikan kata sandi',
                  icon: Icon(_hide ? Icons.visibility_outlined : Icons.visibility_off_outlined),
                  onPressed: () => setState(() => _hide = !_hide),
                )
              : null,
        ),
      );
}
