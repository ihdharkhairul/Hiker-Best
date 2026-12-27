import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../features/auth/presentation/auth_controller.dart';
import '../../features/auth/presentation/forgot_screen.dart';
import '../../features/auth/presentation/login_screen.dart';
import '../../features/auth/presentation/register_screen.dart';
import '../../features/auth/presentation/reset_screen.dart';
import '../../features/home/presentation/splash_screen.dart';
import '../../features/profile/presentation/change_password_screen.dart';
import '../../features/profile/presentation/edit_profile_screen.dart';
import '../../features/profile/presentation/profile_screen.dart';
import '../../features/checklist/presentation/checklist_screen.dart';
import '../../features/destinations/presentation/destination_detail_screen.dart';
import '../../features/destinations/presentation/destinations_screen.dart';
import '../../features/equipment/presentation/equipment_screen.dart';
import '../../features/weather/presentation/weather_detail_screen.dart';
import '../../features/weather/presentation/weather_screen.dart';
import '../../features/booking/presentation/booking_detail_screen.dart';
import '../../features/booking/presentation/booking_list_screen.dart';
import '../../features/booking/presentation/booking_wizard_screen.dart';
import '../../features/certificates/presentation/certificates_screen.dart';
import '../../features/history/presentation/history_screen.dart';
import '../../features/proof/presentation/proof_upload_screen.dart';
import '../../features/rewards/presentation/reward_screen.dart';
import '../../features/home/presentation/home_screen.dart';
import '../../features/map/presentation/mountain_map_screen.dart';
import '../../features/map/presentation/offline_maps_screen.dart';
import '../../features/profile/presentation/terms_screen.dart';
import '../../features/reviews/presentation/my_reviews_screen.dart';
import '../../features/tips/presentation/tips_screen.dart';
import 'panel_shell.dart';

const _publicPaths = {'/login', '/registrasi', '/lupa-sandi', '/reset-sandi'};

