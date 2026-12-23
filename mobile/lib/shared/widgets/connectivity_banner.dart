import 'dart:async';
import 'dart:ui';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/providers.dart';
import '../../core/theme/hb_palette.dart';
import 'hb_feedback.dart';

enum NetIssue { none, offline, server }

/// Naik setiap kali pengguna menekan "Muat ulang": ProviderScope dibangun ulang sehingga semua data dimuat lagi.
final appReloadKey = ValueNotifier<int>(0);

/// Gabungan status perangkat (connectivity_plus) dan hasil request terakhir (server gagal).
class NetIssueNotifier extends Notifier<NetIssue> {
  bool _deviceOffline = false;
  bool _serverBad = false;

  @override
  NetIssue build() {
    final sub = Connectivity().onConnectivityChanged.listen((r) {
      _deviceOffline = r.isEmpty || r.every((e) => e == ConnectivityResult.none);
      _emit();
    });
    final sub2 = ref.read(apiClientProvider).reachability.listen((ok) {
      _serverBad = !ok;
      _emit();
    });
    ref.onDispose(() {
      sub.cancel();
      sub2.cancel();
    });
    return NetIssue.none;
  }

  void _emit() => state = _deviceOffline ? NetIssue.offline : (_serverBad ? NetIssue.server : NetIssue.none);
}

final netIssueProvider = NotifierProvider<NetIssueNotifier, NetIssue>(NetIssueNotifier.new);

/// Indikator jaringan seperti NetworkStatus di web: garis memuat di atas layar, kapsul "Memuat data...",
/// serta alert offline / server bermasalah / koneksi pulih di bawah.
class ConnectivityBanner extends ConsumerStatefulWidget {
  const ConnectivityBanner({super.key, required this.child});
  final Widget child;

  @override
  ConsumerState<ConnectivityBanner> createState() => _ConnectivityBannerState();
}

class _ConnectivityBannerState extends ConsumerState<ConnectivityBanner> {
  bool _slow = false;
  Timer? _slowTimer;
  NetIssue _prev = NetIssue.none;
  bool _back = false;
  bool _dismissed = false;
  Timer? _backTimer;
  late final ValueNotifier<int> _pending = ref.read(apiClientProvider).pending;

  @override
  void initState() {
    super.initState();
    _pending.addListener(_onPending);
  }

  @override
  void dispose() {
    _pending.removeListener(_onPending);
    _slowTimer?.cancel();
    _backTimer?.cancel();
    super.dispose();
  }

  void _onPending() {
    _slowTimer?.cancel();
    if (_pending.value > 0) {
      // Kapsul baru muncul bila request lebih dari 0,7 detik, supaya tidak berkedip di jaringan cepat.
      _slowTimer = Timer(const Duration(milliseconds: 700), () {
        if (mounted) setState(() => _slow = true);
      });
    } else if (_slow) {
      setState(() => _slow = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final issue = ref.watch(netIssueProvider);
    if (issue != _prev) {
      final wasBad = _prev != NetIssue.none;
      _prev = issue;
      _dismissed = false;
      if (issue == NetIssue.none && wasBad) {
        _back = true;
        _backTimer?.cancel();
        _backTimer = Timer(const Duration(milliseconds: 3200), () {
          if (mounted) setState(() => _back = false);
        });
      } else {
        _back = false;
      }
    }
    final p = context.hb;
    final top = MediaQuery.of(context).padding.top;
    final bottom = MediaQuery.of(context).padding.bottom;
    final kind = issue != NetIssue.none ? issue : (_back ? NetIssue.none : null);
    final showAlert = kind != null && !_dismissed;

    return Material(type: MaterialType.transparency, child: Stack(children: [
      Positioned.fill(child: widget.child),
      // Garis memuat 3 px di tepi atas.
      Positioned(
        top: 0, left: 0, right: 0, height: 3,
        child: IgnorePointer(
          child: ValueListenableBuilder<int>(
            valueListenable: _pending,
            builder: (_, n, _) => AnimatedOpacity(
              opacity: n > 0 ? 1 : 0, duration: const Duration(milliseconds: 300),
              child: const _SlidingBar(),
            ),
          ),
        ),
      ),
      // Kapsul "Memuat data...".
      Positioned(
        top: top + 14, left: 0, right: 0,
        child: IgnorePointer(
          child: Center(
            child: AnimatedSwitcher(
              duration: const Duration(milliseconds: 260),
              transitionBuilder: (c, a) => FadeTransition(opacity: a, child: ScaleTransition(scale: Tween(begin: .92, end: 1.0).animate(a), child: c)),
              child: _slow
                  ? ClipRRect(
                      key: const ValueKey('pill'),
                      borderRadius: BorderRadius.circular(999),
                      child: BackdropFilter(
                        filter: ImageFilter.blur(sigmaX: 16, sigmaY: 16),
                        child: Container(
                          height: 40,
                          padding: const EdgeInsets.fromLTRB(10, 0, 18, 0),
                          decoration: BoxDecoration(
                            color: p.surface.withValues(alpha: .8), borderRadius: BorderRadius.circular(999),
                            border: Border.all(color: Colors.white.withValues(alpha: p.isDark ? .14 : .85)),
                            boxShadow: [BoxShadow(color: const Color(0xFF0F281C).withValues(alpha: .35), blurRadius: 30, offset: const Offset(0, 12), spreadRadius: -12)],
                          ),
                          child: Row(mainAxisSize: MainAxisSize.min, children: [
                            const _GradientSpinner(),
                            const SizedBox(width: 9),
                            DefaultTextStyle(
                              style: TextStyle(color: p.ink, fontWeight: FontWeight.w700, fontSize: 13, fontFamily: 'Outfit'),
                              child: const Text('Memuat data...'),
                            ),
                          ]),
                        ),
                      ),
                    )
                  : const SizedBox.shrink(key: ValueKey('none')),
            ),
          ),
        ),
      ),
      // Alert offline / server / pulih.
      Positioned(
        left: 0, right: 0, bottom: bottom + 104,
        child: Center(
          child: AnimatedSwitcher(
            duration: const Duration(milliseconds: 350),
            switchInCurve: const Cubic(.22, 1, .36, 1),
            transitionBuilder: (c, a) => FadeTransition(
              opacity: a,
              child: SlideTransition(position: Tween(begin: const Offset(0, .5), end: Offset.zero).animate(a), child: c),
            ),
            child: showAlert
                ? _NetAlert(
                    key: ValueKey(kind),
                    kind: kind,
                    onReload: () => appReloadKey.value++,
                    onClose: () => setState(() => _dismissed = true),
                  )
                : const SizedBox.shrink(key: ValueKey('noalert')),
          ),
        ),
      ),
      const ToastHost(),
    ]));
  }
}

class _SlidingBar extends StatefulWidget {
  const _SlidingBar();
  @override
  State<_SlidingBar> createState() => _SlidingBarState();
}

class _SlidingBarState extends State<_SlidingBar> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1100))..repeat();
  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => LayoutBuilder(
        builder: (_, cs) => AnimatedBuilder(
          animation: _c,
          builder: (_, _) {
            final w = cs.maxWidth * .4;
            final x = -w + (_c.value * (cs.maxWidth + w * 2));
            return Stack(children: [
              Positioned(
                left: x, width: w, top: 0, bottom: 0,
                child: const DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(colors: [Color(0x0010B981), Color(0xFF10B981), Color(0xFF38BDF8), Color(0xFFA78BFA), Color(0x00A78BFA)]),
                    boxShadow: [BoxShadow(color: Color(0xB338BDF8), blurRadius: 12)],
                  ),
                ),
              ),
            ]);
          },
        ),
      );
}

