<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBookingRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Models\HikingProof;
use App\Services\BookingService;
use App\Support\ProofFile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class BookingController extends Controller
{
    private const MOUNTAIN = 'mountain:id,name,slug,thumbnail,altitude,difficulty';

    public function index(Request $request)
    {
        $bookings = $request->user()->bookings()
            ->with(self::MOUNTAIN)->latest()
            ->paginate(min($request->integer('per_page', 10), 100));

        return BookingResource::collection($bookings);
    }

    public function store(StoreBookingRequest $request, BookingService $service)
    {
        $booking = $service->create($request->user(), $request->validated());

        return (new BookingResource($booking->load(self::MOUNTAIN)))
            ->additional(['message' => 'Booking berhasil! Menunggu konfirmasi admin.'])
            ->response()->setStatusCode(201);
    }

    public function show(Request $request, Booking $booking)
    {
        $this->ensureOwner($request, $booking);

        return new BookingResource($booking->load([self::MOUNTAIN, 'proof', 'certificate', 'bookingChecklist', 'members']));
    }

    public function cancel(Request $request, Booking $booking)
    {
        $this->ensureOwner($request, $booking);
        abort_unless($booking->status === 'pending', 422, 'Booking tidak dapat dibatalkan.');

        $booking->update(['status' => 'cancelled']);

        return new BookingResource($booking->load(self::MOUNTAIN));
    }

    /** Upload bukti pendakian (simpan_bukti lama). */
    public function proof(Request $request, Booking $booking)
    {
        $this->ensureOwner($request, $booking);
        abort_unless(in_array($booking->status, ['approved', 'ongoing'], true), 422, 'Booking belum disetujui.');
        abort_if($booking->proof()->where('status', '!=', 'rejected')->exists(), 422, 'Bukti sudah pernah diunggah.');

        $request->validate([
            'photo_peak' => ['required', 'image', 'max:5120'],
            'photo_act' => ['required', 'image', 'max:5120'],
            'description' => ['nullable', 'string'],
        ], [
            'photo_peak.required' => 'Kedua foto wajib diunggah.',
            'photo_act.required' => 'Kedua foto wajib diunggah.',
        ]);

        // Bukti lama yang ditolak baru dihapus (beserta fotonya) setelah file baru lolos validasi.
        foreach ($booking->proof()->where('status', 'rejected')->get() as $old) {
            Storage::disk(ProofFile::DISK)->delete([ProofFile::DIR.'/'.$old->photo_peak, ProofFile::DIR.'/'.$old->photo_act]);
            $old->delete();
        }

        HikingProof::create([
            'booking_id' => $booking->id,
            'user_id' => $request->user()->id,
            'photo_peak' => basename($request->file('photo_peak')->store(ProofFile::DIR, ProofFile::DISK)),
            'photo_act' => basename($request->file('photo_act')->store(ProofFile::DIR, ProofFile::DISK)),
            'description' => $request->input('description'),
        ]);

        $booking->update(['status' => 'ongoing']);

        return new BookingResource($booking->fresh()->load([self::MOUNTAIN, 'proof']));
    }

    private function ensureOwner(Request $request, Booking $booking): void
    {
        abort_unless($booking->user_id === $request->user()->id, 404);
    }
}