<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\BookingResource;
use App\Http\Resources\CertificateResource;
use App\Models\Booking;
use App\Models\Certificate;
use App\Models\HikingProof;
use App\Models\Mountain;
use App\Models\Tip;
use App\Models\User;
use App\Models\WeatherRecord;

class DashboardController extends Controller
{
    public function __invoke(): array
    {
        $perMonth = Booking::selectRaw('MONTH(created_at) as m, COUNT(*) as total')
            ->whereYear('created_at', now()->year)->groupBy('m')->pluck('total', 'm');

        return [
            'total_users' => User::where('role', 'user')->count(),
            'total_mountains' => Mountain::where('status', 'open')->count() + Mountain::where('status', 'closed')->count(),
            'total_bookings' => Booking::count(),
            'total_certs' => Certificate::count(),
            'total_tips' => Tip::count(),
            'total_weather' => WeatherRecord::count(),
            'pending_bookings' => Booking::where('status', 'pending')->count(),
            'pending_proofs' => HikingProof::where('status', 'pending')->count(),
            'recent_users' => User::where('role', 'user')->latest()->limit(5)->get(['id', 'name', 'username', 'email', 'created_at']),
            'recent_bookings' => BookingResource::collection(
                Booking::with(['user:id,name,email', 'mountain:id,name,slug,thumbnail'])->latest()->limit(5)->get()
            )->resolve(),
            'recent_certs' => CertificateResource::collection(
                Certificate::with(['user:id,name', 'mountain:id,name,slug'])->latest('issued_at')->limit(5)->get()
            )->resolve(),
            'top_mountains' => Booking::selectRaw('mountain_id, COUNT(*) as total_bookings')
                ->groupBy('mountain_id')->orderByDesc('total_bookings')->limit(5)->with('mountain:id,name')->get()
                ->map(fn ($b) => ['name' => $b->mountain?->name, 'total_bookings' => (int) $b->total_bookings])->values(),
            'chart' => [
                'labels' => ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'],
                'values' => collect(range(1, 12))->map(fn ($m) => (int) ($perMonth[$m] ?? 0))->all(),
            ],
        ];
    }
}