<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\HikingProof;
use App\Models\Mountain;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** Tes untuk perbaikan hasil audit: akun nonaktif, tanggal WIB, NIK, unggah ulang bukti, batas registrasi. */
class AuditFixesTest extends TestCase
{
    use RefreshDatabase;

    private function mountain(): Mountain
    {
        return Mountain::forceCreate([
            'name' => 'Gunung Uji', 'slug' => 'gunung-uji', 'location' => 'Jawa Barat', 'city' => 'Bandung',
            'altitude' => 2000, 'ticket_price' => 25000, 'status' => 'open',
        ]);
    }

    private function payload(Mountain $m, array $over = []): array
    {
        return $over + [
            'mountain_id' => $m->id, 'hiking_type' => 'tektok', 'hike_date' => now('Asia/Jakarta')->addDays(3)->toDateString(),
            'participants' => 1, 'full_name' => 'Ketua', 'nik' => '3201000000000001', 'phone' => '081200000001',
            'emergency_name' => 'Ibu', 'emergency_phone' => '081200000009', 'payment_method' => 'qris',
        ];
    }

    private function member(string $nik): array
    {
        return ['full_name' => 'Anggota', 'nik' => $nik, 'phone' => '081200000002', 'emergency_name' => 'Kel', 'emergency_phone' => '081200000003'];
    }

    // ===== 1. Akun nonaktif =====

    public function test_token_akun_nonaktif_ditolak_dan_dicabut(): void
    {
        $user = User::factory()->create(['role' => 'user', 'status' => 'active']);
        $token = $user->createToken('web')->plainTextToken;
        $user->forceFill(['status' => 'banned'])->save();

        $this->withToken($token)->getJson('/api/v1/dashboard')->assertStatus(401);
        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_admin_menonaktifkan_lewat_form_edit_mengeluarkan_pengguna(): void
    {
        $admin = tap(User::factory()->create(['role' => 'admin', 'status' => 'active']), fn (User $u) => $u->forceFill(['is_super_admin' => true])->save());
        $user = User::factory()->create(['role' => 'user', 'status' => 'active']);
        $user->createToken('web');
        Sanctum::actingAs($admin);

        $this->postJson("/api/v1/admin/users/{$user->id}", ['name' => $user->name, 'email' => $user->email, 'status' => 'inactive'])->assertOk();
        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_admin_tidak_bisa_menonaktifkan_akun_sendiri_lewat_form_edit(): void
    {
        $admin = tap(User::factory()->create(['role' => 'admin', 'status' => 'active']), fn (User $u) => $u->forceFill(['is_super_admin' => true])->save());
        Sanctum::actingAs($admin);

        $this->postJson("/api/v1/admin/users/{$admin->id}", ['name' => $admin->name, 'email' => $admin->email, 'status' => 'inactive'])->assertStatus(422);
        $this->assertSame('active', $admin->fresh()->status);
    }

    // ===== 2. Tanggal WIB =====

    public function test_tanggal_kemarin_ditolak_menurut_jam_wib(): void
    {
        // 20 Des pukul 01.00 WIB = 19 Des pukul 18.00 UTC. "Kemarin" bagi pendaki = 19 Des.
        Carbon::setTestNow(Carbon::parse('2026-12-20 01:00', 'Asia/Jakarta'));
        $m = $this->mountain();
        Sanctum::actingAs(User::factory()->create(['role' => 'user', 'status' => 'active']));

        $this->postJson('/api/v1/bookings', $this->payload($m, ['hike_date' => '2026-12-19']))
            ->assertStatus(422)->assertJsonValidationErrors('hike_date');
        $this->postJson('/api/v1/bookings', $this->payload($m, ['hike_date' => '2026-12-20']))->assertCreated();
        Carbon::setTestNow();
    }

    // ===== 3. NIK =====

    public function test_nik_harus_16_digit_dan_tidak_boleh_ganda(): void
    {
        $m = $this->mountain();
        Sanctum::actingAs(User::factory()->create(['role' => 'user', 'status' => 'active']));

        $this->postJson('/api/v1/bookings', $this->payload($m, ['nik' => '12345']))->assertStatus(422)->assertJsonValidationErrors('nik');

        $three = $this->payload($m, ['participants' => 3]);
        $this->postJson('/api/v1/bookings', $three + ['members' => [$this->member('3201000000000001'), $this->member('3201000000000002')]])
            ->assertStatus(422)->assertJsonValidationErrors('members.0.nik');
        $this->postJson('/api/v1/bookings', $three + ['members' => [$this->member('3201000000000002'), $this->member('3201000000000002')]])
            ->assertStatus(422)->assertJsonValidationErrors('members.0.nik');
        $this->postJson('/api/v1/bookings', $three + ['members' => [$this->member('3201000000000002'), $this->member('32010000000000AB')]])
            ->assertStatus(422)->assertJsonValidationErrors('members.1.nik');
        $this->postJson('/api/v1/bookings', $three + ['members' => [$this->member('3201000000000002'), $this->member('3201000000000003')]])->assertCreated();
    }

    // ===== 4. Unggah ulang bukti =====

    private function rejectedProof(): array
    {
        Storage::fake('local');
        $m = $this->mountain();
        $user = User::factory()->create(['role' => 'user', 'status' => 'active']);
        Sanctum::actingAs($user);
        $booking = Booking::forceCreate($this->payload($m) + ['user_id' => $user->id, 'booking_code' => 'HBTEST01', 'total_price' => 25000, 'status' => 'ongoing']);
        Storage::disk('local')->put('proofs/lama1.jpg', 'x');
        Storage::disk('local')->put('proofs/lama2.jpg', 'x');
        $old = HikingProof::forceCreate(['booking_id' => $booking->id, 'user_id' => $user->id, 'photo_peak' => 'lama1.jpg', 'photo_act' => 'lama2.jpg', 'status' => 'rejected']);

        return [$booking, $old];
    }

    public function test_bukti_lama_tetap_ada_bila_file_baru_tidak_valid(): void
    {
        [$booking, $old] = $this->rejectedProof();

        $this->postJson("/api/v1/bookings/{$booking->id}/proof", ['photo_peak' => UploadedFile::fake()->create('a.pdf', 10, 'application/pdf')])->assertStatus(422);
        $this->assertNotNull($old->fresh());
        Storage::disk('local')->assertExists('proofs/lama1.jpg');
    }

    public function test_bukti_lama_dan_fotonya_dihapus_setelah_unggah_berhasil(): void
    {
        [$booking, $old] = $this->rejectedProof();

        $this->post("/api/v1/bookings/{$booking->id}/proof", [
            'photo_peak' => UploadedFile::fake()->image('puncak.jpg'),
            'photo_act' => UploadedFile::fake()->image('aktivitas.jpg'),
        ], ['Accept' => 'application/json'])->assertOk();

        $this->assertNull($old->fresh());
        Storage::disk('local')->assertMissing('proofs/lama1.jpg');
        Storage::disk('local')->assertMissing('proofs/lama2.jpg');
        $this->assertSame(1, $booking->proof()->count());
    }

    // ===== 5. Batas registrasi =====

    public function test_registrasi_dibatasi_lima_kali_per_menit(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/auth/register', [])->assertStatus(422);
        }
        $this->postJson('/api/v1/auth/register', [])->assertStatus(429);
    }
}
