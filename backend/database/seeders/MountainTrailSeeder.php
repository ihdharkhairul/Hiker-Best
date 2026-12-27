<?php

namespace Database\Seeders;

use App\Models\Mountain;
use Illuminate\Database\Seeder;

/**
 * Nama jalur/basecamp pendakian, dikumpulkan dari pemberitaan dan situs pendakian
 * (detik Jabar, Koran Jakarta, Republika, Gunung Bagging, Wikipedia, dll.).
 * Hanya mengisi gunung yang kolom jalurnya masih kosong, jadi aman dijalankan ulang
 * dan tidak menimpa isian admin.
 *
 * Gunung Putri (Lembang) dan Gunung Bangkok (slug bentaraja) sengaja tidak diisi:
 * sumbernya belum cukup jelas. Isi lewat panel admin bila sudah ada datanya.
 * Status buka/tutup jalur sering berubah: pendaki wajib mengecek ke pengelola.
 * Jalankan: php artisan db:seed --class=MountainTrailSeeder
 */
class MountainTrailSeeder extends Seeder
{
    public function run(): void
    {
        $trails = [
            'ciremai' => ['Palutungan', 'Linggarjati', 'Apuy', 'Linggasana', 'Trisakti Sadarehe'],
            'papandayan' => ['Camp David (Cisurupan)', 'Pangalengan'],
            'cikuray' => ['Pemancar (Cilawu)', 'Tapak Geurot (Cigedug)', 'Bayongbong', 'Cikajang (Olan)', 'Kebonsatu'],
            'gede-pangrango' => ['Cibodas', 'Gunung Putri', 'Selabintana'],
            'manglayang' => ['Baru Beureum (Sindangsari)'],
            'galunggung' => ['Tangga Kawah Galunggung'],
            'burangrang' => ['Legok Haji', 'Pos Komando', 'Pangheotan'],
            'puntang' => ['Basecamp Puntang (Cimaung)', 'Basecamp PGPI (Banjaran)'],
            'malabar' => ['Cinyiruan', 'Curug Panganten'],
            'salak' => ['Cidahu', 'Pasir Reungit', 'Curug Nangka', 'Ajisaka', 'Cimelati'],
        ];

        foreach ($trails as $slug => $list) {
            $m = Mountain::where('slug', $slug)->first();
            if ($m && empty($m->trails)) {
                $m->trails = $list;
                $m->save();
            }
        }
    }
}
