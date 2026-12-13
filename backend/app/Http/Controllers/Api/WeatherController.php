<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WeatherRecord;
use Illuminate\Http\Request;

class WeatherController extends Controller
{
    /** ?limit=N → N catatan terbaru; tanpa limit → catatan terbaru tiap gunung. */
    public function __invoke(Request $request)
    {
        $query = WeatherRecord::with('mountain:id,name,slug,altitude');

        if ($request->integer('limit') > 0) {
            return $query->orderByDesc('record_date')->orderByDesc('id')->limit(min($request->integer('limit'), 50))->get();
        }

        $latest = WeatherRecord::selectRaw('MAX(id) as id')->groupBy('mountain_id');

        return $query->whereIn('id', $latest)->orderByDesc('record_date')->get();
    }
}