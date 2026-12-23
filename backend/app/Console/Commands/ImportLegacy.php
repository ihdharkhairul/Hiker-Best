<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ImportLegacy extends Command
{
    protected $signature = 'hikerbest:import-legacy
        {--db=hikerbest_legacy : Nama database CI3 lama}
        {--assets= : Path folder assets/uploads proyek CI3 lama}';

    protected $description = 'Impor seluruh data dari proyek CI3 lama (user, gunung, booking, bukti, sertifikat, checklist, dst.)';

    public function handle(): int
    {
        config(['database.connections.legacy' => array_merge(
            config('database.connections.mysql'),
            ['database' => $this->option('db')]
        )]);
        DB::purge('legacy');
        $old = DB::connection('legacy');

        try {
            $old->getPdo();
        } catch (\Throwable $e) {
            $this->error('Gagal konek DB lama: '.$e->getMessage());

            return self::FAILURE;
        }

        DB::statement('SET FOREIGN_KEY_CHECKS=0');

        foreach ($old->table('users')->get() as $u) {
            // query builder (bukan Eloquent) supaya hash bcrypt lama tidak di-hash ulang
            DB::table('users')->updateOrInsert(['id' => $u->id], [
                'name' => $u->full_name, 'username' => $u->username, 'email' => $u->email,
                'password' => $u->password, 'role' => (int) $u->role_id === 1 ? 'admin' : 'user',
                'phone' => $u->phone, 'gender' => $u->gender, 'birth_date' => $u->birth_date,
                'photo' => $u->photo, 'status' => $u->status, 'last_login_at' => $u->last_login,
                'created_at' => $u->created_at, 'updated_at' => $u->updated_at,
            ]);
        }
        $this->info('users OK');

        foreach ($old->table('mountains')->get() as $m) {
            $row = (array) $m;
            $row['trails'] = json_encode($this->parseTrails($row['trails'] ?? null));
            DB::table('mountains')->updateOrInsert(['id' => $m->id], $row);
        }
        $this->info('mountains OK');

        foreach ($old->table('mountain_gallery')->get() as $g) {
            DB::table('mountain_images')->updateOrInsert(['id' => $g->id], [
                'mountain_id' => $g->mountain_id, 'path' => $g->image, 'caption' => $g->caption,
                'sort_order' => $g->sort_order, 'created_at' => $g->created_at, 'updated_at' => $g->created_at,
            ]);
        }
        $this->info('galeri OK');

        foreach ($old->table('weather')->get() as $w) {
            DB::table('weather_records')->updateOrInsert(['id' => $w->id], [
                'mountain_id' => $w->mountain_id, 'record_date' => $w->record_date,
                'temperature' => $w->temperature, 'humidity' => $w->humidity, 'wind_speed' => $w->wind_speed,
                'weather_condition' => $w->condition, 'is_safe' => $w->is_safe, 'notes' => $w->notes,
                'created_at' => $w->created_at, 'updated_at' => $w->updated_at,
            ]);
        }
        $this->info('cuaca OK');

        // tabel yang kolomnya sama persis dengan versi baru
        foreach (['tips', 'bookings', 'checklists', 'checklist_items', 'user_checklists', 'booking_checklists',
                  'hiking_proofs', 'certificates', 'equipment', 'activity_logs'] as $table) {
            foreach ($old->table($table)->get() as $row) {
                DB::table($table)->updateOrInsert(['id' => $row->id], (array) $row);
            }
            $this->info("{$table} OK");
        }

        DB::statement('SET FOREIGN_KEY_CHECKS=1');

        $this->copyImages();
        $this->info('Selesai. Akun lama bisa login pakai password lamanya.');

        return self::SUCCESS;
    }

    private function parseTrails(?string $raw): array
    {
        if (! $raw) {
            return [];
        }
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            return array_values($decoded);
        }
        $parts = preg_split('/[,\n;]+/', trim($raw, "[]\" \t\r\n"));

        return array_values(array_filter(array_map('trim', $parts)));
    }

    private function copyImages(): void
    {
        $base = rtrim((string) $this->option('assets'), '/\\');
        if ($base === '' || ! is_dir($base)) {
            $this->warn('--assets tidak diisi / tidak ditemukan, gambar tidak disalin.');

            return;
        }

        foreach (['mountains', 'tips', 'proofs', 'profiles'] as $folder) {
            foreach (glob("{$base}/{$folder}/*.*") ?: [] as $file) {
                // Bukti pendakian masuk storage privat, folder lain tetap publik.
                Storage::disk($folder === 'proofs' ? 'local' : 'public')->put("{$folder}/".basename($file), file_get_contents($file));
            }
        }
        $this->info('gambar OK');
    }
}