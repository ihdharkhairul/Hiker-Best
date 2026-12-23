<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Support\Activity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        User::create($request->validated() + ['role' => 'user', 'status' => 'active']);

        return response()->json(['message' => 'Registrasi berhasil! Silakan login.'], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'role' => ['nullable', 'in:user,admin'],
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => 'Email atau password salah.']);
        }
        if ($user->status !== 'active') {
            throw ValidationException::withMessages(['email' => 'Akun Anda tidak aktif. Hubungi admin.']);
        }
        if (($data['role'] ?? 'user') === 'admin' && $user->role !== 'admin') {
            throw ValidationException::withMessages(['email' => 'Anda bukan admin.']);
        }

        $user->forceFill(['last_login_at' => now()])->save();
        Activity::log($request, 'login', 'auth', 'Login berhasil', $user);

        return response()->json([
            'token' => $user->createToken('web')->plainTextToken,
            'user' => (new UserResource($this->withScope($user)))->resolve(),
        ]);
    }

    public function me(Request $request): array
    {
        return (new UserResource($this->withScope($request->user())))->resolve();
    }

    /** Admin: sertakan daftar gunung yang dikelola supaya frontend bisa menampilkan lingkup aksesnya. */
    private function withScope(User $user): User
    {
        return $user->role === 'admin' ? $user->load('managedMountains') : $user;
    }

    public function logout(Request $request): JsonResponse
    {
        Activity::log($request, 'logout', 'auth', 'Logout');
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Berhasil keluar.']);
    }
}