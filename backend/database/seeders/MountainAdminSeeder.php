<?php

namespace Database\Seeders;

use App\Models\Mountain;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Membuat satu akun Admin Gunung untuk setiap gunung: admin<namagunung>@hikerbest.id
 * (contoh: Gunung Cikuray -> admincikuray@hikerbest.id).
 *
 * - Kata sandi awal (sama untuk semua) dibaca dari .env: ADMIN_DEFAULT_PASSWORD. Tidak ditulis di kode.
 * - Aman dijalankan berulang: akun yang sudah ada tidak diubah sandinya, hanya dipastikan terhubung ke gunungnya.
 * - Jalankan: php artisan db:seed --class=MountainAdminSeeder
 */
class MountainAdminSeeder extends Seeder
{
    public function run(): void
    {
        $password = (string) config('app.admin_default_password');
        if ($password === '') {
            $this->command?->error('ADMIN_DEFAULT_PASSWORD belum diisi di .env, seeder dibatalkan.');

            return;
        }

        $made = 0;
        foreach (Mountain::orderBy('name')->get() as $mountain) {
            $key = Str::of($mountain->name)->lower()->replaceFirst('gunung ', '')->replaceMatches('/[^a-z0-9]/', '')->limit(40, '')->toString();
            $email = "admin{$key}@hikerbest.id";

            $admin = User::where('email', $email)->first();
            if (! $admin) {
                $admin = new User(['name' => "Admin {$mountain->name}", 'email' => $email, 'password' => $password]);
                $admin->forceFill(['username' => "admin{$key}", 'role' => 'admin', 'is_super_admin' => false, 'status' => 'active'])->save();
                $made++;
            }
            $admin->managedMountains()->syncWithoutDetaching([$mountain->id]);
            $this->command?->line("  {$email}  ->  {$mountain->name}");
        }

        $this->command?->info("Selesai: {$made} akun Admin Gunung baru dibuat.");
    }
}
