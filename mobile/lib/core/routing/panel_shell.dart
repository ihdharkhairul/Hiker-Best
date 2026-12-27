import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../features/auth/presentation/auth_controller.dart';
import '../../features/home/data/dashboard.dart';
import '../../shared/widgets/contour_decoration.dart';
import '../../shared/widgets/hb_feedback.dart';
import '../../shared/widgets/liquid_glass.dart';
import '../../shared/widgets/logo_mark.dart';
import '../../shared/widgets/user_avatar.dart';
import '../theme/app_theme.dart';
import '../theme/hb_palette.dart';
import '../theme/theme_controller.dart';

class _MenuItem {
  const _MenuItem(this.path, this.label, this.icon, this.group);
  final String path, label, group;
  final IconData icon;
}

/// Menu sama dengan USER_MENU di web (dikelompokkan), ditambah Peta interaktif dan Syarat.
const _menu = [
  _MenuItem('/beranda', 'Dashboard', Icons.dashboard_outlined, 'Rencana'),
  _MenuItem('/destinasi', 'Destinasi', Icons.explore_outlined, 'Rencana'),
  _MenuItem('/booking', 'Booking Saya', Icons.confirmation_number_outlined, 'Rencana'),
  _MenuItem('/persiapan/cuaca', 'Cuaca', Icons.wb_cloudy_outlined, 'Persiapan'),
  _MenuItem('/persiapan/peta', 'Peta Gunung', Icons.public, 'Persiapan'),
  _MenuItem('/persiapan/peta-offline', 'Peta Offline', Icons.map_outlined, 'Persiapan'),
  _MenuItem('/persiapan/checklist', 'Checklist', Icons.checklist_rounded, 'Persiapan'),
  _MenuItem('/persiapan/peralatan', 'Peralatan', Icons.backpack_outlined, 'Persiapan'),
  _MenuItem('/persiapan/tips', 'Tips', Icons.menu_book_outlined, 'Persiapan'),
  _MenuItem('/akun/riwayat', 'Riwayat', Icons.history, 'Setelah mendaki'),
  _MenuItem('/akun/sertifikat', 'Sertifikat', Icons.workspace_premium_outlined, 'Setelah mendaki'),
  _MenuItem('/akun/reward', 'Reward', Icons.emoji_events_outlined, 'Setelah mendaki'),
  _MenuItem('/akun/ulasan', 'Ulasan', Icons.rate_review_outlined, 'Setelah mendaki'),
  _MenuItem('/akun', 'Profil', Icons.account_circle_outlined, 'Akun'),
  _MenuItem('/akun/syarat', 'Syarat dan Ketentuan', Icons.gavel_outlined, 'Akun'),
];

const _dock = [
  ('/beranda', 'Dashboard', Icons.dashboard_outlined),
  ('/destinasi', 'Destinasi', Icons.explore_outlined),
  ('/booking', 'Booking', Icons.confirmation_number_outlined),
  ('/persiapan/peta-offline', 'Peta', Icons.map_outlined),
];

bool _isActive(String current, String href) =>
    current == href || (href != '/beranda' && href != '/akun' && current.startsWith('$href/')) || (href == '/akun' && current == '/akun');

