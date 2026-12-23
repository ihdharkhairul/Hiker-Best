<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = ['name', 'username', 'email', 'password', 'role', 'phone', 'gender', 'birth_date', 'photo', 'status'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at' => 'datetime',
            'birth_date' => 'date',
            'is_super_admin' => 'boolean',
            'password' => 'hashed',
        ];
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function certificates()
    {
        return $this->hasMany(Certificate::class);
    }

    /** Gunung yang dikelola Admin Gunung. is_super_admin sengaja tidak masuk $fillable (tidak boleh diisi dari request). */
    public function managedMountains()
    {
        return $this->belongsToMany(Mountain::class, 'mountain_admins')->withTimestamps()->orderBy('mountains.name');
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === 'admin' && $this->is_super_admin;
    }

    /** @return array<int>|null null = semua gunung (Super Admin); array = hanya gunung ini (Admin Gunung, bisa kosong). */
    public function managedMountainIds(): ?array
    {
        if ($this->isSuperAdmin()) {
            return null;
        }

        return $this->managedMountains()->pluck('mountains.id')->map(fn ($id) => (int) $id)->all();
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /** Level reward berdasarkan jumlah sertifikat (sama seperti User_model::get_reward_level) */
    public function rewardLevel(): ?Reward
    {
        $count = $this->certificates()->count();

        return Reward::where('min_cert', '<=', $count)
            ->where(fn ($q) => $q->whereNull('max_cert')->orWhere('max_cert', '>=', $count))
            ->orderByDesc('min_cert')
            ->first();
    }
}