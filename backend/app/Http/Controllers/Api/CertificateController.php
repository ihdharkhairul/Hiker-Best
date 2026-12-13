<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CertificateResource;
use App\Models\Certificate;
use Illuminate\Http\Request;

class CertificateController extends Controller
{
    public function index(Request $request)
    {
        return CertificateResource::collection(
            $request->user()->certificates()->with('mountain:id,name,slug,altitude,location,difficulty')->latest('issued_at')->get()
        );
    }

    public function show(Request $request, Certificate $certificate)
    {
        abort_unless($certificate->user_id === $request->user()->id, 404);

        return new CertificateResource($certificate->load(['user:id,name,email', 'mountain:id,name,slug,altitude,location,difficulty']));
    }
}