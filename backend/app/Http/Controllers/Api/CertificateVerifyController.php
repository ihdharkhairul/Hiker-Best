<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CertificateResource;
use App\Models\Certificate;

class CertificateVerifyController extends Controller
{
    /** Halaman publik sertifikat/verifikasi/{kode}. */
    public function __invoke(string $number): array
    {
        $cert = Certificate::with(['user:id,name', 'mountain:id,name,slug,altitude,location,difficulty'])
            ->where('cert_number', $number)->first();

        return [
            'valid' => $cert !== null,
            'certificate' => $cert ? (new CertificateResource($cert))->resolve() : null,
        ];
    }
}