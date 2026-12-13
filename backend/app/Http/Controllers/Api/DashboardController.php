<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BookingResource;
use App\Http\Resources\CertificateResource;
use App\Models\WeatherRecord;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): array
    {
        $user = $request->user();
        $certs = $user->certificates()->count();
        $mountainCols = 'mountain:id,name,slug,thumbnail,altitude,difficulty';

        $active = $user->bookings()->with($mountainCols)
            ->whereIn('status', ['pending', 'approved', 'ongoing'])->orderBy('hike_date')->first();

        return [
            'total_hikes' => $certs,
            'total_certs' => $certs,
            'total_pending' => $user->bookings()->where('status', 'pending')->count(),
            'total_approved' => $user->bookings()->where('status', 'approved')->count(),
            'reward' => $user->rewardLevel(),
            'active_booking' => $active ? (new BookingResource($active))->resolve() : null,
            'latest_weather' => WeatherRecord::with('mountain:id,name,slug')->orderByDesc('record_date')->orderByDesc('id')->limit(3)->get(),
            'recent_bookings' => BookingResource::collection($user->bookings()->with($mountainCols)->latest()->limit(5)->get())->resolve(),
            'latest_certs' => CertificateResource::collection(
                $user->certificates()->with('mountain:id,name,slug,altitude,location,difficulty')->latest('issued_at')->limit(3)->get()
            )->resolve(),
        ];
    }
}