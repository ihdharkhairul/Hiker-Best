<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Mountain;
use App\Models\Review;
use App\Support\Activity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ReviewController extends Controller
{
    private const MAX_PHOTOS = 4;

    /** Publik: ulasan satu gunung + ringkasan rating. Nama penulis disensor. */
    public function mountain(Request $request, Mountain $mountain): JsonResponse
    {
        $base = Review::visible()->where('type', 'mountain')->where('mountain_id', $mountain->id);

        $query = (clone $base)->with('user:id,name')
            ->when($request->query('category'), fn ($q, $c) => $q->where('category', $c))
            ->when($request->integer('rating'), fn ($q, $r) => $q->where('rating', $r))
            ->when($request->boolean('with_photo'), fn ($q) => $q->whereJsonLength('photos', '>', 0))
            ->when(
                $request->query('sort') === 'top',
                fn ($q) => $q->orderByDesc('rating')->orderByDesc('id'),
                fn ($q) => $q->orderByDesc('id')
            );

        return $this->respond($query->paginate(min($request->integer('per_page', 6), 30)), $this->summary($base));
    }

    /** Publik: ulasan terbaru (gunung + platform) untuk marquee di landing. Nama disensor. */
    public function latest(Request $request): JsonResponse
    {
        $items = Review::visible()->with(['user:id,name', 'mountain:id,name,slug'])
            ->orderByDesc('id')->limit(min($request->integer('limit', 12), 24))->get()
            ->map(fn (Review $r) => $r->present() + [
                'mountain' => $r->mountain ? ['name' => $r->mountain->name, 'slug' => $r->mountain->slug] : null,
            ]);

        return response()->json(['data' => $items]);
    }

    /** Publik: ulasan platform HikerBest (untuk landing page). */
    public function platform(Request $request): JsonResponse
    {
        $base = Review::visible()->where('type', 'platform');
        $query = (clone $base)->with('user:id,name')->orderByDesc('rating')->orderByDesc('id');

        return $this->respond($query->paginate(min($request->integer('per_page', 6), 30)), $this->summary($base));
    }

    /** User: semua ulasan milik saya. */
    public function mine(Request $request): JsonResponse
    {
        $items = Review::with(['user:id,name', 'mountain:id,name,slug'])
            ->where('user_id', $request->user()->id)->orderByDesc('id')->get()
            ->map(fn (Review $r) => $r->present() + [
                'is_hidden' => $r->is_hidden,
                'mountain' => $r->mountain ? ['id' => $r->mountain->id, 'name' => $r->mountain->name, 'slug' => $r->mountain->slug] : null,
                'booking_id' => $r->booking_id,
            ]);

        return response()->json(['data' => $items]);
    }

    /** User: pendakian selesai yang belum diulas (syarat menulis ulasan gunung). */
    public function reviewable(Request $request): JsonResponse
    {
        $reviewed = Review::where('user_id', $request->user()->id)->whereNotNull('booking_id')->pluck('booking_id');

        $items = Booking::with('mountain:id,name,slug,thumbnail')
            ->where('user_id', $request->user()->id)->where('status', 'completed')
            ->whereNotIn('id', $reviewed)->orderByDesc('hike_date')->get()
            ->map(fn (Booking $b) => [
                'booking_id' => $b->id,
                'booking_code' => $b->booking_code,
                'hike_date' => $b->hike_date?->format('Y-m-d'),
                'mountain' => ['id' => $b->mountain->id, 'name' => $b->mountain->name, 'slug' => $b->mountain->slug],
            ]);

        return response()->json([
            'data' => $items,
            'has_platform_review' => Review::where('user_id', $request->user()->id)->where('type', 'platform')->exists(),
            'categories' => ['mountain' => Review::MOUNTAIN_CATEGORIES, 'platform' => Review::PLATFORM_CATEGORIES],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $type = $request->input('type');

        $data = $request->validate([
            'type' => ['required', Rule::in(['mountain', 'platform'])],
            'booking_id' => [Rule::requiredIf($type === 'mountain'), 'nullable', 'integer'],
            'category' => ['required', Rule::in($type === 'platform' ? Review::PLATFORM_CATEGORIES : Review::MOUNTAIN_CATEGORIES)],
            'rating' => ['required', 'integer', 'between:1,5'],
            'title' => ['nullable', 'string', 'max:120'],
            'body' => ['required', 'string', 'min:10', 'max:2000'],
            'photos' => ['nullable', 'array', 'max:'.self::MAX_PHOTOS],
            'photos.*' => ['image', 'max:4096'],
        ], [
            'body.min' => 'Ulasan minimal 10 karakter.',
            'photos.max' => 'Maksimal '.self::MAX_PHOTOS.' foto per ulasan.',
            'category.in' => 'Kategori ulasan tidak valid.',
        ]);

        $attrs = [
            'user_id' => $user->id,
            'type' => $data['type'],
            'category' => $data['category'],
            'rating' => $data['rating'],
            'title' => $data['title'] ?? null,
            'body' => $data['body'],
        ];

        if ($data['type'] === 'mountain') {
            // Seperti "pembelian terverifikasi": hanya pendaki yang pendakiannya sudah selesai.
            $booking = Booking::where('id', $data['booking_id'])->where('user_id', $user->id)->where('status', 'completed')->first();
            abort_if(! $booking, 422, 'Ulasan hanya bisa dibuat untuk pendakianmu yang sudah selesai.');
            abort_if(Review::where('booking_id', $booking->id)->exists(), 422, 'Pendakian ini sudah kamu ulas.');
            $attrs += ['mountain_id' => $booking->mountain_id, 'booking_id' => $booking->id];
        } else {
            abort_if(
                Review::where('user_id', $user->id)->where('type', 'platform')->exists(),
                422,
                'Kamu sudah mengirim ulasan platform. Silakan edit ulasanmu.'
            );
        }

        // Foto disimpan setelah semua pemeriksaan lolos, supaya penolakan tidak meninggalkan berkas yatim.
        $attrs['photos'] = $this->storePhotos($request) ?: null;
        $review = Review::create($attrs);
        Activity::log($request, 'create_review', 'reviews', "Ulasan {$review->type} ID:{$review->id}");

        return response()->json(['message' => 'Terima kasih! Ulasanmu sudah terbit.', 'data' => $review->load('user:id,name')->present()], 201);
    }

    /** POST (multipart) agar foto bisa diunggah: pakai POST /reviews/{id}. */
    public function update(Request $request, Review $review): JsonResponse
    {
        abort_unless($review->user_id === $request->user()->id, 403, 'Bukan ulasanmu.');

        $allowed = $review->type === 'platform' ? Review::PLATFORM_CATEGORIES : Review::MOUNTAIN_CATEGORIES;
        $data = $request->validate([
            'category' => ['sometimes', Rule::in($allowed)],
            'rating' => ['sometimes', 'integer', 'between:1,5'],
            'title' => ['nullable', 'string', 'max:120'],
            'body' => ['sometimes', 'string', 'min:10', 'max:2000'],
            'remove_photos' => ['nullable', 'array'],
            'remove_photos.*' => ['string'],
            'photos' => ['nullable', 'array'],
            'photos.*' => ['image', 'max:4096'],
        ]);

        $photos = array_values(array_diff($review->photos ?? [], $data['remove_photos'] ?? []));
        foreach (array_diff($review->photos ?? [], $photos) as $gone) {
            Storage::disk('public')->delete('reviews/'.$gone);
        }

        $new = $this->storePhotos($request);
        abort_if(count($photos) + count($new) > self::MAX_PHOTOS, 422, 'Maksimal '.self::MAX_PHOTOS.' foto per ulasan.');

        $review->update(collect($data)->except(['remove_photos', 'photos'])->all() + ['photos' => array_merge($photos, $new) ?: null]);
        Activity::log($request, 'update_review', 'reviews', "Edit ulasan ID:{$review->id}");

        return response()->json(['message' => 'Ulasan diperbarui.', 'data' => $review->fresh('user:id,name')->present()]);
    }

    public function destroy(Request $request, Review $review): JsonResponse
    {
        abort_unless($review->user_id === $request->user()->id, 403, 'Bukan ulasanmu.');

        foreach ($review->photos ?? [] as $p) {
            Storage::disk('public')->delete('reviews/'.$p);
        }
        $review->delete();
        Activity::log($request, 'delete_review', 'reviews', "Hapus ulasan ID:{$review->id}");

        return response()->json(['message' => 'Ulasan dihapus.']);
    }

    /** @return list<string> */
    private function storePhotos(Request $request): array
    {
        return array_values(array_map(
            fn ($file) => basename($file->store('reviews', 'public')),
            (array) $request->file('photos', [])
        ));
    }

    /** @return array{average: float, count: int, distribution: array<int,int>} */
    private function summary($base): array
    {
        $rows = (clone $base)->selectRaw('rating, COUNT(*) as total')->groupBy('rating')->pluck('total', 'rating');
        $distribution = [];
        foreach ([5, 4, 3, 2, 1] as $star) {
            $distribution[$star] = (int) ($rows[$star] ?? 0);
        }
        $count = array_sum($distribution);
        $sum = 0;
        foreach ($distribution as $star => $n) {
            $sum += $star * $n;
        }

        return ['average' => $count ? round($sum / $count, 1) : 0.0, 'count' => $count, 'distribution' => $distribution];
    }

    private function respond($page, array $summary): JsonResponse
    {
        return response()->json([
            'summary' => $summary,
            'data' => $page->getCollection()->map(fn (Review $r) => $r->present())->values(),
            'meta' => ['current_page' => $page->currentPage(), 'last_page' => $page->lastPage(), 'total' => $page->total()],
            'categories' => ['mountain' => Review::MOUNTAIN_CATEGORIES, 'platform' => Review::PLATFORM_CATEGORIES],
        ]);
    }
}