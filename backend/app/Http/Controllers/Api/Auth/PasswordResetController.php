<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\Activity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use Throwable;

/**
 * Lupa kata sandi lewat email (Laravel password broker + tabel password_reset_tokens bawaan).
 * Link di email mengarah ke halaman frontend /reset-sandi (lihat AppServiceProvider).
 */
class PasswordResetController extends Controller
{
    /** Kirim link reset. Jawaban selalu sama agar tidak bisa dipakai menebak email yang terdaftar. */
    public function forgot(Request $request): JsonResponse
    {
        $data = $request->validate(
            ['email' => ['required', 'email']],
            ['email.required' => 'Email wajib diisi.', 'email.email' => 'Format email tidak valid.'],
        );

        $user = User::where('email', $data['email'])->first();
        if ($user && $user->status === 'active') {
            try {
                Password::sendResetLink(['email' => $data['email']]);
            } catch (Throwable $e) {
                Log::error('Gagal mengirim email reset kata sandi', ['error' => $e->getMessage()]);

                return response()->json(['message' => 'Email belum bisa dikirim saat ini. Coba lagi beberapa saat lagi atau hubungi admin.'], 503);
            }
        }

        return response()->json([
            'message' => 'Jika email tersebut terdaftar, link untuk mengatur ulang kata sandi sudah kami kirim. Periksa kotak masuk atau folder spam.',
        ]);
    }

    /** Atur kata sandi baru memakai token dari email. Semua sesi login lama dicabut. */
    public function reset(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'password.required' => 'Kata sandi baru wajib diisi.',
            'password.min' => 'Kata sandi minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
        ]);

        $status = Password::reset($data, function (User $user, string $password) use ($request) {
            $user->forceFill(['password' => $password])->save();
            $user->tokens()->delete();
            Activity::log($request, 'reset_password', 'auth', 'Kata sandi diatur ulang lewat email', $user);
        });

        if ($status !== Password::PASSWORD_RESET) {
            $msg = match ($status) {
                Password::INVALID_TOKEN => 'Link reset sudah kedaluwarsa atau sudah pernah dipakai. Minta link baru.',
                Password::RESET_THROTTLED => 'Terlalu sering mencoba. Tunggu sebentar lalu coba lagi.',
                default => 'Link reset tidak valid. Minta link baru.',
            };
            throw ValidationException::withMessages(['email' => $msg]);
        }

        return response()->json(['message' => 'Kata sandi berhasil diubah. Silakan masuk dengan kata sandi baru.']);
    }
}
