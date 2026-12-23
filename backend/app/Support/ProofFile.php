<?php

namespace App\Support;

use Illuminate\Support\Facades\URL;

/**
 * Foto bukti pendakian disimpan di storage privat (disk "local"), bukan di folder publik.
 * Dibuka lewat link bertanda tangan yang kedaluwarsa (Modul 11: file privat + endpoint khusus).
 * Tanda tangan "relative" tidak ikut menghitung host, sehingga link tetap sah di emulator/HP (10.0.2.2, IP lokal) maupun production.
 */
class ProofFile
{
    public const DISK = 'local';
    public const DIR = 'proofs';
    private const TTL_MINUTES = 120;

    public static function url(?string $name): ?string
    {
        if (! $name) {
            return null;
        }
        $path = URL::temporarySignedRoute('proof.file', now()->addMinutes(self::TTL_MINUTES), ['name' => $name], absolute: false);

        return url($path);
    }
}
