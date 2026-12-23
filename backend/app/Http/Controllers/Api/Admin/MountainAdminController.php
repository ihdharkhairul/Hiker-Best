<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Support\Activity;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Kelola Admin Gunung (hanya Super Admin; lihat grup middleware "super" di routes/api.php).
 * Admin Gunung = role "admin" dengan is_super_admin = false, terhubung ke gunung lewat tabel mountain_admins.
 * Akun Super Admin tidak bisa diubah atau dihapus lewat endpoint ini.
 */
class MountainAdminController extends Controller
{
    public function index(Request $request)
    {
        $admins = User::where('role', 'admin')->where('is_super_admin', false)
            ->with('managedMountains:id,name,slug')
            ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($request->query('q'), fn ($q, $t) => $q->where(fn ($w) => $w->where('name', 'like', "%{$t}%")->orWhere('email', 'like', "%{$t}%")))
            ->orderBy('name')
            ->paginate(min($request->integer('per_page', 50), 100));

        return UserResource::collection($admins);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:120', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'phone' => ['nullable', 'string', 'max:20'],
            'status' => ['nullable', 'in:active,inactive'],
            'mountain_ids' => ['required', 'array', 'min:1'],
            'mountain_ids.*' => ['integer', 'distinct', 'exists:mountains,id'],
        ], [
            'mountain_ids.required' => 'Pilih minimal satu gunung untuk admin ini.',
            'mountain_ids.min' => 'Pilih minimal satu gunung untuk admin ini.',
        ]);

        $admin = new User(Arr::only($data, ['name', 'email', 'password', 'phone']));
        $admin->forceFill([
            'username' => $this->makeUsername($data['email']),
            'role' => 'admin',
            'is_super_admin' => false,
            'status' => $data['status'] ?? 'active',
        ])->save();
        $admin->managedMountains()->sync($data['mountain_ids']);

        Activity::log($request, 'create_mountain_admin', 'users', "Tambah Admin Gunung: {$admin->email}");

        return (new UserResource($admin->load('managedMountains:id,name,slug')))->response()->setStatusCode(201);
    }

    public function update(Request $request, User $admin)
    {
        $this->ensureMountainAdmin($admin);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:120', Rule::unique('users', 'email')->ignore($admin->id)],
            'password' => ['nullable', 'string', 'min:8'],
            'phone' => ['nullable', 'string', 'max:20'],
            'status' => ['nullable', 'in:active,inactive'],
            'mountain_ids' => ['required', 'array', 'min:1'],
            'mountain_ids.*' => ['integer', 'distinct', 'exists:mountains,id'],
        ], [
            'mountain_ids.required' => 'Pilih minimal satu gunung untuk admin ini.',
            'mountain_ids.min' => 'Pilih minimal satu gunung untuk admin ini.',
        ]);

        $fill = Arr::only($data, ['name', 'email', 'phone']);
        if (! empty($data['password'])) {
            $fill['password'] = $data['password'];
        }
        if (! empty($data['status'])) {
            $fill['status'] = $data['status'];
        }
        $admin->forceFill($fill)->save();
        $admin->managedMountains()->sync($data['mountain_ids']);

        if ($admin->status !== 'active' || ! empty($data['password'])) {
            $admin->tokens()->delete(); // nonaktif atau sandi diganti: keluarkan dari semua perangkat
        }
        Activity::log($request, 'update_mountain_admin', 'users', "Update Admin Gunung ID:{$admin->id}");

        return new UserResource($admin->fresh('managedMountains:id,name,slug'));
    }

    public function toggle(Request $request, User $admin)
    {
        $this->ensureMountainAdmin($admin);
        $admin->forceFill(['status' => $admin->status === 'active' ? 'inactive' : 'active'])->save();
        if ($admin->status !== 'active') {
            $admin->tokens()->delete();
        }
        Activity::log($request, 'toggle_mountain_admin', 'users', "Ubah status Admin Gunung ID:{$admin->id} menjadi {$admin->status}");

        return new UserResource($admin->load('managedMountains:id,name,slug'));
    }

    public function destroy(Request $request, User $admin)
    {
        $this->ensureMountainAdmin($admin);
        $id = $admin->id;
        $admin->tokens()->delete();
        $admin->delete();
        Activity::log($request, 'delete_mountain_admin', 'users', "Hapus Admin Gunung ID:{$id}");

        return response()->noContent();
    }

    private function ensureMountainAdmin(User $admin): void
    {
        abort_unless($admin->role === 'admin' && ! $admin->is_super_admin, 404, 'Admin Gunung tidak ditemukan.');
    }

    private function makeUsername(string $email): string
    {
        $base = Str::of(Str::before($email, '@'))->lower()->replaceMatches('/[^a-z0-9]/', '')->limit(40, '')->toString() ?: 'admin';
        $name = $base;
        for ($i = 2; User::where('username', $name)->exists(); $i++) {
            $name = $base.$i;
        }

        return $name;
    }
}
