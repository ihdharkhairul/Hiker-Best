<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WeatherRecord extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'record_date' => 'date:Y-m-d',
            'temperature' => 'float',
            'wind_speed' => 'float',
            'is_safe' => 'boolean',
        ];
    }

    public function mountain()
    {
        return $this->belongsTo(Mountain::class);
    }
}