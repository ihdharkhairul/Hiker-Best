<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tip;
use Illuminate\Http\Request;

class TipController extends Controller
{
    private const LIST_COLUMNS = ['id', 'title', 'slug', 'thumbnail', 'category', 'views', 'author_id', 'created_at'];

    public function index(Request $request)
    {
        return Tip::with('author:id,name')
            ->where('status', 'published')
            ->when($request->query('category'), fn ($q, $c) => $q->where('category', $c))
            ->latest()
            ->paginate(min($request->integer('per_page', 12), 50), self::LIST_COLUMNS);
    }

    public function show(Tip $tip)
    {
        abort_unless($tip->status === 'published', 404);
        $tip->increment('views');

        $related = Tip::where('category', $tip->category)->where('status', 'published')
            ->where('id', '!=', $tip->id)->limit(3)->get(self::LIST_COLUMNS);

        return ['tip' => $tip->load('author:id,name'), 'related' => $related];
    }
}