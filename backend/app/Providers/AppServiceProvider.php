<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Link reset kata sandi mengarah ke halaman frontend (Next.js), bukan ke route web Laravel.
        ResetPassword::createUrlUsing(fn ($user, string $token) => rtrim((string) config('app.frontend_url'), '/')
            .'/reset-sandi?token='.urlencode($token).'&email='.urlencode($user->email));

        // Isi email reset dalam bahasa Indonesia.
        ResetPassword::toMailUsing(function ($user, string $token) {
            $url = rtrim((string) config('app.frontend_url'), '/')
                .'/reset-sandi?token='.urlencode($token).'&email='.urlencode($user->email);
            $menit = (int) config('auth.passwords.'.config('auth.defaults.passwords').'.expire', 60);

            return (new MailMessage)
                ->subject('Atur ulang kata sandi HikerBest')
                ->greeting('Halo, '.$user->name.'!')
                ->line('Kami menerima permintaan untuk mengatur ulang kata sandi akun HikerBest Anda.')
                ->action('Atur Ulang Kata Sandi', $url)
                ->line("Link ini berlaku selama {$menit} menit dan hanya bisa dipakai sekali.")
                ->line('Jika Anda tidak meminta reset kata sandi, abaikan email ini. Kata sandi Anda tidak akan berubah.')
                ->salutation('Salam, Tim HikerBest');
        });
    }
}
