<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class ResetPassword extends Command
{
    protected $signature = 'hikerbest:reset-password {email} {password}';

    protected $description = 'Reset password akun berdasarkan email';

    public function handle(): int
    {
        $user = User::where('email', $this->argument('email'))->first();
        if (! $user) {
            $this->error('Email tidak ditemukan.');

            return self::FAILURE;
        }
        if (strlen($this->argument('password')) < 8) {
            $this->error('Password minimal 8 karakter.');

            return self::FAILURE;
        }

        $user->update(['password' => $this->argument('password'), 'status' => 'active']);
        $this->info("Password {$user->email} ({$user->role}) berhasil diubah.");

        return self::SUCCESS;
    }
}