<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MountainResource;
use App\Models\Mountain;
use Illuminate\Http\Request;

class MountainController extends Controller
{
    public function index(Request $request)
    {
        $query = Mountain::query()
            ->withRating()
            ->search($request->query('q'))
            ->when($request->query('difficulty'), fn ($q, $d) => $q->where('difficulty', $d))
            ->orderBy('name');

        return MountainResource::collection($query->paginate(min($request->integer('per_page', 12), 50)));
    }

    public function show(Mountain $mountain)
    {
        $mountain->increment('views');

        $related = Mountain::withRating()
            ->where('id', '!=', $mountain->id)
            ->where('difficulty', $mountain->difficulty)
            ->where('status', 'open')
            ->limit(3)->get();

        $mountain = Mountain::withRating()->with(['images', 'latestWeather'])->findOrFail($mountain->id);

        return (new MountainResource($mountain))
            ->additional(['related' => MountainResource::collection($related)->resolve()]);
    }
}