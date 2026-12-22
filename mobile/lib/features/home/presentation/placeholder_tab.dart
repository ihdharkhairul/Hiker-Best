import 'package:flutter/material.dart';
import '../../../shared/widgets/state_views.dart';

/// Sementara untuk tab yang fiturnya dikerjakan di tahap berikutnya.
class PlaceholderTab extends StatelessWidget {
  const PlaceholderTab(this.title, this.icon, {super.key});
  final String title;
  final IconData icon;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text(title)),
        body: EmptyState(icon: icon, title: 'Segera hadir', message: 'Fitur ini sedang dikembangkan.'),
      );
}
