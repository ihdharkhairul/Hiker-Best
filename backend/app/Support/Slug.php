<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

class Slug
{
    /** Sama dengan make_slug() proyek lama: hapus simbol, spasi jadi "-", tambah -1, -2 jika bentrok. */
    public static function make(string $text, string $table): string
    {
        $slug = strtolower(str_replace(' ', '-', preg_replace('/[^a-zA-Z0-9 ]/', '', $text)));
        $orig = $slug;
        $i = 1;
        while (DB::table($table)->where('slug', $slug)->exists()) {
            $slug = $orig.'-'.$i++;
        }

        return $slug;
    }
}