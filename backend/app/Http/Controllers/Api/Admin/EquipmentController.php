<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Equipment;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class EquipmentController extends Controller
{
    public function index()
    {
        return Equipment::orderBy('category')->orderBy('name')->get()->groupBy('category');
    }

    public function store(Request $request)
    {
        return response()->json(Equipment::create($this->validated($request)), 201);
    }

    public function update(Request $request, Equipment $equipment)
    {
        $equipment->update($this->validated($request));

        return $equipment->fresh();
    }

    public function destroy(Equipment $equipment)
    {
        $equipment->delete();

        return response()->noContent();
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'category' => ['required', Rule::in(['Wajib', 'Pakaian', 'Logistik', 'Obat-obatan', 'Darurat'])],
            'description' => ['nullable', 'string'],
            'is_essential' => ['required', 'boolean'],
        ]);
    }
}