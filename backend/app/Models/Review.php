<?php

namespace App\Models;

use App\Support\MaskName;
use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    public const MOUNTAIN_CATEGORIES = ['Jalur', 'Pemandangan', 'Fasilitas', 'Keamanan', 'Kebersihan', 'Pelayanan'];

    public const PLATFORM_CATEGORIES = ['Booking', 'Aplikasi', 'Layanan', 'Saran'];

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['photos' => 'array', 'is_hidden' => 'boolean', 'rating' => 'integer'];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function mountain()
    {
        return $this->belongsTo(Mountain::class);
    }

    public function booking()
    {
        return $this->belongsTo(Booking::class);
    }

    public function scopeVisible($query)
    {
        return $query->where('is_hidden', false);
    }

    /** @return list<string> */
    public function photoUrls(): array
    {
        return array_values(array_map(fn ($p) => asset('storage/reviews/'.$p), $this->photos ?? []));
    }

    /** Bentuk JSON: publik = nama disensor, admin = nama asli + info akun. */
    public function present(bool $admin = false): array
    {
        $data = [
            'id' => $this->id,
            'type' => $this->type,
            'category' => $this->category,
            'rating' => $this->rating,
            'title' => $this->title,
            'body' => $this->body,
            'photos' => $this->photoUrls(),
            'author' => $admin ? ($this->user?->name ?? 'Pengguna dihapus') : MaskName::make($this->user?->name),
            'verified' => $this->type === 'mountain' && $this->booking_id !== null,
            'created_at' => $this->created_at?->toISOString(),
        ];

        if ($admin) {
            $data += [
                'is_hidden' => $this->is_hidden,
                'user' => $this->user ? ['id' => $this->user->id, 'name' => $this->user->name, 'email' => $this->user->email] : null,
                'mountain' => $this->mountain ? ['id' => $this->mountain->id, 'name' => $this->mountain->name, 'slug' => $this->mountain->slug] : null,
            ];
        }

        return $data;
    }
}