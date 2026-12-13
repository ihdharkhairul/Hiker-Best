<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class Tip extends Model
{
    protected $guarded = ['id'];

    protected $appends = ['thumbnail_url'];

    protected function thumbnailUrl(): Attribute
    {
        return Attribute::get(fn () => $this->thumbnail ? asset('storage/tips/'.$this->thumbnail) : null);
    }

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}