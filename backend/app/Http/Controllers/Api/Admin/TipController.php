<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tip;
use App\Support\Slug;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class TipController extends Controller
{
    private const CATEGORIES = ['Persiapan', 'Peralatan', 'Survival', 'Kesehatan', 'Darurat'];

    public function index(Request $request)
    {
        return Tip::with('author:id,name')->latest()
            ->paginate(min($request->integer('per_page', 15), 100), ['id', 'title', 'slug', 'thumbnail', 'category', 'status', 'views', 'author_id', 'created_at']);
    }

    public function show(Tip $tip)
    {
        return $tip;
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        $data['slug'] = Slug::make($data['title'], 'tips');
        $data['status'] ??= 'published';
        $data['author_id'] = $request->user()->id;
        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = basename($request->file('thumbnail')->store('tips', 'public'));
        }

        return response()->json(Tip::create($data), 201);
    }

    public function update(Request $request, Tip $tip)
    {
        $data = $this->validated($request);
        if (empty($data['status'])) {
            unset($data['status']);
        }
        if ($request->hasFile('thumbnail')) {
            if ($tip->thumbnail) {
                Storage::disk('public')->delete('tips/'.$tip->thumbnail);
            }
            $data['thumbnail'] = basename($request->file('thumbnail')->store('tips', 'public'));
        }
        $tip->update($data);

        return $tip->fresh();
    }

    public function destroy(Tip $tip)
    {
        if ($tip->thumbnail) {
            Storage::disk('public')->delete('tips/'.$tip->thumbnail);
        }
        $tip->delete();

        return response()->noContent();
    }

    private function validated(Request $request): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'category' => ['required', Rule::in(self::CATEGORIES)],
            'content' => ['required', 'string'],
            'status' => ['nullable', Rule::in(['published', 'draft'])],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);
        unset($data['thumbnail']);

        return $data;
    }
}