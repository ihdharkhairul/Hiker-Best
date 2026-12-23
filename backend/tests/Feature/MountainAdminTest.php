<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Mountain;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** Super Admin vs Admin Gunung: lingkup data per gunung dan fitur khusus Super Admin. */
class MountainAdminTest extends TestCase
{
    use RefreshDatabase;

    private Mountain $a;
    private Mountain $b;
    private User $super;
    private User $adminA;
    private Booking $bookA;
    private Booking $bookB;

    protected function setUp(): void
    {
        parent::setUp();
        $this->a = $this->mountain('Gunung Alfa', 'gunung-alfa');
        $this->b = $this->mountain('Gunung Beta', 'gunung-beta');

        $this->super = $this->admin('super@hikerbest.id', true);
        $this->adminA = $this->admin('adminalfa@hikerbest.id', false);
        $this->adminA->managedMountains()->sync([$this->a->id]);

        $pendaki = User::factory()->create(['role' => 'user', 'status' => 'active']);
        $this->bookA = $this->booking($pendaki, $this->a, 'HBAAA001');
        $this->bookB = $this->booking($pendaki, $this->b, 'HBBBB001');
    }

    public function test_admin_gunung_hanya_melihat_booking_gunungnya(): void
    {
        Sanctum::actingAs($this->adminA);
        $codes = collect($this->getJson('/api/v1/admin/bookings')->assertOk()->json('data'))->pluck('booking_code');
        $this->assertEquals(['HBAAA001'], $codes->all());

        $this->getJson("/api/v1/admin/bookings/{$this->bookA->id}")->assertOk();
        $this->getJson("/api/v1/admin/bookings/{$this->bookB->id}")->assertStatus(403);
        $this->patchJson("/api/v1/admin/bookings/{$this->bookB->id}/approve")->assertStatus(403);
        $this->assertSame('pending', $this->bookB->fresh()->status);
    }

    public function test_admin_gunung_tidak_bisa_menulis_cuaca_gunung_lain_dan_gunung_dibatasi(): void
    {
        Sanctum::actingAs($this->adminA);
        $w = ['record_date' => '2026-12-25', 'temperature' => 18, 'humidity' => 70, 'weather_condition' => 'Cerah', 'is_safe' => true];
        $this->postJson('/api/v1/admin/weather', $w + ['mountain_id' => $this->b->id])->assertStatus(403);
        $this->postJson('/api/v1/admin/weather', $w + ['mountain_id' => $this->a->id])->assertCreated();

        $slugs = collect($this->getJson('/api/v1/admin/mountains')->assertOk()->json('data'))->pluck('slug');
        $this->assertEquals(['gunung-alfa'], $slugs->all());
        $this->getJson("/api/v1/admin/mountains/{$this->b->id}")->assertStatus(403);
        $this->postJson('/api/v1/admin/mountains', ['name' => 'Gunung Baru'])->assertStatus(403);
        $this->deleteJson("/api/v1/admin/mountains/{$this->a->id}")->assertStatus(403);
    }

    public function test_admin_gunung_ditolak_di_fitur_khusus_super_admin(): void
    {
        Sanctum::actingAs($this->adminA);
        foreach (['users', 'tips', 'equipment', 'checklists', 'admin-gunung'] as $path) {
            $this->getJson("/api/v1/admin/{$path}")->assertStatus(403);
        }
    }

    public function test_dashboard_admin_gunung_hanya_menghitung_gunungnya(): void
    {
        // Dashboard memakai MONTH() milik MySQL; SQLite untuk tes tidak punya, jadi didaftarkan.
        \DB::connection()->getPdo()->sqliteCreateFunction('MONTH', fn ($d) => (int) substr((string) $d, 5, 2));
        Sanctum::actingAs($this->adminA);
        $this->assertSame(1, $this->getJson('/api/v1/admin/dashboard')->assertOk()->json('total_bookings'));
        Sanctum::actingAs($this->super);
        $this->assertSame(2, $this->getJson('/api/v1/admin/dashboard')->assertOk()->json('total_bookings'));
    }

    public function test_super_admin_melihat_semua_dan_mengakses_fitur_global(): void
    {
        Sanctum::actingAs($this->super);
        $this->assertCount(2, $this->getJson('/api/v1/admin/bookings')->assertOk()->json('data'));
        $this->getJson('/api/v1/admin/users')->assertOk();
        $this->getJson('/api/v1/admin/tips')->assertOk();
        $this->getJson('/api/v1/admin/admin-gunung')->assertOk();
    }

