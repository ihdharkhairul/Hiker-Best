import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

/// Kerangka dengan Bottom Navigation 5 tab; tiap tab menyimpan stack halamannya sendiri.
class MainShell extends StatelessWidget {
  const MainShell({super.key, required this.shell});
  final StatefulNavigationShell shell;

  static const _items = [
    (Icons.home_outlined, Icons.home, 'Beranda'),
    (Icons.explore_outlined, Icons.explore, 'Destinasi'),
    (Icons.confirmation_number_outlined, Icons.confirmation_number, 'Booking'),
    (Icons.backpack_outlined, Icons.backpack, 'Persiapan'),
    (Icons.person_outline, Icons.person, 'Akun'),
  ];

  @override
  Widget build(BuildContext context) => Scaffold(
        body: shell,
        bottomNavigationBar: NavigationBar(
          selectedIndex: shell.currentIndex,
          onDestinationSelected: (i) => shell.goBranch(i, initialLocation: i == shell.currentIndex),
          destinations: [
            for (final (icon, sel, label) in _items)
              NavigationDestination(icon: Icon(icon), selectedIcon: Icon(sel), label: label),
          ],
        ),
      );
}
