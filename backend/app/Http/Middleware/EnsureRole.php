<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        // Akun yang dinonaktifkan/diblokir ditolak walau tokennya masih ada (401 = frontend otomatis keluar).
        if ($request->user() && $request->user()->status !== 'active') {
            $request->user()->tokens()->delete();
            abort(401, 'Akun Anda tidak aktif. Hubungi admin.');
        }

        abort_unless(
            $request->user() && in_array($request->user()->role, $roles, true),
            403,
            'Akses ditolak.'
        );

        return $next($request);
    }
}