import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/providers.dart';
import '../../core/theme/hb_palette.dart';

enum NetIssue { none, offline, server }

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

/// Pita peringatan di atas layar bila offline atau server tidak terjangkau.
class ConnectivityBanner extends ConsumerWidget {
  const ConnectivityBanner({super.key, required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final issue = ref.watch(netIssueProvider);
    final p = context.hb;
    final (msg, icon, color) = switch (issue) {
      NetIssue.offline => ('Anda sedang offline. Data bisa tidak terbaru.', Icons.wifi_off_rounded, p.warn),
      NetIssue.server => ('Server tidak dapat dijangkau. Coba lagi nanti.', Icons.cloud_off_rounded, p.danger),
      NetIssue.none => (null, null, p.ok),
    };
    return Column(children: [
      AnimatedSize(
        duration: const Duration(milliseconds: 220),
        child: msg == null
            ? const SizedBox(width: double.infinity)
            : Material(
                color: color,
                child: SafeArea(
                  bottom: false,
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    child: Row(children: [
                      Icon(icon, size: 18, color: Colors.white),
                      const SizedBox(width: 8),
                      Expanded(child: Text(msg, style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w600))),
                    ]),
                  ),
                ),
              ),
      ),
      Expanded(child: child),
    ]);
  }
}
