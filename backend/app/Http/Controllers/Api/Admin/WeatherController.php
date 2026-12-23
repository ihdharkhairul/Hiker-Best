<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\WeatherRecord;
use App\Support\AdminScope;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class WeatherController extends Controller
{
    public function index(Request $request)
    {
        return AdminScope::apply(WeatherRecord::with('mountain:id,name,slug'), $request)
            ->orderByDesc('record_date')->orderByDesc('id')
            ->paginate(min($request->integer('per_page', 20), 100));
    }

    public function show(Request $request, WeatherRecord $weather)
    {
        AdminScope::authorize($request, $weather->mountain_id);

        return $weather->load('mountain:id,name');
    }

    public function store(Request $request)
    {
        return response()->json(WeatherRecord::create($this->validated($request)), 201);
    }

    public function update(Request $request, WeatherRecord $weather)
    {
        AdminScope::authorize($request, $weather->mountain_id);
        $weather->update($this->validated($request));

        return $weather->fresh();
    }

    public function destroy(Request $request, WeatherRecord $weather)
    {
        AdminScope::authorize($request, $weather->mountain_id);
        $weather->delete();

        return response()->noContent();
    }

    private function validated(Request $request): array
    {
        $data = $request->validate([
            'mountain_id' => ['required', 'integer', 'exists:mountains,id'],
            'record_date' => ['required', 'date'],
            'temperature' => ['required', 'numeric'],
            'humidity' => ['required', 'integer', 'min:0', 'max:100'],
            'wind_speed' => ['nullable', 'numeric', 'min:0'],
            'weather_condition' => ['required', Rule::in(['Cerah', 'Berawan', 'Mendung', 'Hujan Ringan', 'Hujan Lebat', 'Berkabut', 'Badai'])],
            'is_safe' => ['required', 'boolean'],
            'notes' => ['nullable', 'string'],
        ]);
        AdminScope::authorize($request, (int) $data['mountain_id']);
        $data['wind_speed'] ??= 0;

        return $data;
    }
}