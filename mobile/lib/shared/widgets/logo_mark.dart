import 'package:flutter/material.dart';

/// Logo HikerBest (gambar tanpa latar: pendaki, gunung, dan matahari terbit). Sama dengan logo web;
/// tanpa latar sehingga terbaca di tema terang, gelap, dan warna.
class LogoMark extends StatelessWidget {
  const LogoMark({super.key, this.size = 40});
  final double size;

  @override
  Widget build(BuildContext context) => Semantics(
        label: 'Logo HikerBest',
        image: true,
        child: Image.asset('assets/images/logo.png', width: size, height: size, fit: BoxFit.contain, filterQuality: FilterQuality.medium),
      );
}
