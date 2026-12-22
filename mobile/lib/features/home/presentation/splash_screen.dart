import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../shared/widgets/logo_mark.dart';
import '../../../shared/widgets/state_views.dart';
import '../../auth/presentation/auth_controller.dart';

class SplashScreen extends ConsumerWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = ref.watch(authControllerProvider);
    if (s.status == AuthStatus.error) {
      return Scaffold(
        body: ErrorState(
          error: Exception(s.error),
          onRetry: () => ref.read(authControllerProvider.notifier).bootstrap(),
        ),
      );
    }
    return const Scaffold(body: Center(child: LogoMark(size: 96)));
  }
}
