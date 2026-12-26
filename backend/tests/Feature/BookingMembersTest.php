<?php

namespace Tests\Feature;

use App\Models\Mountain;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BookingMembersTest extends TestCase
{
    use RefreshDatabase;

    private function setUpBooking(): array
    {
        $user = User::factory()->create(['role' => 'user', 'status' => 'active']);
        $mountain = Mountain::forceCreate([
            'name' => 'Gunung Uji', 'slug' => 'gunung-uji', 'location' => 'Jawa Barat', 'city' => 'Bandung',
            'altitude' => 2000, 'ticket_price' => 25000, 'status' => 'open',
        ]);
        Sanctum::actingAs($user);

        $payload = [
            'mountain_id' => $mountain->id, 'hiking_type' => 'tektok', 'hike_date' => now()->addDays(3)->toDateString(),
            'participants' => 3, 'full_name' => 'Ketua Rombongan', 'nik' => '3201000000000001', 'phone' => '081200000001',
            'emergency_name' => 'Ibu Ketua', 'emergency_phone' => '081200000009', 'payment_method' => 'qris',
        ];

        return [$user, $payload];
    }

    private function member(int $n): array
    {
        return [
            'full_name' => "Anggota $n", 'nik' => "32010000000000$n$n", 'phone' => "08120000001$n",
            'gender' => 'Perempuan', 'age' => 20 + $n, 'blood_type' => 'O', 'address' => "Jalan $n",
            'emergency_name' => "Keluarga $n", 'emergency_phone' => "08120000002$n", 'emergency_relation' => 'Orang tua',
            'experience' => 'Pemula', 'medical_notes' => null, 'email' => null,
        ];
    }

    public function test_booking_menyimpan_semua_anggota_rombongan(): void
    {
        [, $payload] = $this->setUpBooking();
        $res = $this->postJson('/api/v1/bookings', $payload + ['members' => [$this->member(2), $this->member(3)]])->assertCreated();

        $id = $res->json('data.id');
        $this->assertSame(75000.0, (float) $res->json('data.total_price'));

        $detail = $this->getJson("/api/v1/bookings/$id")->assertOk();
        $this->assertSame(['Anggota 2', 'Anggota 3'], array_column($detail->json('data.members'), 'full_name'));
        $this->assertSame([2, 3], array_column($detail->json('data.members'), 'position'));
        $this->assertSame('Ketua Rombongan', $detail->json('data.full_name'));
    }

    public function test_jumlah_anggota_harus_sesuai_jumlah_peserta(): void
    {
        [, $payload] = $this->setUpBooking();
        $this->postJson('/api/v1/bookings', $payload + ['members' => [$this->member(2)]])
            ->assertStatus(422)->assertJsonValidationErrors('members');
    }

    public function test_data_wajib_anggota_divalidasi(): void
    {
        [, $payload] = $this->setUpBooking();
        $bad = $this->member(3);
        unset($bad['nik']);
        $this->postJson('/api/v1/bookings', $payload + ['members' => [$this->member(2), $bad]])
            ->assertStatus(422)->assertJsonValidationErrors('members.1.nik');
    }

    public function test_booking_satu_peserta_tanpa_anggota_berhasil_tapi_rombongan_wajib_isi_anggota(): void
    {
        [, $payload] = $this->setUpBooking();
        $this->postJson('/api/v1/bookings', $payload)->assertStatus(422)->assertJsonValidationErrors('members'); // 3 peserta tanpa data anggota
        $payload['participants'] = 1;
        $res = $this->postJson('/api/v1/bookings', $payload)->assertCreated();
        $this->getJson('/api/v1/bookings/'.$res->json('data.id'))->assertOk()->assertJsonPath('data.members', []);
    }
}
