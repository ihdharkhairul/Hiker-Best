<?php

namespace Tests\Unit;

use App\Services\BmkgService;
use Tests\TestCase;

class WeatherSafetyTest extends TestCase
{
    private function level(array $slot): string
    {
        return app(BmkgService::class)->assess($slot)['level'];
    }

    public function test_hujan_lebat_dengan_kode_65_dinilai_bahaya(): void
    {
        $this->assertSame('bahaya', $this->level(['code' => 65, 'condition' => 'Hujan Lebat', 'rain_mm' => 0, 'wind_speed' => 3]));
    }

    public function test_teks_hujan_lebat_dinilai_bahaya_walau_kode_tidak_dikenal(): void
    {
        $this->assertSame('bahaya', $this->level(['code' => 99 - 40, 'condition' => 'Hujan Lebat']));
    }

    public function test_hujan_petir_bahaya_dan_cerah_aman(): void
    {
        $this->assertSame('bahaya', $this->level(['code' => 95, 'condition' => 'Hujan Petir']));
        $this->assertSame('aman', $this->level(['code' => 1, 'condition' => 'Cerah Berawan', 'rain_mm' => 0, 'wind_speed' => 5]));
    }
}
