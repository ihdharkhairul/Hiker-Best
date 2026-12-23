<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'username' => $this->username,
            'email' => $this->email,
            'role' => $this->role,
            'is_super_admin' => $this->role === 'admin' ? (bool) $this->is_super_admin : false,
            'mountains' => $this->whenLoaded('managedMountains', fn () => $this->managedMountains->map(fn ($m) => ['id' => $m->id, 'name' => $m->name, 'slug' => $m->slug])->values()),
            'phone' => $this->phone,
            'gender' => $this->gender,
            'birth_date' => $this->birth_date?->format('Y-m-d'),
            'status' => $this->status,
            'photo' => $this->photo,
            'photo_url' => $this->photo ? asset('storage/profiles/'.$this->photo) : null,
            'last_login_at' => $this->last_login_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}