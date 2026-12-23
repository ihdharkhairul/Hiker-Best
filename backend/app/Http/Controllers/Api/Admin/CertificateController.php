<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\CertificateResource;
use App\Models\Booking;
use App\Models\Certificate;
use App\Services\CertificateService;
use App\Support\AdminScope;
use Illuminate\Http\Request;

class CertificateController extends Controller
{
    public function index(Request $request)
    {
        return CertificateResource::collection(
            AdminScope::apply(Certificate::with(['user:id,name,email', 'mountain:id,name,slug,altitude,location,difficulty']), $request)->latest('issued_at')->get()
        );
    }

    public function issue(Request $request, Booking $booking, CertificateService $certificates)
    {
        AdminScope::authorize($request, $booking->mountain_id);
        abort_unless($booking->status === 'completed', 422, 'Booking belum selesai.');
        $cert = $certificates->issueFor($booking);
        abort_if($cert === null, 422, 'Sertifikat sudah ada.');

        return ['message' => "Sertifikat {$cert->cert_number} diterbitkan."];
    }

    public function destroy(Request $request, Certificate $certificate)
    {
        AdminScope::authorize($request, $certificate->mountain_id);
        $certificate->delete();

        return ['message' => 'Sertifikat dihapus.'];
    }
}