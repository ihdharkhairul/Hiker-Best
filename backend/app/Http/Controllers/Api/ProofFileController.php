<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\ProofFile;
use Illuminate\Support\Facades\Storage;

/** Menyajikan foto bukti pendakian dari storage privat. Dilindungi middleware signed:relative (lihat routes/api.php). */
class ProofFileController extends Controller
{
    public function __invoke(string $name)
    {
        $path = ProofFile::DIR.'/'.basename($name);
        abort_unless(Storage::disk(ProofFile::DISK)->exists($path), 404, 'Foto tidak ditemukan.');

        return Storage::disk(ProofFile::DISK)->response($path, null, [
            'Cache-Control' => 'private, max-age=300',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
