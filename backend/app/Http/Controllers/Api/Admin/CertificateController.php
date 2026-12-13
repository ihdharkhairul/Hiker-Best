<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\CertificateResource;
use App\Models\Booking;
use App\Models\Certificate;
use App\Services\CertificateService;
use Illuminate\Http\Request;

class CertificateController extends Controller
{
    public function index()
    {
        return CertificateResource::collection(
            Certificate::with(['user:id,name,email', 'mountain:id,name,slug,altitude,location,difficulty'])->latest('issued_at')->get()
        );
    }

    public function issue(Booking $booking, CertificateService $certificates)
    {
        abort_unless($booking->status === 'completed', 422, 'Booking belum selesai.');
        $cert = $certificates->issueFor($booking);
        abort_if($cert === null, 422, 'Sertifikat sudah ada.');

        return ['message' => "Sertifikat {$cert->cert_number} diterbitkan."];
    }

    public function destroy(Certificate $certificate)
    {
        $certificate->delete();

        return ['message' => 'Sertifikat dihapus.'];
    }
}