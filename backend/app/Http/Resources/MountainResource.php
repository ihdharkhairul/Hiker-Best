<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MountainResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'location' => $this->location,
            'city' => $this->city,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'altitude' => $this->altitude,
            'difficulty' => $this->difficulty,
            'description' => $this->description,
            'trails' => $this->trails ?? [],
            'est_duration' => $this->est_duration,
            'ticket_price' => (float) $this->ticket_price,
            'quota' => $this->quota,
            'status' => $this->status,
            'views' => $this->views,
            'is_featured' => (bool) $this->is_featured,
            'bmkg_adm4' => $this->bmkg_adm4,
            'weather_area' => $this->weather_area,
            'has_offline_map' => (bool) $this->offline_map,
            'rating_avg' => isset($this->reviews_avg_rating) ? round((float) $this->reviews_avg_rating, 1) : 0.0,
            'rating_count' => (int) ($this->reviews_count ?? 0),
            'thumbnail_url' => $this->thumbnail
                ? (str_starts_with($this->thumbnail, 'http') ? $this->thumbnail : asset('storage/mountains/'.$this->thumbnail))
                : null,
            'images' => $this->whenLoaded('images', fn () => $this->images->map(fn ($i) => [
                'id' => $i->id,
                'url' => asset('storage/mountains/'.$i->path),
                'caption' => $i->caption,
            ])),
            'weather' => $this->whenLoaded('latestWeather'),
        ];
    }
}