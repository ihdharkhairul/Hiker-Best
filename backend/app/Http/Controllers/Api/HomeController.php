<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MountainResource;
use App\Models\Booking;
use App\Models\Certificate;
use App\Models\Mountain;
use App\Models\Tip;
use App\Models\User;
use App\Models\WeatherRecord;

class HomeController extends Controller
{
    /** Data landing page: Home::index lama. */
    public function __invoke(): array
    {
        $popular = Mountain::where('status', 'open')->orderByDesc('is_featured')->orderByDesc('views')->limit(6)->get();

        return [
            'mountains' => MountainResource::collection($popular)->resolve(),
            'tips' => Tip::where('status', 'published')->latest()->limit(3)
                ->get(['id', 'title', 'slug', 'thumbnail', 'category', 'views', 'created_at']),
            'weathers' => WeatherRecord::with('mountain:id,name,slug')->orderByDesc('record_date')->orderByDesc('id')->limit(4)->get(),
            'stats' => [
                'total_mountains' => Mountain::count(),
                'total_users' => User::where('role', 'user')->count(),
                'total_bookings' => Booking::count(),
                'total_certs' => Certificate::count(),
            ],
        ];
    }
}