<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Anggota rombongan (peserta ke-2 dan seterusnya) pada satu booking. */
class BookingMember extends Model
{
    protected $guarded = ['id'];

    public function booking()
    {
        return $this->belongsTo(Booking::class);
    }
}
