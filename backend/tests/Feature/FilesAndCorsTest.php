<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\HikingProof;
use App\Models\Mountain;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** CORS dibatasi ke frontend, foto bukti pendakian privat dan hanya bisa dibuka lewat link bertanda tangan. */
class FilesAndCorsTest extends TestCase
{
    use RefreshDatabase;

    public function test_cors_hanya_mengizinkan_alamat_frontend(): void
    {
        $front = config('cors.allowed_origins')[0];

        $ok = $this->call('OPTIONS', '/api/v1/mountains', [], [], [], [
            'HTTP_ORIGIN' => $front, 'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'GET',
        ]);
        $this->assertSame($front, $ok->headers->get('Access-Control-Allow-Origin'));

        $bad = $this->call('OPTIONS', '/api/v1/mountains', [], [], [], [
            'HTTP_ORIGIN' => 'https://situs-lain.example', 'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'GET',
        ]);
        $this->assertNull($bad->headers->get('Access-Control-Allow-Origin'));
    }

    public function test_foto_bukti_privat_dan_dibuka_lewat_link_bertanda_tangan(): void
    {
        Storage::fake('local');
        Storage::disk('local')->put('proofs/puncak.jpg', 'isi-foto');

        $mountain = Mountain::forceCreate(['name' => 'Gunung Uji', 'slug' => 'gunung-uji', 'location' => 'Jabar', 'city' => 'Bandung', 'altitude' => 2000, 'ticket_price' => 1000, 'status' => 'open']);
        $user = User::factory()->create(['role' => 'user', 'status' => 'active']);
        $booking = Booking::forceCreate(['user_id' => $user->id, 'mountain_id' => $mountain->id, 'booking_code' => 'HBFILE01', 'hiking_type' => 'tektok', 'hike_date' => now()->addDay()->toDateString(), 'participants' => 1, 'full_name' => 'A', 'nik' => '3201000000000001', 'phone' => '0812', 'emergency_name' => 'B', 'emergency_phone' => '0813', 'payment_method' => 'qris', 'total_price' => 1000, 'status' => 'ongoing']);
        $proof = HikingProof::forceCreate(['booking_id' => $booking->id, 'user_id' => $user->id, 'photo_peak' => 'puncak.jpg', 'photo_act' => 'puncak.jpg', 'status' => 'pending']);

        Sanctum::actingAs($user);
        $url = $this->getJson("/api/v1/bookings/{$booking->id}")->assertOk()->json('data.proof.photo_peak_url');
        $this->assertStringContainsString('signature=', $url);
        $this->assertStringNotContainsString('/storage/proofs', $url);

        // Tanpa login pun link sah bisa dibuka (cocok untuk <img> dan aplikasi mobile).
        $this->app['auth']->forgetGuards();
        $this->get($url)->assertOk();
        // Host boleh berbeda (emulator 10.0.2.2), tanda tangan tetap sah karena bersifat relatif.
        $this->get(preg_replace('#^https?://[^/]+#', 'http://10.0.2.2:8000', $url))->assertOk();
        // Link tanpa tanda tangan atau dengan tanda tangan palsu ditolak.
        $this->get('/api/v1/files/proofs/puncak.jpg')->assertStatus(403);
        $this->get(preg_replace('/signature=[a-f0-9]+/', 'signature=palsu', $url))->assertStatus(403);
        // Berkas di folder publik tidak ada lagi.
        Storage::fake('public');
        Storage::disk('public')->assertMissing('proofs/puncak.jpg');
    }
}
