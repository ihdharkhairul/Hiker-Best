<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Mountain extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'trails' => 'array',
            'is_featured' => 'boolean',
            'latitude' => 'float',
            'longitude' => 'float',
        ];
    }

    public function images()
    {
        return $this->hasMany(MountainImage::class)->orderBy('sort_order');
    }

    public function admins()
    {
        return $this->belongsToMany(User::class, 'mountain_admins')->withTimestamps();
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class)->where('type', 'mountain');
    }

    public function latestWeather()
    {
        return $this->hasOne(WeatherRecord::class)->latestOfMany();
    }

    /** Menambahkan reviews_avg_rating & reviews_count (hanya ulasan yang tampil). */
    public function scopeWithRating($query)
    {
        $visible = fn ($q) => $q->where('is_hidden', false);

        return $query->withAvg(['reviews as reviews_avg_rating' => $visible], 'rating')
            ->withCount(['reviews as reviews_count' => $visible]);
    }

    public function scopeSearch($query, ?string $term)
    {
        return $term
            ? $query->where(fn ($w) => $w->where('name', 'like', "%{$term}%")
                ->orWhere('city', 'like', "%{$term}%")
                ->orWhere('location', 'like', "%{$term}%"))
            : $query;
    }
}