/// Kerangka panel pendaki: header kaca melayang di atas, dock kaca di bawah, seperti PanelShell di web.
class PanelShell extends ConsumerWidget {
  const PanelShell({super.key, required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    final path = GoRouterState.of(context).uri.path;
    final keyboard = MediaQuery.of(context).viewInsets.bottom > 0;
    return Container(
      decoration: BoxDecoration(
        color: p.paper,
        image: hbContour(context),
        gradient: p.paperGradient == null
            ? null
            : LinearGradient(colors: p.paperGradient!, begin: Alignment.topLeft, end: Alignment.bottomRight),
      ),
      child: Material(type: MaterialType.transparency, child: Stack(children: [
        Positioned.fill(child: child),
        const Positioned(top: 0, left: 0, right: 0, child: _Header()),
        Positioned(
          left: 12, right: 12, bottom: MediaQuery.of(context).padding.bottom + 12,
          child: AnimatedSlide(
            offset: keyboard ? const Offset(0, 1.6) : Offset.zero,
            duration: const Duration(milliseconds: 260), curve: Curves.easeOutCubic,
            child: _Dock(path: path),
          ),
        ),
      ])),
    );
  }
}

class _Header extends ConsumerWidget {
  const _Header();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    final pending = ref.watch(dashboardProvider).value?.totalPending ?? 0;
    return Padding(
      padding: EdgeInsets.fromLTRB(12, MediaQuery.of(context).padding.top + 12, 12, 0),
      child: LiquidGlass(
        height: 56, radius: 28,
        padding: const EdgeInsets.symmetric(horizontal: 8),
        child: Row(children: [
          InkWell(
            borderRadius: BorderRadius.circular(24),
            onTap: () => context.go('/beranda'),
            child: Row(children: [
              const LogoMark(size: 40),
              const SizedBox(width: 8),
              Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text.rich(
                  TextSpan(children: [
                    TextSpan(text: 'Hiker', style: TextStyle(color: p.isDark ? Colors.white : p.ink)),
                    TextSpan(text: 'Best', style: TextStyle(color: p.forest)),
                  ]),
                  style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800, height: 1.1),
                ),
                Text('Panel Pendaki', style: TextStyle(color: p.mute, fontSize: 11, fontWeight: FontWeight.w600, height: 1.2)),
              ]),
            ]),
          ),
          const Spacer(),
          _Chip(
            tooltip: pending > 0 ? '$pending booking menunggu persetujuan' : 'Tidak ada yang menunggu',
            onTap: () => context.go('/booking'),
            badge: pending,
            child: Icon(Icons.notifications_none_rounded, color: p.ink, size: 20),
          ),
          const SizedBox(width: 8),
          Builder(builder: (ctx) => _Chip(
                tooltip: 'Ganti tema',
                onTap: () => _pickTheme(ctx, ref),
                child: Icon(ref.watch(themeControllerProvider).icon, color: p.ink, size: 20),
              )),
        ]),
      ),
    );
  }

  Future<void> _pickTheme(BuildContext ctx, WidgetRef ref) async {
    final box = ctx.findRenderObject() as RenderBox;
    final pos = box.localToGlobal(Offset.zero);
    final size = MediaQuery.of(ctx).size;
    final p = ctx.hb;
    final current = ref.read(themeControllerProvider);
    final hints = {HbThemeMode.light: 'Bersih dan cerah', HbThemeMode.dark: 'Nyaman di malam hari', HbThemeMode.color: 'Warna ketinggian ala peta'};
    final r = await showMenu<HbThemeMode>(
      context: ctx,
      position: RelativeRect.fromLTRB(size.width - 240, pos.dy + 52, 12, 0),
      color: p.surface,
      elevation: 8,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16), side: BorderSide(color: p.line)),
      items: [
        for (final m in HbThemeMode.values)
          PopupMenuItem(
            value: m,
            child: Row(children: [
              Icon(m.icon, color: p.forest, size: 20),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(m.label, style: TextStyle(color: p.ink, fontWeight: FontWeight.w700)),
                  Text(hints[m]!, style: TextStyle(color: p.mute, fontSize: 11)),
                ]),
              ),
              if (m == current) Icon(Icons.check, color: p.trail, size: 18),
            ]),
          ),
      ],
    );
    if (r != null) {
      await ref.read(themeControllerProvider.notifier).set(r);
      toastInfo('Tema ${r.label} aktif');
    }
  }
}

class _Chip extends StatelessWidget {
  const _Chip({required this.child, required this.onTap, this.badge = 0, this.tooltip});
  final Widget child;
  final VoidCallback onTap;
  final int badge;
  final String? tooltip;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return Tooltip(
      message: tooltip ?? '',
      child: Stack(clipBehavior: Clip.none, children: [
        Material(
          color: p.surface.withValues(alpha: .78),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10), side: BorderSide(color: p.line)),
          child: InkWell(
            borderRadius: BorderRadius.circular(10), onTap: onTap,
            child: SizedBox(width: 44, height: 44, child: Center(child: child)),
          ),
        ),
        if (badge > 0)
          Positioned(
            right: -4, top: -4,
            child: Container(
              constraints: const BoxConstraints(minWidth: 20, minHeight: 20),
              padding: const EdgeInsets.symmetric(horizontal: 5),
              decoration: BoxDecoration(color: p.trail, borderRadius: BorderRadius.circular(10)),
              alignment: Alignment.center,
              child: Text(badge > 99 ? '99+' : '$badge', style: TextStyle(color: p.onTrail, fontSize: 11, fontWeight: FontWeight.w800, height: 1)),
            ),
          ),
      ]),
    );
  }
}

class _Dock extends StatelessWidget {
  const _Dock({required this.path});
  final String path;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    int? active;
    for (var i = 0; i < _dock.length; i++) {
      if (_isActive(path, _dock[i].$1)) active = i;
    }
    return LiquidGlass(
      radius: 22, padding: const EdgeInsets.all(6), height: 66,
      child: LayoutBuilder(builder: (_, cs) {
        final w = cs.maxWidth / 5;
        return Stack(children: [
          AnimatedPositioned(
            duration: const Duration(milliseconds: 380), curve: Curves.easeOutBack,
            left: (active ?? 0) * w, top: 0, bottom: 0, width: w,
            child: AnimatedOpacity(
              opacity: active == null ? 0 : 1, duration: const Duration(milliseconds: 200),
              child: Container(
                decoration: BoxDecoration(
                  color: p.surface, borderRadius: BorderRadius.circular(16),
                  border: Border(bottom: BorderSide(color: p.trail, width: 2)),
                ),
              ),
            ),
          ),
          Row(children: [
            for (var i = 0; i < _dock.length; i++)
              Expanded(child: _DockCell(label: _dock[i].$2, icon: _dock[i].$3, active: active == i, onTap: () => context.go(_dock[i].$1))),
            Expanded(child: _DockCell(label: 'Menu', icon: Icons.grid_view_rounded, active: false, onTap: () => _openMenu(context))),
          ]),
        ]);
      }),
    );
  }
}

