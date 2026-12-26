<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CertificateResource;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    public function show(Request $request): array
    {
        return (new UserResource($request->user()))->resolve();
    }

    public function update(Request $request): array
    {
        $user = $request->user();
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:20'],
            'gender' => ['nullable', 'in:L,P'],
            'birth_date' => ['nullable', 'date'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('photo')) {
            if ($user->photo) {
                Storage::disk('public')->delete('profiles/'.$user->photo);
            }
            $data['photo'] = basename($request->file('photo')->store('profiles', 'public'));
        }

        $user->update($data);

        return (new UserResource($user->fresh()))->resolve();
    }

    public function password(Request $request): array
    {
        $data = $request->validate([
            'old_password' => ['required', 'string'],
            'new_password' => ['required', 'string'],
            'confirm_password' => ['required', 'string'],
        ]);
        $user = $request->user();

        if (! Hash::check($data['old_password'], $user->password)) {
            throw ValidationException::withMessages(['old_password' => 'Password lama salah.']);
        }
        if ($data['new_password'] !== $data['confirm_password']) {
            throw ValidationException::withMessages(['confirm_password' => 'Konfirmasi password tidak cocok.']);
        }
        if (strlen($data['new_password']) < 8) {
            throw ValidationException::withMessages(['new_password' => 'Password minimal 8 karakter.']);
        }

        $user->update(['password' => $data['new_password']]);
        // Perangkat lain ikut keluar; perangkat yang sedang dipakai tetap masuk.
        $currentId = data_get($request->user()->currentAccessToken(), 'id');
        $user->tokens()->when($currentId, fn ($q) => $q->where('id', '!=', $currentId))->delete();

        return ['message' => 'Password berhasil diubah.'];
    }

    /** Riwayat pendakian = daftar sertifikat. */
    public function history(Request $request)
    {
        return CertificateResource::collection(
            $request->user()->certificates()->with('mountain:id,name,slug,altitude,location,difficulty')->latest('issued_at')->get()
        );
    }
}