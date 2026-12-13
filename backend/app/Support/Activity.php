<?php

namespace App\Support;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\Request;

class Activity
{
    /** Setara MY_Controller::log_activity pada proyek lama. */
    public static function log(Request $request, string $action, ?string $module = null, ?string $detail = null, ?User $user = null): void
    {
        $user ??= $request->user();
        if (! $user) {
            return;
        }

        try {
            ActivityLog::create([
                'user_id' => $user->id,
                'action' => $action,
                'module' => $module,
                'detail' => $detail,
                'ip_address' => $request->ip(),
            ]);
        } catch (\Throwable) {
            // diabaikan, sama seperti proyek lama
        }
    }
}