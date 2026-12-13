<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mountain;
use App\Services\BmkgService;
use Illuminate\Http\JsonResponse;

class LiveWeatherController extends Controller
{
    public function __construct(private readonly BmkgService $bmkg) {}

    /** Cuaca semua gunung (ringkas, tanpa prakiraan 3 hari). */
    public function index(): JsonResponse
    {
        $items = array_map(function (array $w) {
            unset($w['forecast']);

            return $w;
        }, $this->bmkg->forMountains(Mountain::orderBy('name')->get()));

        return response()->json(['data' => $items, 'attribution' => 'Sumber data: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)']);
    }

    /** Cuaca satu gunung lengkap dengan prakiraan 3 hari. */
    public function show(Mountain $mountain): JsonResponse
    {
        return response()->json(['data' => $this->bmkg->forMountain($mountain)]);
    }
}