final routerProvider = Provider<GoRouter>((ref) {
  final refresh = ValueNotifier<int>(0);
  ref.listen(authControllerProvider, (_, _) => refresh.value++);
  ref.onDispose(refresh.dispose);

  return GoRouter(
    initialLocation: '/splash',
    refreshListenable: Listenable.merge([refresh, introDone]),
    redirect: (context, state) {
      final status = ref.read(authControllerProvider).status;
      final loc = state.uri.path;
      // Pembuka dulu: tahan di /splash sampai animasi selesai, lalu aturan masuk/keluar di bawah berlaku.
      if (!introDone.value) return loc == '/splash' ? null : '/splash';
      if (status == AuthStatus.loading || status == AuthStatus.error) return loc == '/splash' ? null : '/splash';
      if (status == AuthStatus.signedOut) return _publicPaths.contains(loc) ? null : '/login';
      // signedIn
      if (loc == '/splash' || _publicPaths.contains(loc)) return '/beranda';
      return null;
    },
    routes: [
      GoRoute(path: '/splash', builder: (_, _) => const SplashScreen()),
      GoRoute(path: '/login', pageBuilder: (_, s) => _authPg(s, const LoginScreen(), -1)),
      GoRoute(path: '/registrasi', pageBuilder: (_, s) => _authPg(s, const RegisterScreen(), 1)),
      GoRoute(path: '/lupa-sandi', builder: (_, _) => const ForgotScreen()),
      GoRoute(path: '/reset-sandi', builder: (_, s) => ResetScreen(email: s.uri.queryParameters['email'])),
      ShellRoute(
        builder: (_, _, child) => PanelShell(child: child),
        routes: [
          GoRoute(path: '/beranda', pageBuilder: (_, s) => _pg(s, const HomeScreen())),
          GoRoute(path: '/pesan', pageBuilder: (_, s) => _pg(s, BookingWizardScreen(presetSlug: s.uri.queryParameters['gunung']))),
          GoRoute(path: '/destinasi', pageBuilder: (_, s) => _pg(s, const DestinationsScreen()), routes: [
            GoRoute(path: ':slug', pageBuilder: (_, s) => _pg(s, DestinationDetailScreen(slug: s.pathParameters['slug']!))),
          ]),
          GoRoute(path: '/booking', pageBuilder: (_, s) => _pg(s, const BookingListScreen()), routes: [
            GoRoute(path: ':id', pageBuilder: (_, s) => _pg(s, BookingDetailScreen(id: int.parse(s.pathParameters['id']!))), routes: [
              GoRoute(path: 'bukti', pageBuilder: (_, s) => _pg(s, ProofUploadScreen(bookingId: int.parse(s.pathParameters['id']!)))),
            ]),
          ]),
          GoRoute(path: '/persiapan', redirect: (_, s) => s.uri.path == '/persiapan' ? '/persiapan/cuaca' : null, routes: [
            GoRoute(path: 'cuaca', pageBuilder: (_, s) => _pg(s, const WeatherScreen()), routes: [
              GoRoute(path: ':slug', pageBuilder: (_, s) => _pg(s, WeatherDetailScreen(slug: s.pathParameters['slug']!))),
            ]),
            GoRoute(path: 'peta', pageBuilder: (_, s) => _pg(s, const MountainMapScreen())),
            GoRoute(path: 'peta-offline', pageBuilder: (_, s) => _pg(s, const OfflineMapsScreen())),
            GoRoute(path: 'tips', pageBuilder: (_, s) => _pg(s, const TipsScreen()), routes: [
              GoRoute(path: ':slug', pageBuilder: (_, s) => _pg(s, TipDetailScreen(slug: s.pathParameters['slug']!))),
            ]),
            GoRoute(path: 'checklist', pageBuilder: (_, s) => _pg(s, const ChecklistScreen())),
            GoRoute(path: 'peralatan', pageBuilder: (_, s) => _pg(s, const EquipmentScreen())),
          ]),
          GoRoute(path: '/akun', pageBuilder: (_, s) => _pg(s, const ProfileScreen()), routes: [
            GoRoute(path: 'profil', pageBuilder: (_, s) => _pg(s, const EditProfileScreen())),
            GoRoute(path: 'sandi', pageBuilder: (_, s) => _pg(s, const ChangePasswordScreen())),
            GoRoute(path: 'riwayat', pageBuilder: (_, s) => _pg(s, const HistoryScreen())),
            GoRoute(path: 'sertifikat', pageBuilder: (_, s) => _pg(s, const CertificatesScreen()), routes: [
              GoRoute(path: ':id', pageBuilder: (_, s) => _pg(s, CertificateDetailScreen(id: int.parse(s.pathParameters['id']!)))),
            ]),
            GoRoute(path: 'ulasan', pageBuilder: (_, s) => _pg(s, const MyReviewsScreen())),
            GoRoute(path: 'syarat', pageBuilder: (_, s) => _pg(s, const TermsScreen())),
            GoRoute(path: 'reward', pageBuilder: (_, s) => _pg(s, const RewardScreen())),
          ]),
        ],
      ),
    ],
  );
});

/// Transisi halaman seperti template.tsx di web: fade + geser vertikal 8 px, 220 ms.
/// Peralihan Masuk ↔ Daftar: halaman baru bergeser masuk dari sisi tab-nya sambil memudar; yang lama memudar keluar.
CustomTransitionPage<void> _authPg(GoRouterState s, Widget child, double dir) => CustomTransitionPage<void>(
      key: s.pageKey,
      child: child,
      transitionDuration: const Duration(milliseconds: 320),
      reverseTransitionDuration: const Duration(milliseconds: 220),
      transitionsBuilder: (context, a, sa, c) {
        if (MediaQuery.of(context).disableAnimations) return c;
        final curve = CurvedAnimation(parent: a, curve: const Cubic(.22, 1, .36, 1));
        return FadeTransition(
          opacity: Tween<double>(begin: 0, end: 1).animate(curve),
          child: FadeTransition(
            opacity: Tween<double>(begin: 1, end: 0).animate(sa),
            child: SlideTransition(position: Tween<Offset>(begin: Offset(0.18 * dir, 0), end: Offset.zero).animate(curve), child: c),
          ),
        );
      },
    );

CustomTransitionPage<void> _pg(GoRouterState s, Widget child) => CustomTransitionPage<void>(
      key: s.pageKey,
      child: child,
      transitionDuration: const Duration(milliseconds: 260),
      reverseTransitionDuration: const Duration(milliseconds: 180),
      transitionsBuilder: (_, a, _, c) {
        final curve = CurvedAnimation(parent: a, curve: const Cubic(.22, 1, .36, 1));
        return FadeTransition(
          opacity: curve,
          child: SlideTransition(position: Tween(begin: const Offset(0, .012), end: Offset.zero).animate(curve), child: c),
        );
      },
    );
