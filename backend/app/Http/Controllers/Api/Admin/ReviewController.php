<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Support\Activity;
use App\Support\AdminScope;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ReviewController extends Controller
{
    /** Semua ulasan (gunung + platform), bisa difilter per kategori. Admin melihat nama asli. */
    public function index(Request $request): JsonResponse
    {
        $q = $this->scoped($request)->with(['user:id,name,email', 'mountain:id,name,slug'])
            ->when($request->query('type'), fn ($w, $t) => $w->where('type', $t))
            ->when($request->query('category'), fn ($w, $c) => $w->where('category', $c))
            ->when($request->integer('rating'), fn ($w, $r) => $w->where('rating', $r))
            ->when($request->integer('mountain_id'), fn ($w, $m) => $w->where('mountain_id', $m))
            ->when($request->query('hidden') !== null && $request->query('hidden') !== '', fn ($w) => $w->where('is_hidden', $request->boolean('hidden')))
            ->when($request->query('q'), function ($w, $term) {
                $w->where(fn ($x) => $x->where('body', 'like', "%{$term}%")
                    ->orWhere('title', 'like', "%{$term}%")
                    ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$term}%")));
            })
            ->orderByDesc('id');

        $page = $q->paginate(min($request->integer('per_page', 12), 50));

        return response()->json([
            'data' => $page->getCollection()->map(fn (Review $r) => $r->present(true))->values(),
            'meta' => ['current_page' => $page->currentPage(), 'last_page' => $page->lastPage(), 'total' => $page->total()],
            'stats' => [
                'total' => $this->scoped($request)->count(),
                'hidden' => $this->scoped($request)->where('is_hidden', true)->count(),
                'average' => round((float) $this->scoped($request)->avg('rating'), 1),
                'by_type' => $this->scoped($request)->selectRaw('type, COUNT(*) as total')->groupBy('type')->pluck('total', 'type'),
                'by_category' => $this->scoped($request)->selectRaw('type, category, COUNT(*) as total')->groupBy('type', 'category')->get()
                    ->map(fn ($r) => ['type' => $r->type, 'category' => $r->category, 'total' => (int) $r->total])->values(),
            ],
            'categories' => ['mountain' => Review::MOUNTAIN_CATEGORIES, 'platform' => Review::PLATFORM_CATEGORIES],
        ]);
    }

    /** Super Admin: semua ulasan. Admin Gunung: hanya ulasan gunungnya (ulasan platform tidak terlihat). */
    private function scoped(Request $request): \Illuminate\Database\Eloquent\Builder
    {
        $ids = AdminScope::ids($request);

        return $ids === null ? Review::query() : Review::where('type', 'mountain')->whereIn('mountain_id', $ids);
    }

    public function toggle(Request $request, Review $review): JsonResponse
    {
        AdminScope::authorize($request, $review->mountain_id);
        $review->update(['is_hidden' => ! $review->is_hidden]);
        Activity::log($request, 'toggle_review', 'reviews', ($review->is_hidden ? 'Sembunyikan' : 'Tampilkan')." ulasan ID:{$review->id}");

        return response()->json(['message' => $review->is_hidden ? 'Ulasan disembunyikan.' : 'Ulasan ditampilkan.', 'data' => $review->load(['user:id,name,email', 'mountain:id,name,slug'])->present(true)]);
    }

    public function destroy(Request $request, Review $review): JsonResponse
    {
        AdminScope::authorize($request, $review->mountain_id);
        foreach ($review->photos ?? [] as $p) {
            Storage::disk('public')->delete('reviews/'.$p);
        }
        $id = $review->id;
        $review->delete();
        Activity::log($request, 'delete_review', 'reviews', "Hapus ulasan ID:{$id} (admin)");

        return response()->json(['message' => 'Ulasan dihapus.']);
    }
}