<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProofResource;
use App\Models\HikingProof;
use App\Services\CertificateService;
use App\Support\AdminScope;
use App\Support\Activity;
use Illuminate\Http\Request;

class ProofController extends Controller
{
    private const WITH = ['user:id,name,username', 'booking:id,booking_code,hike_date,mountain_id', 'booking.mountain:id,name'];

    public function index(Request $request)
    {
        return ProofResource::collection(
            HikingProof::with(self::WITH)
                ->whereHas('booking', fn ($b) => AdminScope::apply($b, $request))
                ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
                ->latest()->paginate(min($request->integer('per_page', 15), 100))
        );
    }

    public function show(Request $request, HikingProof $proof)
    {
        AdminScope::authorize($request, $proof->booking->mountain_id);

        return new ProofResource($proof->load(self::WITH));
    }

    /** Setujui bukti → booking selesai → sertifikat diterbitkan (jika belum ada). */
    public function approve(Request $request, HikingProof $proof, CertificateService $certificates)
    {
        AdminScope::authorize($request, $proof->booking->mountain_id);
        abort_unless($proof->status === 'pending', 422, 'Bukti ini sudah diproses.');
        $proof->update(['status' => 'approved', 'verified_by' => $request->user()->id, 'verified_at' => now()]);

        $booking = $proof->booking;
        $booking->update(['status' => 'completed']);
        $cert = $certificates->issueFor($booking);

        if ($cert) {
            Activity::log($request, 'issue_certificate', 'certificates', "Sertifikat {$cert->cert_number} diterbitkan");
        }

        return ['message' => 'Bukti diverifikasi & sertifikat diterbitkan.', 'proof' => (new ProofResource($proof->load(self::WITH)))->resolve()];
    }

    public function reject(Request $request, HikingProof $proof)
    {
        AdminScope::authorize($request, $proof->booking->mountain_id);
        abort_unless($proof->status === 'pending', 422, 'Bukti ini sudah diproses.');
        $note = $request->validate(['reject_note' => ['nullable', 'string']])['reject_note'] ?? null;

        $proof->update(['status' => 'rejected', 'reject_note' => $note ?: 'Foto tidak valid.']);

        return ['message' => 'Bukti ditolak.', 'proof' => (new ProofResource($proof->load(self::WITH)))->resolve()];
    }
}