class _GradientSpinner extends StatefulWidget {
  const _GradientSpinner();
  @override
  State<_GradientSpinner> createState() => _GradientSpinnerState();
}

class _GradientSpinnerState extends State<_GradientSpinner> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 800))..repeat();
  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => RotationTransition(
        turns: _c,
        child: SizedBox(
          width: 22, height: 22,
          child: ShaderMask(
            shaderCallback: (r) => const SweepGradient(colors: [Color(0x0010B981), Color(0xFF10B981), Color(0xFF38BDF8), Color(0xFFA78BFA)]).createShader(r),
            child: const CircularProgressIndicator(strokeWidth: 3, value: .82, color: Colors.white),
          ),
        ),
      );
}

class _NetAlert extends StatelessWidget {
  const _NetAlert({super.key, required this.kind, required this.onReload, required this.onClose});
  final NetIssue? kind;
  final VoidCallback onReload, onClose;

  @override
  Widget build(BuildContext context) {
    final (icon, title, text, colors, canReload) = switch (kind) {
      NetIssue.offline => (Icons.wifi_off_rounded, 'Kamu sedang offline', 'Periksa Wi-Fi atau data seluler. Setelah tersambung, tekan Muat ulang.',
          [const Color(0xF0B91C1C), const Color(0xEBC2410C)], true),
      NetIssue.server => (Icons.cloud_off_rounded, 'Server tidak bisa dihubungi', 'Jaringan lambat atau server sedang gangguan. Coba lagi sebentar lagi.',
          [const Color(0xF0924009), const Color(0xEBB45309)], true),
      _ => (Icons.check_circle_outline, 'Koneksi pulih', 'Kamu kembali online.', [const Color(0xF0047857), const Color(0xEB0E7490)], false),
    };
    return ConstrainedBox(
      constraints: const BoxConstraints(maxWidth: 460),
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 14),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(20),
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 14, sigmaY: 14),
            child: Container(
              padding: const EdgeInsets.fromLTRB(14, 12, 6, 12),
              decoration: BoxDecoration(
                gradient: LinearGradient(colors: colors), borderRadius: BorderRadius.circular(20),
                border: Border.all(color: Colors.white.withValues(alpha: .35)),
                boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: .45), blurRadius: 40, offset: const Offset(0, 18), spreadRadius: -14)],
              ),
              child: Row(children: [
                Container(
                  width: 40, height: 40,
                  decoration: BoxDecoration(color: Colors.white.withValues(alpha: .18), borderRadius: BorderRadius.circular(14)),
                  child: Icon(icon, color: Colors.white, size: 22),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                    Text(title, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 14)),
                    const SizedBox(height: 2),
                    Text(text, style: TextStyle(color: Colors.white.withValues(alpha: .9), fontSize: 12, height: 1.35)),
                  ]),
                ),
                if (canReload)
                  Padding(
                    padding: const EdgeInsets.only(left: 6),
                    child: Material(
                      color: Colors.white, borderRadius: BorderRadius.circular(14),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(14), onTap: onReload,
                        child: const Padding(
                          padding: EdgeInsets.symmetric(horizontal: 12, vertical: 12),
                          child: Row(mainAxisSize: MainAxisSize.min, children: [
                            Icon(Icons.refresh, size: 18, color: Color(0xFF7C2D12)),
                            SizedBox(width: 4),
                            Text('Muat ulang', style: TextStyle(color: Color(0xFF7C2D12), fontWeight: FontWeight.w800, fontSize: 12)),
                          ]),
                        ),
                      ),
                    ),
                  ),
                Semantics(button: true, label: 'Tutup pemberitahuan koneksi', child: IconButton(onPressed: onClose, icon: const Icon(Icons.close, color: Colors.white, size: 18))),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}
