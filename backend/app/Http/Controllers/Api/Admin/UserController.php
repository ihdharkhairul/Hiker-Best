<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Support\Activity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $users = User::where('role', 'user')
            ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($request->query('q'), fn ($q, $t) => $q->where(fn ($w) => $w
                ->where('name', 'like', "%{$t}%")->orWhere('email', 'like', "%{$t}%")->orWhere('username', 'like', "%{$t}%")))
            ->latest()
            ->paginate(min($request->integer('per_page', 15), 100));

        return UserResource::collection($users);
    }

    public function show(User $user)
    {
        return new UserResource($user);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'username' => ['required', 'string', 'max:50', 'unique:users,username'],
            'email' => ['required', 'email', 'max:120', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'gender' => ['nullable', 'in:L,P'],
            'birth_date' => ['nullable', 'date'],
            'phone' => ['nullable', 'string', 'max:20'],
            'status' => ['nullable', 'in:active,inactive,banned'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $data['role'] = 'user';
        $data['status'] ??= 'active';
        if ($request->hasFile('photo')) {
            $data['photo'] = basename($request->file('photo')->store('profiles', 'public'));
        }

        $user = User::create($data);
        Activity::log($request, 'create_user', 'users', 'Tambah user: '.$user->username);

        return (new UserResource($user))->response()->setStatusCode(201);
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:120', Rule::unique('users', 'email')->ignore($user->id)],
            'gender' => ['nullable', 'in:L,P'],
            'birth_date' => ['nullable', 'date'],
            'phone' => ['nullable', 'string', 'max:20'],
            'status' => ['nullable', 'in:active,inactive,banned'],
            'password' => ['nullable', 'string', 'min:8'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if (empty($data['password'])) {
            unset($data['password']);
        }
        if (empty($data['status'])) {
            unset($data['status']);
        }
        if ($request->hasFile('photo')) {
            if ($user->photo) {
                Storage::disk('public')->delete('profiles/'.$user->photo);
            }
            $data['photo'] = basename($request->file('photo')->store('profiles', 'public'));
        }

        abort_if($user->id === $request->user()->id && ($data['status'] ?? 'active') !== 'active', 422, 'Tidak bisa menonaktifkan akun sendiri.');

        $user->update($data);
        if ($user->status !== 'active') {
            $user->tokens()->delete(); // keluarkan dari semua perangkat, sama seperti tombol toggle
        }
        Activity::log($request, 'update_user', 'users', "Update user ID:{$user->id}");

        return new UserResource($user->fresh());
    }

    public function destroy(Request $request, User $user)
    {
        abort_if($user->id === $request->user()->id, 422, 'Tidak bisa menghapus akun sendiri.');

        if ($user->photo) {
            Storage::disk('public')->delete('profiles/'.$user->photo);
        }
        $id = $user->id;
        $user->delete();
        Activity::log($request, 'delete_user', 'users', "Hapus user ID:{$id}");

        return response()->noContent();
    }

    public function toggle(Request $request, User $user)
    {
        abort_if($user->id === $request->user()->id, 422, 'Tidak bisa menonaktifkan akun sendiri.');
        $user->update(['status' => $user->status === 'active' ? 'inactive' : 'active']);
        if ($user->status !== 'active') {
            $user->tokens()->delete();
        }

        return new UserResource($user->fresh());
    }
}