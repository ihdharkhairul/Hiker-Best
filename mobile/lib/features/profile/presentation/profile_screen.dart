import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/hb_palette.dart';
import '../../../core/theme/theme_controller.dart';
import '../../../shared/widgets/hb_card.dart';
import '../../../shared/widgets/user_avatar.dart';
import '../../auth/presentation/auth_controller.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  Future<void> _logout(BuildContext context, WidgetRef ref) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Keluar dari akun?'),
        content: const Text('Anda perlu masuk lagi untuk memakai aplikasi.'),
        actions: [
          TextButton(onPressed: () => c.pop(false), child: const Text('Batal')),
          TextButton(onPressed: () => c.pop(true), child: const Text('Keluar')),
        ],
      ),
    );
    if (ok == true) await ref.read(authControllerProvider.notifier).logout();
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(authControllerProvider).user;
    final mode = ref.watch(themeControllerProvider);
    final p = context.hb;
    if (user == null) return const SizedBox.shrink();
    return Scaffold(
      appBar: AppBar(title: const Text('Akun')),
      body: ListView(padding: const EdgeInsets.all(16), children: [
        HbCard(
          child: Row(children: [
            UserAvatar(name: user.name, photoUrl: user.photoUrl, radius: 32),
            const SizedBox(width: 16),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(user.name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800), maxLines: 2, overflow: TextOverflow.ellipsis),
                const SizedBox(height: 2),
                Text('@${user.username}', style: TextStyle(color: p.mute)),
                Text(user.email, style: TextStyle(color: p.mute), overflow: TextOverflow.ellipsis),
              ]),
            ),
          ]),
        ),
        const SizedBox(height: 16),
        _Tile(icon: Icons.history, label: 'Riwayat pendakian', onTap: () => context.push('/akun/riwayat')),
        _Tile(icon: Icons.workspace_premium_outlined, label: 'Sertifikat', onTap: () => context.push('/akun/sertifikat')),
        _Tile(icon: Icons.emoji_events_outlined, label: 'Reward', onTap: () => context.push('/akun/reward')),
        _Tile(icon: Icons.rate_review_outlined, label: 'Ulasan', onTap: () => context.push('/akun/ulasan')),
        _Tile(icon: Icons.edit_outlined, label: 'Ubah profil', onTap: () => context.push('/akun/profil')),
        _Tile(icon: Icons.lock_reset_outlined, label: 'Ganti kata sandi', onTap: () => context.push('/akun/sandi')),
        const SizedBox(height: 16),
        Text('Tampilan', style: Theme.of(context).textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
        const SizedBox(height: 8),
        SegmentedButton<HbThemeMode>(
          showSelectedIcon: false,
          segments: [for (final m in HbThemeMode.values) ButtonSegment(value: m, label: Text(m.label), icon: Icon(m.icon))],
          selected: {mode},
          onSelectionChanged: (s) => ref.read(themeControllerProvider.notifier).set(s.first),
        ),
        const SizedBox(height: 16),
        _Tile(icon: Icons.gavel_outlined, label: 'Syarat dan ketentuan', onTap: () => context.push('/akun/syarat')),
        const SizedBox(height: 8),
        _Tile(icon: Icons.logout, label: 'Keluar', danger: true, onTap: () => _logout(context, ref)),
      ]),
    );
  }
}

class _Tile extends StatelessWidget {
  const _Tile({required this.icon, required this.label, required this.onTap, this.danger = false});
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final bool danger;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: HbCard(
        onTap: onTap,
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        child: Row(children: [
          Icon(icon, color: danger ? p.danger : p.forest),
          const SizedBox(width: 14),
          Expanded(child: Text(label, style: TextStyle(fontWeight: FontWeight.w700, color: danger ? p.danger : p.ink))),
          Icon(Icons.chevron_right, color: p.mute),
        ]),
      ),
    );
  }
}
