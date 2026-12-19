<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    private function user(array $attr = []): User
    {
        return User::factory()->create($attr + ['email' => 'pendaki@example.com', 'role' => 'user', 'status' => 'active']);
    }

    public function test_link_dikirim_ke_email_terdaftar_dengan_url_frontend(): void
    {
        Notification::fake();
        config(['app.frontend_url' => 'http://localhost:3000']);
        $user = $this->user();

        $this->postJson('/api/v1/auth/forgot-password', ['email' => $user->email])->assertOk();

        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $n) use ($user) {
            $mail = $n->toMail($user);
            $this->assertStringStartsWith('http://localhost:3000/reset-sandi?token=', $mail->actionUrl);
            $this->assertSame('Atur ulang kata sandi HikerBest', $mail->subject);

            return true;
        });
    }

    public function test_email_tidak_terdaftar_mendapat_jawaban_yang_sama(): void
    {
        Notification::fake();
        $res = $this->postJson('/api/v1/auth/forgot-password', ['email' => 'tidak-ada@example.com'])->assertOk();
        $this->assertStringContainsString('Jika email tersebut terdaftar', $res->json('message'));
        Notification::assertNothingSent();
    }

    public function test_akun_nonaktif_tidak_dikirimi_link(): void
    {
        Notification::fake();
        $user = $this->user(['status' => 'inactive']);
        $this->postJson('/api/v1/auth/forgot-password', ['email' => $user->email])->assertOk();
        Notification::assertNothingSent();
    }

    public function test_reset_mengganti_sandi_dan_mencabut_token_login(): void
    {
        Notification::fake();
        $user = $this->user();
        $user->createToken('web');
        $this->postJson('/api/v1/auth/forgot-password', ['email' => $user->email]);

        $token = null;
        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $n) use (&$token) {
            $token = $n->token;

            return true;
        });

        $this->postJson('/api/v1/auth/reset-password', [
            'token' => $token, 'email' => $user->email, 'password' => 'sandiBaru123', 'password_confirmation' => 'sandiBaru123',
        ])->assertOk();

        $user->refresh();
        $this->assertTrue(Hash::check('sandiBaru123', $user->password));
        $this->assertSame(0, $user->tokens()->count());

        // Token sekali pakai: dipakai lagi harus ditolak.
        $this->postJson('/api/v1/auth/reset-password', [
            'token' => $token, 'email' => $user->email, 'password' => 'lainLagi123', 'password_confirmation' => 'lainLagi123',
        ])->assertStatus(422);
    }

    public function test_token_salah_dan_konfirmasi_tidak_cocok_ditolak(): void
    {
        $user = $this->user();
        $this->postJson('/api/v1/auth/reset-password', [
            'token' => 'salah', 'email' => $user->email, 'password' => 'sandiBaru123', 'password_confirmation' => 'sandiBaru123',
        ])->assertStatus(422)->assertJsonValidationErrors('email');

        $this->postJson('/api/v1/auth/reset-password', [
            'token' => 'apa', 'email' => $user->email, 'password' => 'sandiBaru123', 'password_confirmation' => 'beda',
        ])->assertStatus(422)->assertJsonValidationErrors('password');
    }
}
