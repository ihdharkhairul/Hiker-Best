<?php

namespace Tests\Feature;

use App\Models\Checklist;
use App\Models\ChecklistItem;
use App\Models\Mountain;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Simulasi perjalanan lengkap pendaki dan admin lewat API (sumber kebenaran yang dipakai web dan mobile):
 * daftar, login, booking, persetujuan, bukti, sertifikat, reward, ulasan, profil, kata sandi, reset, dan kasus tepi.
 */
class UserJourneyTest extends TestCase
{
    use RefreshDatabase;

    private const PASS = 'SandiUji#2026';

    private Mountain $mountain;
    /** @var array<int> */
    private array $required = [];
    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Storage::fake('public');

        $this->mountain = Mountain::forceCreate(['name' => 'Gunung Uji', 'slug' => 'gunung-uji', 'location' => 'Jabar', 'city' => 'Bandung', 'altitude' => 2500, 'ticket_price' => 20000, 'quota' => 50, 'status' => 'open', 'trails' => ['A', 'B']]);
        foreach (['tektok', 'camp'] as $cat) {
            $c = Checklist::forceCreate(['title' => "Siap {$cat}", 'category' => $cat, 'is_active' => true]);
            foreach (['Jaket', 'Senter', 'Air'] as $i => $name) {
                $it = ChecklistItem::forceCreate(['checklist_id' => $c->id, 'item' => $name, 'is_required' => $i < 2, 'sort_order' => $i]);
                if ($cat === 'tektok' && $i < 2) {
                    $this->required[] = $it->id;
                }
            }
        }
        $this->admin = new User(['name' => 'Admin', 'email' => 'admin@sim.test', 'password' => self::PASS]);
        $this->admin->forceFill(['username' => 'adminsim', 'role' => 'admin', 'is_super_admin' => true, 'status' => 'active'])->save();
    }

    private function register(string $email = 'budi@sim.test', string $username = 'budi01'): array
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'Budi', 'username' => $username, 'email' => $email, 'password' => self::PASS, 'password_confirmation' => self::PASS,
            'gender' => 'L', 'birth_date' => '1999-05-05', 'phone' => '081234567890',
        ])->assertCreated();

        return $this->postJson('/api/v1/auth/login', ['email' => $email, 'password' => self::PASS, 'role' => 'user'])->assertOk()->json();
    }

    private function bookingPayload(array $over = []): array
    {
        return array_merge([
            'mountain_id' => $this->mountain->id, 'hiking_type' => 'tektok', 'checklist' => $this->required,
            'full_name' => 'Budi', 'nik' => '3201010101010001', 'phone' => '081234567890',
            'emergency_name' => 'Ibu', 'emergency_phone' => '081200000000', 'payment_method' => 'qris',
            'hike_date' => now('Asia/Jakarta')->addDays(3)->toDateString(), 'participants' => 1,
        ], $over);
    }

    public function test_perjalanan_penuh_dari_daftar_sampai_sertifikat_dan_ulasan(): void
    {
        // 1. Registrasi: validasi dan sukses
        $this->postJson('/api/v1/auth/register', ['name' => 'x'])->assertStatus(422);
        $this->postJson('/api/v1/auth/register', ['name' => 'Bu', 'username' => 'ab', 'email' => 'bukan-email', 'password' => '123', 'password_confirmation' => '1', 'gender' => 'X', 'birth_date' => 'abc', 'phone' => '1'])
            ->assertStatus(422)->assertJsonValidationErrors(['username', 'email', 'password', 'gender', 'birth_date']);
        $login = $this->register();
        $token = $login['token'];
        $this->assertSame('user', $login['user']['role']);
        $this->assertFalse($login['user']['is_super_admin']);
        $this->postJson('/api/v1/auth/register', ['name' => 'Budi', 'username' => 'budi01', 'email' => 'budi@sim.test', 'password' => self::PASS, 'password_confirmation' => self::PASS, 'gender' => 'L', 'birth_date' => '1999-05-05', 'phone' => '0812'])
            ->assertStatus(422)->assertJsonValidationErrors(['username', 'email']);
        // Login salah, dan pendaki tidak bisa masuk sebagai admin
        $this->postJson('/api/v1/auth/login', ['email' => 'budi@sim.test', 'password' => 'salah'])->assertStatus(422);
        $this->postJson('/api/v1/auth/login', ['email' => 'budi@sim.test', 'password' => self::PASS, 'role' => 'admin'])->assertStatus(422);

        // 2. Konten publik dan area pendaki wajib login
        $this->getJson('/api/v1/mountains')->assertOk()->assertJsonPath('data.0.slug', 'gunung-uji');
        $this->getJson('/api/v1/mountains/gunung-uji')->assertOk();
        $this->getJson('/api/v1/dashboard')->assertStatus(401);
        $h = ['Authorization' => "Bearer {$token}"];

        // 3. Dashboard kosong
        $d = $this->getJson('/api/v1/dashboard', $h)->assertOk()->json();
        $this->assertSame(0, $d['total_certs']);
        $this->assertNull($d['active_booking']);

        // 4. Booking: aturan validasi
        $this->postJson('/api/v1/bookings', $this->bookingPayload(['checklist' => []]), $h)->assertStatus(422); // item wajib belum dicentang
        $this->postJson('/api/v1/bookings', $this->bookingPayload(['hike_date' => now('Asia/Jakarta')->subDay()->toDateString()]), $h)->assertStatus(422)->assertJsonValidationErrors('hike_date');
        $this->postJson('/api/v1/bookings', $this->bookingPayload(['nik' => '123']), $h)->assertStatus(422)->assertJsonValidationErrors('nik');
        $this->postJson('/api/v1/bookings', $this->bookingPayload(['participants' => 2]), $h)->assertStatus(422); // anggota belum diisi
        $member = ['full_name' => 'Siti', 'nik' => '3201010101010002', 'phone' => '0813', 'emergency_name' => 'Bapak', 'emergency_phone' => '0814'];
        $this->postJson('/api/v1/bookings', $this->bookingPayload(['participants' => 2, 'members' => [array_merge($member, ['nik' => '3201010101010001'])]]), $h)->assertStatus(422); // NIK sama dengan ketua
        $res = $this->postJson('/api/v1/bookings', $this->bookingPayload(['participants' => 2, 'members' => [$member]]), $h)->assertCreated();
        $id = $res->json('data.id');
        $this->assertSame(40000, (int) $res->json('data.total_price'));
        $this->assertSame('pending', $res->json('data.status'));

        // 5. Gunung tertutup tidak bisa dipesan
        $closed = Mountain::forceCreate(['name' => 'Gunung Tutup', 'slug' => 'gunung-tutup', 'location' => 'x', 'city' => 'x', 'altitude' => 1000, 'ticket_price' => 1, 'status' => 'closed']);
        $this->postJson('/api/v1/bookings', $this->bookingPayload(['mountain_id' => $closed->id]), $h)->assertStatus(422);

        // 6. Pendaki lain tidak bisa melihat atau membatalkan booking ini
        $other = $this->register('lain@sim.test', 'lain01');
        $ho = ['Authorization' => "Bearer {$other['token']}"];
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/bookings/{$id}", $ho)->assertStatus(404);
        $this->app['auth']->forgetGuards();
        $this->app['auth']->forgetGuards();
        $this->patchJson("/api/v1/bookings/{$id}/cancel", [], $ho)->assertStatus(404);
        $this->app['auth']->forgetGuards();
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/bookings/{$id}/offline-map", $ho)->assertStatus(403);
        $this->app['auth']->forgetGuards();

        // 7. Sebelum disetujui: bukti dan peta offline ditolak, pendaki tidak bisa menyetujui sendiri
        $img = fn (string $n) => UploadedFile::fake()->image($n, 40, 40);
        $this->postJson("/api/v1/bookings/{$id}/proof", ['photo_peak' => $img('a.jpg'), 'photo_act' => $img('b.jpg')], $h)->assertStatus(422);
        $this->getJson("/api/v1/bookings/{$id}/offline-map", $h)->assertStatus(422);
        $this->patchJson("/api/v1/admin/bookings/{$id}/approve", [], $h)->assertStatus(403);
        $this->assertSame(1, $this->getJson('/api/v1/dashboard', $h)->json('total_pending'));
        $this->assertSame($id, $this->getJson('/api/v1/dashboard', $h)->json('active_booking.id'));

        // 8. Admin menyetujui
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/v1/admin/bookings/{$id}/approve")->assertOk()->assertJsonPath('data.status', 'approved');
        $this->patchJson("/api/v1/admin/bookings/{$id}/approve")->assertStatus(422); // tidak bisa dua kali
        $this->app['auth']->forgetGuards();

        // 9. Peta offline terbuka; bukti: validasi lalu unggah
        $this->getJson("/api/v1/bookings/{$id}/offline-map", $h)->assertOk()->assertJsonPath('available', false);
        $this->postJson("/api/v1/bookings/{$id}/proof", ['photo_peak' => $img('a.jpg')], $h)->assertStatus(422); // dua foto wajib
        $this->postJson("/api/v1/bookings/{$id}/proof", ['photo_peak' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf'), 'photo_act' => $img('b.jpg')], $h)->assertStatus(422);
        $this->postJson("/api/v1/bookings/{$id}/proof", ['photo_peak' => UploadedFile::fake()->image('big.jpg')->size(6000), 'photo_act' => $img('b.jpg')], $h)->assertStatus(422); // > 5 MB
        $r = $this->postJson("/api/v1/bookings/{$id}/proof", ['photo_peak' => $img('a.jpg'), 'photo_act' => $img('b.jpg'), 'description' => 'Puncak!'], $h)->assertOk();
        $this->assertSame('ongoing', $r->json('data.status'));
        $this->postJson("/api/v1/bookings/{$id}/proof", ['photo_peak' => $img('a.jpg'), 'photo_act' => $img('b.jpg')], $h)->assertStatus(422); // sudah ada bukti
        $this->assertCount(2, Storage::disk('local')->files('proofs'));
        $this->assertCount(0, Storage::disk('public')->files('proofs'));
        $this->patchJson("/api/v1/bookings/{$id}/cancel", [], $h)->assertStatus(422); // hanya booking menunggu yang bisa dibatalkan

        // 10. Admin menolak, pendaki unggah ulang (berkas lama terhapus), admin menyetujui
        $proofId = $this->getJson("/api/v1/bookings/{$id}", $h)->json('data.proof.id');
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/v1/admin/proofs/{$proofId}/reject", ['reject_note' => 'Foto buram'])->assertOk();
        $this->app['auth']->forgetGuards();
        $this->assertStringContainsString('Foto buram', $this->getJson("/api/v1/bookings/{$id}", $h)->json('data.proof.reject_note'));
        $this->postJson("/api/v1/bookings/{$id}/proof", ['photo_peak' => $img('c.jpg'), 'photo_act' => $img('d.jpg')], $h)->assertOk();
        $this->assertCount(2, Storage::disk('local')->files('proofs'));
        $newProof = $this->getJson("/api/v1/bookings/{$id}", $h)->json('data.proof');
        $this->assertSame('pending', $newProof['status']);
        $this->assertStringContainsString('signature=', $newProof['photo_peak_url']);
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/v1/admin/proofs/{$newProof['id']}/approve")->assertOk();
        $this->app['auth']->forgetGuards();

        // 11. Sertifikat, riwayat, reward, dashboard
        $certs = $this->getJson('/api/v1/certificates', $h)->assertOk()->json('data');
        $this->assertCount(1, $certs);
        $number = $certs[0]['cert_number'];
        $this->assertTrue($this->getJson("/api/v1/certificates/verify/{$number}")->json('valid'));
        $this->assertFalse($this->getJson('/api/v1/certificates/verify/HB-CERT-PALSU')->json('valid'));
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/certificates/{$certs[0]['id']}", $ho)->assertStatus(404);
        $this->app['auth']->forgetGuards();
        $this->assertCount(1, $this->getJson('/api/v1/history', $h)->json('data'));
        $rw = $this->getJson('/api/v1/rewards', $h)->json();
        $this->assertSame(1, $rw['cert_count']);
        $this->assertNotNull($rw['reward']);
        $d = $this->getJson('/api/v1/dashboard', $h)->json();
        $this->assertSame(1, $d['total_certs']);
        $this->assertSame('completed', $this->getJson("/api/v1/bookings/{$id}", $h)->json('data.status'));

        // 12. Ulasan: hanya untuk pendakian selesai, satu kali, platform satu kali
        $todo = $this->getJson('/api/v1/my/reviewable', $h)->json();
        $this->assertCount(1, $todo['data']);
        $review = ['type' => 'mountain', 'booking_id' => $id, 'category' => \App\Models\Review::MOUNTAIN_CATEGORIES[0], 'rating' => 5, 'body' => 'Pemandangannya luar biasa indah.'];
        $this->postJson('/api/v1/reviews', array_merge($review, ['body' => 'pendek']), $h)->assertStatus(422);
        $this->postJson('/api/v1/reviews', array_merge($review, ['booking_id' => 99999]), $h)->assertStatus(422);
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/v1/reviews', $review, $ho)->assertStatus(422); // booking milik orang lain
        $this->app['auth']->forgetGuards();
        $created = $this->postJson('/api/v1/reviews', $review + ['photos' => [$img('r.jpg')]], $h)->assertCreated();
        $this->assertCount(1, Storage::disk('public')->files('reviews'));
        $this->postJson('/api/v1/reviews', $review, $h)->assertStatus(422); // sudah diulas
        $this->assertCount(1, Storage::disk('public')->files('reviews')); // penolakan tidak meninggalkan berkas yatim
        $this->assertCount(0, $this->getJson('/api/v1/my/reviewable', $h)->json('data'));
        $plat = ['type' => 'platform', 'category' => \App\Models\Review::PLATFORM_CATEGORIES[0], 'rating' => 4, 'body' => 'Aplikasinya membantu sekali.'];
        $this->postJson('/api/v1/reviews', $plat, $h)->assertCreated();
        $this->postJson('/api/v1/reviews', $plat, $h)->assertStatus(422);
        $this->app['auth']->forgetGuards();
        $this->deleteJson('/api/v1/reviews/'.$created->json('data.id'), [], $ho)->assertStatus(403);
        $this->app['auth']->forgetGuards();
        $this->deleteJson('/api/v1/reviews/'.$created->json('data.id'), [], $h)->assertOk();
        $this->assertCount(0, Storage::disk('public')->files('reviews'));
    }

    public function test_pembatalan_booking_menunggu_dan_status_akhir(): void
    {
        $t = $this->register()['token'];
        $h = ['Authorization' => "Bearer {$t}"];
        $id = $this->postJson('/api/v1/bookings', $this->bookingPayload(), $h)->assertCreated()->json('data.id');
        $this->patchJson("/api/v1/bookings/{$id}/cancel", [], $h)->assertOk()->assertJsonPath('data.status', 'cancelled');
        $this->patchJson("/api/v1/bookings/{$id}/cancel", [], $h)->assertStatus(422);
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/v1/admin/bookings/{$id}/approve")->assertStatus(422); // booking dibatalkan tidak bisa disetujui
    }

    public function test_profil_foto_dan_ganti_kata_sandi_mencabut_perangkat_lain(): void
    {
        $login = $this->register();
        $user = User::where('email', 'budi@sim.test')->first();
        $second = $user->createToken('perangkat-lain')->plainTextToken;
        $h = ['Authorization' => "Bearer {$login['token']}"];

        $this->post('/api/v1/profile', ['name' => 'Budi Baru', 'phone' => '0899', 'gender' => 'P', 'birth_date' => '2000-01-01', 'photo' => UploadedFile::fake()->image('p.jpg', 50, 50)], $h + ['Accept' => 'application/json'])
            ->assertOk()->assertJsonPath('name', 'Budi Baru')->assertJsonPath('gender', 'P')->assertJsonPath('birth_date', '2000-01-01');
        $this->assertCount(1, Storage::disk('public')->files('profiles'));
        $this->post('/api/v1/profile', ['name' => 'Budi Baru', 'photo' => UploadedFile::fake()->image('q.jpg', 50, 50)], $h + ['Accept' => 'application/json'])->assertOk();
        $this->assertCount(1, Storage::disk('public')->files('profiles')); // foto lama diganti, bukan menumpuk
        $this->postJson('/api/v1/profile', ['name' => ''], $h)->assertStatus(422);

        $this->postJson('/api/v1/profile/password', ['old_password' => 'salah', 'new_password' => 'BaruBaru#1', 'confirm_password' => 'BaruBaru#1'], $h)->assertStatus(422)->assertJsonValidationErrors('old_password');
        $this->postJson('/api/v1/profile/password', ['old_password' => self::PASS, 'new_password' => 'pendek', 'confirm_password' => 'pendek'], $h)->assertStatus(422);
        $this->postJson('/api/v1/profile/password', ['old_password' => self::PASS, 'new_password' => 'BaruBaru#1', 'confirm_password' => 'beda'], $h)->assertStatus(422);
        $this->postJson('/api/v1/profile/password', ['old_password' => self::PASS, 'new_password' => 'BaruBaru#1', 'confirm_password' => 'BaruBaru#1'], $h)->assertOk();

        $this->assertSame(1, $user->tokens()->count()); // hanya perangkat yang dipakai yang tetap masuk
        $this->getJson('/api/v1/profile', $h)->assertOk();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/profile', ['Authorization' => "Bearer {$second}"])->assertStatus(401);
        $this->postJson('/api/v1/auth/login', ['email' => 'budi@sim.test', 'password' => self::PASS])->assertStatus(422);
        $this->postJson('/api/v1/auth/login', ['email' => 'budi@sim.test', 'password' => 'BaruBaru#1'])->assertOk();
    }

    public function test_lupa_dan_reset_kata_sandi(): void
    {
        $this->register();
        Notification::fake();
        $this->postJson('/api/v1/auth/forgot-password', ['email' => 'tidak-ada@sim.test'])->assertOk(); // jawaban sama, tidak membocorkan
        Notification::assertNothingSent();
        $this->postJson('/api/v1/auth/forgot-password', ['email' => 'budi@sim.test'])->assertOk();
        $user = User::where('email', 'budi@sim.test')->first();
        Notification::assertSentTo($user, \Illuminate\Auth\Notifications\ResetPassword::class);

        $token = Password::createToken($user);
        $this->postJson('/api/v1/auth/reset-password', ['token' => 'palsu', 'email' => 'budi@sim.test', 'password' => 'ResetBaru#1', 'password_confirmation' => 'ResetBaru#1'])->assertStatus(422);
        $this->postJson('/api/v1/auth/reset-password', ['token' => $token, 'email' => 'budi@sim.test', 'password' => 'ResetBaru#1', 'password_confirmation' => 'ResetBaru#1'])->assertOk();
        $this->postJson('/api/v1/auth/reset-password', ['token' => $token, 'email' => 'budi@sim.test', 'password' => 'Lagi#12345', 'password_confirmation' => 'Lagi#12345'])->assertStatus(422); // token sekali pakai
        $this->postJson('/api/v1/auth/login', ['email' => 'budi@sim.test', 'password' => 'ResetBaru#1'])->assertOk();
    }

    public function test_akun_nonaktif_langsung_keluar_dan_checklist_tersimpan(): void
    {
        $login = $this->register();
        $h = ['Authorization' => "Bearer {$login['token']}"];
        $item = $this->required[0];
        $this->postJson('/api/v1/my-checklist/toggle', ['item_id' => $item, 'checked' => true], $h)->assertOk();
        $this->assertTrue($this->getJson('/api/v1/my-checklist', $h)->json("progress.{$item}"));
        $this->postJson('/api/v1/my-checklist/toggle', ['item_id' => $item, 'checked' => false], $h)->assertOk();
        $this->assertFalse($this->getJson('/api/v1/my-checklist', $h)->json("progress.{$item}"));
        $this->postJson('/api/v1/my-checklist/toggle', ['item_id' => 99999, 'checked' => true], $h)->assertStatus(422);

        User::where('email', 'budi@sim.test')->update(['status' => 'inactive']);
        $this->app['auth']->forgetGuards(); // tes memakai satu aplikasi: buang pengguna yang tersimpan di memori
        $this->getJson('/api/v1/dashboard', $h)->assertStatus(401);
        $this->postJson('/api/v1/auth/login', ['email' => 'budi@sim.test', 'password' => self::PASS])->assertStatus(422);
    }
}
