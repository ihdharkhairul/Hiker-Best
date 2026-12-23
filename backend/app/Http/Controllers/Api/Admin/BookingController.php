<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\BookingResource;
use App\Support\AdminScope;
use App\Models\Booking;
use App\Support\Activity;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    public function index(Request $request)
    {
        $bookings = AdminScope::apply(Booking::with(['user:id,name,email,phone', 'mountain:id,name,slug,thumbnail']), $request)
            ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->latest()
            ->paginate(min($request->integer('per_page', 15), 100));

        return BookingResource::collection($bookings);
    }

    public function show(Request $request, Booking $booking)
    {
        AdminScope::authorize($request, $booking->mountain_id);

        return new BookingResource($booking->load(['user', 'mountain', 'proof', 'certificate', 'bookingChecklist', 'members']));
    }

    public function approve(Request $request, Booking $booking)
    {
        AdminScope::authorize($request, $booking->mountain_id);
        abort_unless($booking->status === 'pending', 422, 'Booking tidak valid.');

        $booking->update(['status' => 'approved', 'approved_by' => $request->user()->id, 'approved_at' => now()]);
        Activity::log($request, 'approve_booking', 'bookings', "Approve booking #{$booking->booking_code}");

        return new BookingResource($booking->load(['user', 'mountain']));
    }

    public function reject(Request $request, Booking $booking)
    {
        AdminScope::authorize($request, $booking->mountain_id);
        abort_unless($booking->status === 'pending', 422, 'Hanya booking yang menunggu yang bisa ditolak.');
        $notes = $request->validate(['admin_notes' => ['nullable', 'string', 'max:500']])['admin_notes'] ?? null;

        $booking->update(['status' => 'rejected', 'admin_notes' => $notes ?: 'Booking ditolak oleh admin.']);
        Activity::log($request, 'reject_booking', 'bookings', "Tolak booking #{$booking->booking_code}");

        return new BookingResource($booking->load(['user', 'mountain']));
    }

    public function complete(Request $request, Booking $booking)
    {
        AdminScope::authorize($request, $booking->mountain_id);
        abort_unless(in_array($booking->status, ['approved', 'ongoing'], true), 422, 'Hanya booking yang disetujui atau sedang berjalan yang bisa diselesaikan.');
        $booking->update(['status' => 'completed']);
        Activity::log($request, 'complete_booking', 'bookings', "Selesaikan booking #{$booking->booking_code}");

        return new BookingResource($booking->load(['user', 'mountain']));
    }
}