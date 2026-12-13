<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Checklist;
use Illuminate\Http\Request;

class ChecklistController extends Controller
{
    public function index()
    {
        return Checklist::with('items')->where('is_active', true)->orderBy('category')->orderBy('title')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'category' => ['required', 'in:tektok,camp'],
            'items' => ['nullable', 'array'],
            'items.*' => ['nullable', 'string', 'max:200'],
        ]);

        $checklist = Checklist::create(['title' => $data['title'], 'category' => $data['category']]);
        foreach ($data['items'] ?? [] as $i => $item) {
            if (trim((string) $item) !== '') {
                $checklist->items()->create(['item' => $item, 'sort_order' => $i]);
            }
        }

        return response()->json($checklist->load('items'), 201);
    }

    public function destroy(Checklist $checklist)
    {
        $checklist->delete();

        return response()->noContent();
    }
}