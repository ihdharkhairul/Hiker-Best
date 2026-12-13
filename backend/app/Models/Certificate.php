<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Certificate extends Model
{
    public $timestamps = false;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['hike_date' => 'date', 'issued_at' => 'datetime', 'is_valid' => 'boolean'];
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
}