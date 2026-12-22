import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/api_exception.dart';
import '../../../core/network/providers.dart';
import '../data/auth_repository.dart';
import '../data/hb_user.dart';

enum AuthStatus { loading, signedIn, signedOut, error }

class AuthState {
  const AuthState(this.status, {this.user, this.error});
  final AuthStatus status;
  final HbUser? user;
  final String? error;
}

class AuthController extends Notifier<AuthState> {
  AuthRepository get _repo => ref.read(authRepositoryProvider);

  @override
  AuthState build() {
    // 401 dari endpoint mana pun (token kedaluwarsa / akun nonaktif) = keluar otomatis.
    ref.read(apiClientProvider).onUnauthorized = () => state = const AuthState(AuthStatus.signedOut);
    Future.microtask(bootstrap);
    return const AuthState(AuthStatus.loading);
  }

  Future<void> bootstrap() async {
    state = const AuthState(AuthStatus.loading);
    try {
      final u = await _repo.restore();
      state = u == null ? const AuthState(AuthStatus.signedOut) : AuthState(AuthStatus.signedIn, user: u);
    } on ApiException catch (e) {
      state = e.kind == ApiErrorKind.unauthorized
          ? const AuthState(AuthStatus.signedOut)
          : AuthState(AuthStatus.error, error: e.message);
    }
  }

  Future<void> login(String email, String password) async {
    final u = await _repo.login(email.trim(), password);
    state = AuthState(AuthStatus.signedIn, user: u);
  }

  Future<void> logout() async {
    await _repo.logout();
    state = const AuthState(AuthStatus.signedOut);
  }

  void setUser(HbUser u) => state = AuthState(AuthStatus.signedIn, user: u);
}

final authControllerProvider = NotifierProvider<AuthController, AuthState>(AuthController.new);
