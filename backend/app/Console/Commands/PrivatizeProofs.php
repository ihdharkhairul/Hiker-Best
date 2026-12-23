<?php

namespace App\Console\Commands;

use App\Support\ProofFile;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class PrivatizeProofs extends Command
{
    protected $signature = 'files:privatize-proofs';

    protected $description = 'Pindahkan foto bukti pendakian lama dari storage publik ke storage privat (aman dijalankan berulang kali).';

    public function handle(): int
    {
        $public = Storage::disk('public');
        $private = Storage::disk(ProofFile::DISK);
        $moved = 0;

        foreach ($public->files(ProofFile::DIR) as $path) {
            $target = ProofFile::DIR.'/'.basename($path);
            if (! $private->exists($target)) {
                $private->put($target, $public->get($path));
            }
            $public->delete($path);
            $moved++;
        }

        $this->info("Selesai: {$moved} file dipindahkan ke storage privat.");

        return self::SUCCESS;
    }
}
