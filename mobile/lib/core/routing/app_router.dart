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
import '../../features/home/presentation/prepare_screen.dart';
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
import 'main_shell.dart';

const _publicPaths = {'/login', '/registrasi', '/lupa-sandi', '/reset-sandi'};

final routerProvider = Provider<GoRouter>((ref) {
  final refresh = ValueNotifier<int>(0);
  ref.listen(authControllerProvider, (_, _) => refresh.value++);
  ref.onDispose(refresh.dispose);

  return GoRouter(
    initialLocation: '/splash',
    refreshListenable: refresh,
    redirect: (context, state) {
      final status = ref.read(authControllerProvider).status;
      final loc = state.uri.path;
      if (status == AuthStatus.loading || status == AuthStatus.error) return loc == '/splash' ? null : '/splash';
      if (status == AuthStatus.signedOut) return _publicPaths.contains(loc) ? null : '/login';
      // signedIn
      if (loc == '/splash' || _publicPaths.contains(loc)) return '/beranda';
      return null;
    },
    routes: [
      GoRoute(path: '/splash', builder: (_, _) => const SplashScreen()),
      GoRoute(path: '/login', builder: (_, _) => const LoginScreen()),
      GoRoute(path: '/registrasi', builder: (_, _) => const RegisterScreen()),
      GoRoute(path: '/lupa-sandi', builder: (_, _) => const ForgotScreen()),
      GoRoute(path: '/reset-sandi', builder: (_, s) => ResetScreen(email: s.uri.queryParameters['email'])),
      GoRoute(path: '/pesan', builder: (_, s) => BookingWizardScreen(presetSlug: s.uri.queryParameters['gunung'])),
      GoRoute(path: '/akun/profil', builder: (_, _) => const EditProfileScreen()),
      GoRoute(path: '/akun/sandi', builder: (_, _) => const ChangePasswordScreen()),
      StatefulShellRoute.indexedStack(
        builder: (_, _, shell) => MainShell(shell: shell),
        branches: [
          StatefulShellBranch(routes: [
            GoRoute(path: '/beranda', builder: (_, _) => const HomeScreen()),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(path: '/destinasi', builder: (_, _) => const DestinationsScreen(), routes: [
              GoRoute(path: ':slug', builder: (_, s) => DestinationDetailScreen(slug: s.pathParameters['slug']!)),
            ]),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(path: '/booking', builder: (_, _) => const BookingListScreen(), routes: [
              GoRoute(path: ':id', builder: (_, s) => BookingDetailScreen(id: int.parse(s.pathParameters['id']!)), routes: [
                GoRoute(path: 'bukti', builder: (_, s) => ProofUploadScreen(bookingId: int.parse(s.pathParameters['id']!))),
              ]),
            ]),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(path: '/persiapan', builder: (_, _) => const PrepareScreen(), routes: [
              GoRoute(path: 'cuaca', builder: (_, _) => const WeatherScreen(), routes: [
                GoRoute(path: ':slug', builder: (_, s) => WeatherDetailScreen(slug: s.pathParameters['slug']!)),
              ]),
              GoRoute(path: 'peta', builder: (_, _) => const MountainMapScreen()),
              GoRoute(path: 'peta-offline', builder: (_, _) => const OfflineMapsScreen()),
              GoRoute(path: 'tips', builder: (_, _) => const TipsScreen(), routes: [
                GoRoute(path: ':slug', builder: (_, s) => TipDetailScreen(slug: s.pathParameters['slug']!)),
              ]),
              GoRoute(path: 'checklist', builder: (_, _) => const ChecklistScreen()),
              GoRoute(path: 'peralatan', builder: (_, _) => const EquipmentScreen()),
            ]),
          ]),
          StatefulShellBranch(routes: [
            GoRoute(path: '/akun', builder: (_, _) => const ProfileScreen(), routes: [
              GoRoute(path: 'riwayat', builder: (_, _) => const HistoryScreen()),
              GoRoute(path: 'sertifikat', builder: (_, _) => const CertificatesScreen(), routes: [
                GoRoute(path: ':id', builder: (_, s) => CertificateDetailScreen(id: int.parse(s.pathParameters['id']!))),
              ]),
              GoRoute(path: 'ulasan', builder: (_, _) => const MyReviewsScreen()),
              GoRoute(path: 'syarat', builder: (_, _) => const TermsScreen()),
              GoRoute(path: 'reward', builder: (_, _) => const RewardScreen()),
            ]),
          ]),
        ],
      ),
    ],
  );
});