    public function test_super_admin_membuat_mengubah_dan_menghapus_admin_gunung(): void
    {
        Sanctum::actingAs($this->super);
        $id = $this->postJson('/api/v1/admin/admin-gunung', [
            'name' => 'Admin Beta', 'email' => 'adminbeta@hikerbest.id', 'password' => 'RahasiaUji123', 'mountain_ids' => [$this->b->id],
        ])->assertCreated()->json('data.id') ?? User::where('email', 'adminbeta@hikerbest.id')->value('id');

        $baru = User::find($id);
        $this->assertSame('admin', $baru->role);
        $this->assertFalse((bool) $baru->is_super_admin);
        $this->assertEquals([$this->b->id], $baru->managedMountainIds());

        // Tanpa gunung ditolak
        $this->postJson('/api/v1/admin/admin-gunung', ['name' => 'X', 'email' => 'x@hikerbest.id', 'password' => 'RahasiaUji123', 'mountain_ids' => []])->assertStatus(422);

        // Ubah gunung, nonaktifkan, lalu hapus
        $this->putJson("/api/v1/admin/admin-gunung/{$id}", ['name' => 'Admin Beta', 'email' => 'adminbeta@hikerbest.id', 'mountain_ids' => [$this->a->id, $this->b->id]])->assertOk();
        $this->assertCount(2, $baru->fresh()->managedMountainIds());
        $this->patchJson("/api/v1/admin/admin-gunung/{$id}/toggle")->assertOk();
        $this->assertSame('inactive', $baru->fresh()->status);
        $this->deleteJson("/api/v1/admin/admin-gunung/{$id}")->assertNoContent();
        $this->assertNull(User::find($id));

        // Akun Super Admin tidak bisa disentuh lewat endpoint ini
        $this->deleteJson("/api/v1/admin/admin-gunung/{$this->super->id}")->assertStatus(404);
    }

    public function test_profil_admin_memuat_peran_dan_gunung(): void
    {
        Sanctum::actingAs($this->adminA);
        $me = $this->getJson('/api/v1/auth/me')->assertOk()->json();
        $me = $me['data'] ?? $me;
        $this->assertFalse($me['is_super_admin']);
        $this->assertSame('Gunung Alfa', $me['mountains'][0]['name']);
    }

    public function test_seeder_membuat_satu_admin_per_gunung_dan_idempoten(): void
    {
        config(['app.admin_default_password' => 'SandiUjiSeeder99']);
        $this->artisan('db:seed', ['--class' => 'MountainAdminSeeder'])->assertSuccessful();
        $this->artisan('db:seed', ['--class' => 'MountainAdminSeeder'])->assertSuccessful();

        $beta = User::where('email', 'adminbeta@hikerbest.id')->firstOrFail();
        $this->assertEquals([$this->b->id], $beta->managedMountainIds());
        $this->assertSame(1, User::where('email', 'adminbeta@hikerbest.id')->count());
        $this->assertTrue(\Hash::check('SandiUjiSeeder99', $beta->password));
    }

    private function mountain(string $name, string $slug): Mountain
    {
        return Mountain::forceCreate(['name' => $name, 'slug' => $slug, 'location' => 'Jabar', 'city' => 'Bandung', 'altitude' => 2000, 'ticket_price' => 1000, 'status' => 'open']);
    }

    private function admin(string $email, bool $super): User
    {
        $u = new User(['name' => $email, 'email' => $email, 'password' => 'x12345678']);
        $u->forceFill(['username' => explode('@', $email)[0], 'role' => 'admin', 'is_super_admin' => $super, 'status' => 'active'])->save();

        return $u;
    }

    private function booking(User $u, Mountain $m, string $code): Booking
    {
        return Booking::forceCreate(['user_id' => $u->id, 'mountain_id' => $m->id, 'booking_code' => $code, 'hiking_type' => 'tektok', 'hike_date' => now()->addDay()->toDateString(), 'participants' => 1, 'full_name' => 'A', 'nik' => '3201000000000001', 'phone' => '0812', 'emergency_name' => 'B', 'emergency_phone' => '0813', 'payment_method' => 'qris', 'total_price' => 1000, 'status' => 'pending']);
    }
}
