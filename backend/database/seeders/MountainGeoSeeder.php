<?php

namespace Database\Seeders;

use App\Models\Mountain;
use Illuminate\Database\Seeder;

/**
 * Koordinat puncak/area gunung HikerBest (perkiraan, boleh dikoreksi lewat panel admin).
 * Jalankan: php artisan db:seed --class=MountainGeoSeeder
 * Kode BMKG (bmkg_adm4) sengaja tidak diisi di sini: isi dengan kode desa terdekat basecamp,
 * supaya prakiraan sesuai lokasi yang benar.
 */
class MountainGeoSeeder extends Seeder
{
    public function run(): void
    {
        $geo = [
            'ciremai' => [-6.8920, 108.4000],
            'papandayan' => [-7.3194, 107.7306],
            'cikuray' => [-7.3253, 107.8664],
            'gede-pangrango' => [-6.7869, 106.9808],
            'manglayang' => [-6.9000, 107.7250],
            'galunggung' => [-7.2500, 108.0583],
            'burangrang' => [-6.7611, 107.5850],
            'puntang' => [-7.1478, 107.5694],
            'malabar' => [-7.1331, 107.6558],
            'salak' => [-6.7167, 106.7333],
            'putri' => [-6.7850, 107.6500],
            'bentaraja' => [-6.5600, 107.3600],
        ];

        foreach ($geo as $slug => [$lat, $lng]) {
            Mountain::where('slug', $slug)->whereNull('latitude')->update(['latitude' => $lat, 'longitude' => $lng]);
        }
    }
}