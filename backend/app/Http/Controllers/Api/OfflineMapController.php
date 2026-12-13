<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OfflineMapController extends Controller
{
    /** Peta offline hanya terbuka untuk booking milik user yang sudah disetujui/berjalan/selesai. */
    public function __invoke(Request $request, Booking $booking): JsonResponse
    {
        abort_unless($booking->user_id === $request->user()->id, 403, 'Bukan booking kamu.');
        abort_unless(in_array($booking->status, ['approved', 'ongoing', 'completed'], true), 422, 'Peta offline tersedia setelah booking disetujui admin.');

        $mountain = $booking->mountain;
        $available = (bool) $mountain->offline_map;

        return response()->json([
            'available' => $available,
            'mountain' => ['id' => $mountain->id, 'name' => $mountain->name, 'slug' => $mountain->slug, 'latitude' => $mountain->latitude, 'longitude' => $mountain->longitude],
            'url' => $available ? asset('storage/maps/'.$mountain->offline_map) : null,
            'filename' => $mountain->offline_map,
            'note' => $available
                ? 'Unduh peta ini sebelum berangkat. Sinyal di jalur pendakian sering tidak tersedia.'
                : 'Peta offline untuk gunung ini belum tersedia. Admin HikerBest sedang menyiapkannya. Unduh peta dari aplikasi pihak ketiga sebelum berangkat.',
        ]);
    }
}