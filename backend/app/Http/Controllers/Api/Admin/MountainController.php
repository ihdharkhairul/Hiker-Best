<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\MountainRequest;
use App\Http\Resources\MountainResource;
use App\Models\Mountain;
use App\Support\Activity;
use App\Support\AdminScope;
use App\Support\Slug;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MountainController extends Controller
{
    public function index(Request $request)
    {
        return MountainResource::collection(
            AdminScope::apply(Mountain::query(), $request, 'mountains.id')->withRating()->search($request->query('q'))->orderBy('name')
                ->paginate(min($request->integer('per_page', 15), 100))
        );
    }

    public function show(Request $request, Mountain $mountain)
    {
        AdminScope::authorize($request, $mountain->id);

        return new MountainResource(Mountain::withRating()->with('images')->findOrFail($mountain->id));
    }

    public function store(MountainRequest $request)
    {
        $data = $this->payload($request);
        $data['slug'] = Slug::make($data['name'], 'mountains');
        $mountain = Mountain::create($data);
        $this->saveGallery($request, $mountain);
        Activity::log($request, 'create_mountain', 'mountains', "Tambah gunung: {$mountain->name}");

        return (new MountainResource($mountain->load('images')))->response()->setStatusCode(201);
    }

    public function update(MountainRequest $request, Mountain $mountain)
    {
        AdminScope::authorize($request, $mountain->id);
        $data = $this->payload($request, $mountain);
        if (isset($data['thumbnail']) && $mountain->thumbnail && ! str_starts_with($mountain->thumbnail, 'http')) {
            Storage::disk('public')->delete('mountains/'.$mountain->thumbnail);
        }
        $mountain->update($data);
        $this->saveGallery($request, $mountain);
        Activity::log($request, 'update_mountain', 'mountains', "Update gunung ID:{$mountain->id}");

        return new MountainResource(Mountain::withRating()->with('images')->findOrFail($mountain->id));
    }

    public function destroy(Request $request, Mountain $mountain)
    {
        $disk = Storage::disk('public');
        if ($mountain->thumbnail && ! str_starts_with($mountain->thumbnail, 'http')) {
            $disk->delete('mountains/'.$mountain->thumbnail);
        }
        if ($mountain->offline_map) {
            $disk->delete('maps/'.$mountain->offline_map);
        }
        foreach ($mountain->images as $image) {
            $disk->delete('mountains/'.$image->path);
        }

        $id = $mountain->id;
        $mountain->delete();
        Activity::log($request, 'delete_mountain', 'mountains', "Hapus gunung ID:{$id}");

        return response()->noContent();
    }

    private function payload(MountainRequest $request, ?Mountain $current = null): array
    {
        $data = collect($request->validated())
            ->except(['thumbnail', 'gallery', 'offline_map', 'remove_offline_map'])->all();
        $disk = Storage::disk('public');

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = basename($request->file('thumbnail')->store('mountains', 'public'));
        }

        if ($request->hasFile('offline_map')) {
            if ($current?->offline_map) {
                $disk->delete('maps/'.$current->offline_map);
            }
            $data['offline_map'] = basename($request->file('offline_map')->store('maps', 'public'));
        } elseif ($request->boolean('remove_offline_map') && $current?->offline_map) {
            $disk->delete('maps/'.$current->offline_map);
            $data['offline_map'] = null;
        }

        return $data;
    }

    private function saveGallery(Request $request, Mountain $mountain): void
    {
        foreach ((array) $request->file('gallery', []) as $i => $file) {
            $mountain->images()->create(['path' => basename($file->store('mountains', 'public')), 'sort_order' => $i]);
        }
    }
}