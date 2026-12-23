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
use App\Support\AdminScope;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): array
    {
        // Super Admin melihat semua gunung; Admin Gunung hanya gunung yang dikelolanya.
        $ids = AdminScope::ids($request);
        $scope = fn ($q, string $col = 'mountain_id') => $ids === null ? $q : $q->whereIn($col, $ids);
        $pendaki = fn () => $ids === null
            ? User::where('role', 'user')
            : User::where('role', 'user')->whereIn('id', Booking::whereIn('mountain_id', $ids)->select('user_id'));

        $perMonth = $scope(Booking::selectRaw('MONTH(created_at) as m, COUNT(*) as total'))
            ->whereYear('created_at', now()->year)->groupBy('m')->pluck('total', 'm');

        return [
            'total_users' => $pendaki()->count(),
            'total_mountains' => $scope(Mountain::whereIn('status', ['open', 'closed']), 'id')->count(),
            'total_bookings' => $scope(Booking::query())->count(),
            'total_certs' => $scope(Certificate::query())->count(),
            'total_tips' => Tip::count(),
            'total_weather' => $scope(WeatherRecord::query())->count(),
            'pending_bookings' => $scope(Booking::where('status', 'pending'))->count(),
            'pending_proofs' => HikingProof::where('status', 'pending')->whereHas('booking', fn ($b) => $scope($b))->count(),
            'recent_users' => $pendaki()->latest()->limit(5)->get(['id', 'name', 'username', 'email', 'created_at']),
            'recent_bookings' => BookingResource::collection(
                $scope(Booking::with(['user:id,name,email', 'mountain:id,name,slug,thumbnail']))->latest()->limit(5)->get()
            )->resolve(),
            'recent_certs' => CertificateResource::collection(
                $scope(Certificate::with(['user:id,name', 'mountain:id,name,slug']))->latest('issued_at')->limit(5)->get()
            )->resolve(),
            'top_mountains' => $scope(Booking::selectRaw('mountain_id, COUNT(*) as total_bookings'))
                ->groupBy('mountain_id')->orderByDesc('total_bookings')->limit(5)->with('mountain:id,name')->get()
                ->map(fn ($b) => ['name' => $b->mountain?->name, 'total_bookings' => (int) $b->total_bookings])->values(),
            'chart' => [
                'labels' => ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'],
                'values' => collect(range(1, 12))->map(fn ($m) => (int) ($perMonth[$m] ?? 0))->all(),
            ],
        ];
    }
}