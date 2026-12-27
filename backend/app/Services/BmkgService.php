<?php

namespace App\Services;

use App\Models\Mountain;
use App\Models\WeatherRecord;
use Carbon\Carbon;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Prakiraan cuaca resmi BMKG (https://data.bmkg.go.id/prakiraan-cuaca): per desa/kelurahan (adm4),
 * 3 hari x 8 slot per 3 jam. BMKG mewajibkan pencantuman sumber data di aplikasi.
 */
class BmkgService
{
    private const ENDPOINT = 'https://api.bmkg.go.id/publik/prakiraan-cuaca';

    private const FRESH_MINUTES = 30;

    private const STALE_HOURS = 12;

    /** Cuaca satu gunung: BMKG -> BMKG (cache lama) -> catatan manual admin -> kosong. */
    public function forMountain(Mountain $mountain): array
    {
        $base = [
            'mountain' => ['id' => $mountain->id, 'name' => $mountain->name, 'slug' => $mountain->slug, 'altitude' => $mountain->altitude],
            'attribution' => 'Sumber data: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)',
        ];

        $code = $mountain->bmkg_adm4;
        if ($code && ($data = $this->fetch($code))) {
            $current = $this->nearestSlot($data['days']);
            $area = $data['area'];
            $place = trim(($area['desa'] ?? '').', '.($area['kecamatan'] ?? ''), ', ');

            return $base + [
                'source' => 'bmkg',
                'stale' => $data['stale'] ?? false,
                'area' => $area,
                'note' => "Prakiraan BMKG untuk kawasan sekitar {$mountain->name}".($place ? " ({$place})" : '').'. Kondisi di puncak biasanya lebih dingin dan berangin.',
                'current' => $current ? $current + ['safety' => $this->assess($current)] : null,
                'forecast' => $this->daily($data['days']),
                'updated_at' => $data['analysis_date'] ?? null,
            ];
        }

        $manual = WeatherRecord::where('mountain_id', $mountain->id)->latest('record_date')->latest('id')->first();
        if ($manual) {
            return $base + [
                'source' => 'manual',
                'stale' => false,
                'area' => null,
                'note' => ($code ? 'Data BMKG sedang tidak bisa diakses. ' : 'Kode wilayah BMKG belum diatur admin. ').'Menampilkan catatan cuaca terakhir dari admin HikerBest.',
                'current' => [
                    'time' => $manual->record_date?->format('Y-m-d'),
                    'temperature' => $manual->temperature,
                    'humidity' => (int) $manual->humidity,
                    'wind_speed' => $manual->wind_speed,
                    'wind_dir' => null,
                    'cloud_cover' => null,
                    'rain_mm' => null,
                    'condition' => $manual->weather_condition,
                    'icon' => null,
                    'visibility' => null,
                    'safety' => ['level' => $manual->is_safe ? 'aman' : 'waspada', 'reasons' => $manual->notes ? [$manual->notes] : []],
                ],
                'forecast' => [],
                'updated_at' => $manual->record_date?->toDateString(),
            ];
        }

        return $base + [
            'source' => 'none', 'stale' => false, 'area' => null, 'current' => null, 'forecast' => [], 'updated_at' => null,
            'note' => $code ? 'Data BMKG belum bisa diambil. Coba lagi beberapa menit lagi.' : 'Data cuaca untuk gunung ini belum tersedia.',
        ];
    }

    /** Ambil banyak gunung sekaligus; request ke BMKG dikirim paralel untuk kode yang belum ada di cache. */
    public function forMountains(iterable $mountains): array
    {
        $codes = [];
        foreach ($mountains as $m) {
            if ($m->bmkg_adm4) {
                $codes[] = $m->bmkg_adm4;
            }
        }
        $this->warm($codes);

        $out = [];
        foreach ($mountains as $m) {
            $out[] = $this->forMountain($m);
        }

        return $out;
    }

    private function fetch(string $code): ?array
    {
        if ($hit = Cache::get($this->key($code))) {
            return $hit;
        }

        try {
            $res = $this->http()->get(self::ENDPOINT, ['adm4' => $code]);
            if ($res instanceof Response && $res->ok() && ($norm = $this->store($code, $res->json()))) {
                return $norm;
            }
        } catch (\Throwable $e) {
            Log::warning('BMKG fetch gagal', ['adm4' => $code, 'error' => $e->getMessage()]);
        }

        $stale = Cache::get($this->key($code).':stale');

        return $stale ? $stale + ['stale' => true] : null;
    }

    /** @param list<string> $codes */
    private function warm(array $codes): void
    {
        $missing = array_values(array_filter(array_unique($codes), fn ($c) => ! Cache::has($this->key($c))));
        if (! $missing) {
            return;
        }

        try {
            $responses = Http::pool(fn (Pool $pool) => array_map(
                fn ($c) => $pool->as($c)->timeout(8)->withHeaders($this->headers())->get(self::ENDPOINT, ['adm4' => $c]),
                $missing
            ));
        } catch (\Throwable $e) {
            Log::warning('BMKG pool gagal', ['error' => $e->getMessage()]);

            return;
        }

        foreach ($missing as $c) {
            $r = $responses[$c] ?? null;
            if ($r instanceof Response && $r->ok()) {
                $this->store($c, $r->json());
            }
        }
    }

    private function store(string $code, mixed $json): ?array
    {
        if (! is_array($json) || empty($json['data'][0]['cuaca'])) {
            return null;
        }

        $norm = $this->normalize($json);
        if (! $norm['days']) {
            return null;
        }

        Cache::put($this->key($code), $norm, now()->addMinutes(self::FRESH_MINUTES));
        Cache::put($this->key($code).':stale', $norm, now()->addHours(self::STALE_HOURS));

        return $norm;
    }

    private function normalize(array $json): array
    {
        $loc = $json['lokasi'] ?? [];
        $days = [];
        $analysis = null;

        foreach ($json['data'][0]['cuaca'] ?? [] as $day) {
            $slots = [];
            foreach ($day as $s) {
                $analysis ??= $s['analysis_date'] ?? null;
                $slots[] = [
                    'time' => $s['local_datetime'] ?? null,
                    'utc' => $s['utc_datetime'] ?? null,
                    'temperature' => isset($s['t']) ? (float) $s['t'] : null,
                    'humidity' => (int) ($s['hu'] ?? 0),
                    'wind_speed' => (float) ($s['ws'] ?? 0),
                    'wind_dir' => $s['wd'] ?? null,
                    'cloud_cover' => (int) ($s['tcc'] ?? 0),
                    'rain_mm' => (float) ($s['tp'] ?? 0),
                    'condition' => $s['weather_desc'] ?? 'Tidak diketahui',
                    'code' => (int) ($s['weather'] ?? 0),
                    'icon' => $s['image'] ?? null,
                    'visibility' => $s['vs_text'] ?? null,
                ];
            }
            if ($slots) {
                $days[] = $slots;
            }
        }

        return [
            'area' => [
                'desa' => $loc['desa'] ?? null,
                'kecamatan' => $loc['kecamatan'] ?? null,
                'kota' => $loc['kotkab'] ?? null,
                'provinsi' => $loc['provinsi'] ?? null,
                'lat' => isset($loc['lat']) ? (float) $loc['lat'] : null,
                'lon' => isset($loc['lon']) ? (float) $loc['lon'] : null,
                'timezone' => $loc['timezone'] ?? null,
            ],
            'days' => $days,
            'analysis_date' => $analysis,
        ];
    }

    /** Slot prakiraan yang waktunya paling dekat dengan sekarang. */
    private function nearestSlot(array $days): ?array
    {
        $now = now('UTC');
        $best = null;
        $bestDiff = PHP_INT_MAX;

        foreach ($days as $slots) {
            foreach ($slots as $s) {
                if (empty($s['utc'])) {
                    continue;
                }
                $diff = abs(Carbon::parse($s['utc'], 'UTC')->diffInSeconds($now, false));
                if ($diff < $bestDiff) {
                    $best = $s;
                    $bestDiff = $diff;
                }
            }
        }

        return $best ?? ($days[0][0] ?? null);
    }

    /** Ringkasan harian: suhu min/maks, hujan total, kondisi dominan (siang hari). */
    private function daily(array $days): array
    {
        return array_map(function (array $slots) {
            $temps = array_filter(array_column($slots, 'temperature'), fn ($t) => $t !== null);
            $noon = $slots[(int) floor(count($slots) / 2)] ?? $slots[0];

            return [
                'date' => substr((string) ($slots[0]['time'] ?? ''), 0, 10),
                'min' => $temps ? min($temps) : null,
                'max' => $temps ? max($temps) : null,
                'rain_mm' => round(array_sum(array_column($slots, 'rain_mm')), 1),
                'condition' => $noon['condition'],
                'icon' => $noon['icon'],
                'slots' => array_map(fn ($s) => $s + ['safety' => $this->assess($s)], $slots),
            ];
        }, $days);
    }

    /** Penilaian keselamatan sederhana untuk pendaki (bukan pengganti peringatan resmi BMKG). */
    public function assess(array $slot): array
    {
        $reasons = [];
        $level = 'aman';
        $code = (int) ($slot['code'] ?? 0);
        $rain = (float) ($slot['rain_mm'] ?? 0);
        $wind = (float) ($slot['wind_speed'] ?? 0);
        // Kode BMKG tidak selalu konsisten (hujan lebat bisa 63 atau 65), jadi teks kondisi ikut dipakai.
        $text = mb_strtolower((string) ($slot['condition'] ?? ''));

        if ($code >= 95 || str_contains($text, 'petir')) {
            $level = 'bahaya';
            $reasons[] = 'Hujan disertai petir';
        }
        if (in_array($code, [63, 65], true) || str_contains($text, 'lebat') || $rain >= 10) {
            $level = 'bahaya';
            $reasons[] = 'Hujan lebat';
        } elseif (in_array($code, [61, 80], true) || str_contains($text, 'hujan sedang') || $rain >= 3) {
            $level = $level === 'aman' ? 'waspada' : $level;
            $reasons[] = 'Hujan sedang';
        }
        if ($wind >= 50) {
            $level = 'bahaya';
            $reasons[] = 'Angin sangat kencang';
        } elseif ($wind >= 30) {
            $level = $level === 'aman' ? 'waspada' : $level;
            $reasons[] = 'Angin kencang';
        }

        return ['level' => $level, 'reasons' => array_values(array_unique($reasons))];
    }

    private function key(string $code): string
    {
        return 'bmkg:v1:'.$code;
    }

    /** @return array<string,string> */
    private function headers(): array
    {
        return ['User-Agent' => 'HikerBest/2.0 (proyek pendakian Jawa Barat)', 'Accept' => 'application/json'];
    }

    private function http()
    {
        return Http::timeout(8)->retry(1, 250, throw: false)->withHeaders($this->headers());
    }
}