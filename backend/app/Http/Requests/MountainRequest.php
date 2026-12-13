<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MountainRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // dijaga middleware role:admin di routes
    }

    /** "trails" boleh teks dipisah koma/baris baru atau array; koordinat/kode kosong jadi null. */
    protected function prepareForValidation(): void
    {
        $trails = $this->input('trails');
        if (is_string($trails)) {
            $parts = preg_split('/[,\n;]+/', $trails) ?: [];
            $this->merge(['trails' => array_values(array_filter(array_map('trim', $parts)))]);
        }

        foreach (['latitude', 'longitude', 'bmkg_adm4', 'weather_area'] as $key) {
            if ($this->has($key) && trim((string) $this->input($key)) === '') {
                $this->merge([$key => null]);
            }
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'location' => ['required', 'string', 'max:150'],
            'city' => ['required', 'string', 'max:100'],
            'latitude' => ['nullable', 'numeric', 'between:-11.5,6.5'],
            'longitude' => ['nullable', 'numeric', 'between:94,142'],
            'bmkg_adm4' => ['nullable', 'regex:/^\d{2}\.\d{2}\.\d{2}\.\d{4}$/'],
            'weather_area' => ['nullable', 'string', 'max:150'],
            'altitude' => ['required', 'integer', 'min:1', 'max:9000'],
            'difficulty' => ['required', Rule::in(['Mudah', 'Sedang', 'Sulit', 'Sangat Sulit'])],
            'description' => ['nullable', 'string'],
            'trails' => ['nullable', 'array'],
            'trails.*' => ['string', 'max:100'],
            'est_duration' => ['nullable', 'string', 'max:50'],
            'ticket_price' => ['required', 'numeric', 'min:0'],
            'quota' => ['required', 'integer', 'min:0', 'max:5000'],
            'status' => ['required', Rule::in(['open', 'closed', 'maintenance'])],
            'is_featured' => ['sometimes', 'boolean'],
            'thumbnail' => ['nullable', 'image', 'max:3072'],
            'gallery' => ['nullable', 'array'],
            'gallery.*' => ['image', 'max:3072'],
            'offline_map' => ['nullable', 'file', 'max:20480', 'extensions:pdf,jpg,jpeg,png,webp,gpx,geojson'],
            'remove_offline_map' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'latitude.between' => 'Latitude di luar wilayah Indonesia. Cek apakah latitude dan longitude tertukar.',
            'longitude.between' => 'Longitude di luar wilayah Indonesia. Cek apakah latitude dan longitude tertukar.',
            'bmkg_adm4.regex' => 'Kode wilayah BMKG harus berformat 32.05.14.2001 (provinsi.kab.kec.desa).',
        ];
    }
}