<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    // Selalu isi lewat $request->validated(), jangan $request->all()
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'hike_date' => 'date',
            'hike_end_date' => 'date',
            'approved_at' => 'datetime',
            'total_price' => 'decimal:2',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function mountain()
    {
        return $this->belongsTo(Mountain::class);
    }

    public function proof()
    {
        return $this->hasOne(HikingProof::class);
    }

    public function bookingChecklist()
    {
        return $this->hasOne(BookingChecklist::class);
    }

    /** Anggota rombongan selain ketua, urut sesuai nomor peserta. */
    public function members()
    {
        return $this->hasMany(BookingMember::class)->orderBy('position');
    }

    public function certificate()
    {
        return $this->hasOne(Certificate::class);
    }
}