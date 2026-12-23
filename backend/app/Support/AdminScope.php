<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

/**
 * Pembatas data per gunung untuk panel admin.
 * Super Admin: tanpa batas. Admin Gunung: hanya gunung di tabel mountain_admins (kosong = tidak melihat apa pun).
 */
class AdminScope
{
    /** @return array<int>|null null = semua gunung */
    public static function ids(Request $request): ?array
    {
        return $request->user()->managedMountainIds();
    }

    /** Batasi query ke gunung yang dikelola. $column = nama kolom mountain_id pada tabel query. */
    public static function apply(Builder $query, Request $request, string $column = 'mountain_id'): Builder
    {
        $ids = self::ids($request);

        return $ids === null ? $query : $query->whereIn($column, $ids);
    }

    /** Tolak (403) bila gunung ini bukan tanggung jawab admin. Gunung null (mis. ulasan platform) hanya untuk Super Admin. */
    public static function authorize(Request $request, ?int $mountainId): void
    {
        $ids = self::ids($request);
        abort_unless($ids === null || ($mountainId !== null && in_array($mountainId, $ids, true)), 403, 'Data ini bukan bagian dari gunung yang Anda kelola.');
    }
}