class _DockCell extends StatelessWidget {
  const _DockCell({required this.label, required this.icon, required this.active, required this.onTap});
  final String label;
  final IconData icon;
  final bool active;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return InkWell(
      borderRadius: BorderRadius.circular(16), onTap: onTap,
      child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
        AnimatedScale(scale: active ? 1.1 : 1, duration: const Duration(milliseconds: 250), child: Icon(icon, size: 21, color: active ? p.forest : p.mute)),
        const SizedBox(height: 2),
        Text(label, maxLines: 1, overflow: TextOverflow.ellipsis,
            style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: active ? p.ink : p.mute)),
      ]),
    );
  }
}

Future<void> _openMenu(BuildContext context) {
  final path = GoRouterState.of(context).uri.path;
  return showModalBottomSheet<void>(
    context: context, useRootNavigator: true, isScrollControlled: true, backgroundColor: Colors.transparent,
    barrierColor: const Color(0x800C1812),
    builder: (ctx) => _MenuSheet(parent: context, path: path),
  );
}

class _MenuSheet extends ConsumerWidget {
  const _MenuSheet({required this.parent, required this.path});
  final BuildContext parent;
  final String path;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.hb;
    final user = ref.watch(authControllerProvider).user;
    final groups = <String, List<_MenuItem>>{};
    for (final m in _menu) {
      groups.putIfAbsent(m.group, () => []).add(m);
    }
    return Padding(
      padding: EdgeInsets.fromLTRB(8, 0, 8, MediaQuery.of(context).padding.bottom + 8),
      child: Container(
        constraints: BoxConstraints(maxHeight: MediaQuery.of(context).size.height * .85),
        decoration: BoxDecoration(
          color: p.surface, borderRadius: BorderRadius.circular(14), border: Border.all(color: p.line),
          boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: .35), blurRadius: 50, offset: const Offset(0, 20), spreadRadius: -16)],
        ),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 10, 12),
            child: Row(children: [
              if (user != null) ...[UserAvatar(name: user.name, photoUrl: user.photoUrl, radius: 20), const SizedBox(width: 12)],
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(user?.name ?? '', maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
                  Text('Pendaki · ${user?.email ?? ''}', maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(color: p.mute, fontSize: 11)),
                ]),
              ),
              IconButton.filledTonal(onPressed: () => Navigator.of(context).pop(), icon: const Icon(Icons.close), tooltip: 'Tutup menu'),
            ]),
          ),
          Divider(color: p.line),
          Flexible(
            child: ListView(padding: const EdgeInsets.fromLTRB(8, 0, 8, 12), shrinkWrap: true, children: [
              for (final e in groups.entries) ...[
                Padding(
                  padding: const EdgeInsets.fromLTRB(12, 14, 12, 4),
                  child: Text(e.key, style: TextStyle(color: p.mute, fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: .3)),
                ),
                for (final m in e.value) _MenuRow(item: m, active: _isActive(path, m.path), parent: parent),
              ],
            ]),
          ),
          Divider(color: p.line),
          Padding(
            padding: const EdgeInsets.all(12),
            child: SizedBox(
              width: double.infinity,
              child: OutlinedButton.icon(
                style: OutlinedButton.styleFrom(foregroundColor: p.danger),
                onPressed: () async {
                  final auth = ref.read(authControllerProvider.notifier);
                  Navigator.of(context).pop();
                  final ok = await hbConfirm(parent, title: 'Keluar dari akun?', message: 'Anda perlu masuk lagi untuk memakai aplikasi.', confirmLabel: 'Keluar', danger: true);
                  if (ok) {
                    await auth.logout();
                    toastInfo('Anda sudah keluar.');
                  }
                },
                icon: const Icon(Icons.logout, size: 18),
                label: const Text('Keluar'),
              ),
            ),
          ),
        ]),
      ),
    );
  }
}

class _MenuRow extends StatelessWidget {
  const _MenuRow({required this.item, required this.active, required this.parent});
  final _MenuItem item;
  final bool active;
  final BuildContext parent;

  @override
  Widget build(BuildContext context) {
    final p = context.hb;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 1),
      child: Material(
        color: active ? p.forest.withValues(alpha: .13) : Colors.transparent,
        borderRadius: BorderRadius.circular(10),
        child: InkWell(
          borderRadius: BorderRadius.circular(10),
          onTap: () {
            Navigator.of(context).pop();
            parent.go(item.path);
          },
          child: Container(
            constraints: const BoxConstraints(minHeight: 48),
            padding: const EdgeInsets.symmetric(horizontal: 12),
            decoration: BoxDecoration(border: Border(left: BorderSide(color: active ? p.trail : Colors.transparent, width: 3))),
            child: Row(children: [
              Icon(item.icon, size: 20, color: active ? p.trail : p.forest),
              const SizedBox(width: 12),
              Expanded(child: Text(item.label, style: TextStyle(fontSize: 14, fontWeight: active ? FontWeight.w800 : FontWeight.w600, color: active ? p.ink : p.mute))),
            ]),
          ),
        ),
      ),
    );
  }
}
