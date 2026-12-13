<?php

namespace App\Support;

/** Sensor nama untuk ulasan publik: "Khairul Ihdhar" -> "Kh***ul Ih***ar". */
final class MaskName
{
    public static function make(?string $name): string
    {
        $name = trim((string) $name);
        if ($name === '') {
            return 'Pendaki';
        }

        $words = preg_split('/\s+/u', $name) ?: [];

        return implode(' ', array_map([self::class, 'word'], $words));
    }

    private static function word(string $w): string
    {
        $len = mb_strlen($w);

        return match (true) {
            $len <= 1 => $w,
            $len === 2 => mb_substr($w, 0, 1).'*',
            $len <= 4 => mb_substr($w, 0, 1).str_repeat('*', $len - 2).mb_substr($w, -1),
            default => mb_substr($w, 0, 2).str_repeat('*', $len - 4).mb_substr($w, -2),
        };
    }
}