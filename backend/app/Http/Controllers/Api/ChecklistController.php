<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Checklist;
use App\Models\ChecklistItem;
use App\Models\UserChecklist;
use Illuminate\Http\Request;

class ChecklistController extends Controller
{
    /** Step 2 booking: checklist aktif per kategori (?type=tektok|camp). */
    public function forType(Request $request)
    {
        $type = $request->query('type') === 'camp' ? 'camp' : 'tektok';

        return Checklist::with('items')->where('category', $type)->where('is_active', true)->orderBy('id')->get();
    }

    /** Halaman user/checklist: semua item dikelompokkan per kategori + progres user. */
    public function index(Request $request): array
    {
        $items = ChecklistItem::query()
            ->join('checklists as c', 'c.id', '=', 'checklist_items.checklist_id')
            ->where('c.is_active', true)
            ->orderBy('c.category')->orderBy('checklist_items.sort_order')
            ->get(['checklist_items.*', 'c.title as checklist_title', 'c.category']);

        $progress = UserChecklist::where('user_id', $request->user()->id)->pluck('is_checked', 'checklist_item_id')
            ->map(fn ($v) => (bool) $v);

        return ['grouped' => $items->groupBy('category'), 'progress' => $progress];
    }

    public function toggle(Request $request): array
    {
        $data = $request->validate([
            'item_id' => ['required', 'exists:checklist_items,id'],
            'checked' => ['required', 'boolean'],
            'booking_id' => ['nullable', 'integer'],
        ]);

        UserChecklist::updateOrCreate(
            ['user_id' => $request->user()->id, 'checklist_item_id' => $data['item_id'], 'booking_id' => $data['booking_id'] ?? null],
            ['is_checked' => $data['checked'], 'checked_at' => $data['checked'] ? now() : null],
        );

        return ['success' => true];
    }
}