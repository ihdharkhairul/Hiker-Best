<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reward;
use Illuminate\Http\Request;

class RewardController extends Controller
{
    public function __invoke(Request $request): array
    {
        $user = $request->user();

        return [
            'reward' => $user->rewardLevel(),
            'cert_count' => $user->certificates()->count(),
            'all_rewards' => Reward::orderBy('min_cert')->get(),
        ];
    }
}