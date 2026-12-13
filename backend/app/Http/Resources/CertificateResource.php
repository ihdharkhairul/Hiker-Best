<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CertificateResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'cert_number' => $this->cert_number,
            'hike_date' => $this->hike_date?->format('Y-m-d'),
            'issued_at' => $this->issued_at?->toISOString(),
            'is_valid' => (bool) $this->is_valid,
            'booking_id' => $this->booking_id,
            'user' => $this->whenLoaded('user', fn () => $this->user->only(['id', 'name', 'email'])),
            'mountain' => $this->whenLoaded('mountain', fn () => $this->mountain->only(['id', 'name', 'slug', 'altitude', 'location', 'difficulty'])),
        ];
    }
}