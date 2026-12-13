<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProofResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'booking_id' => $this->booking_id,
            'photo_peak_url' => $this->photo_peak ? asset('storage/proofs/'.$this->photo_peak) : null,
            'photo_act_url' => $this->photo_act ? asset('storage/proofs/'.$this->photo_act) : null,
            'description' => $this->description,
            'status' => $this->status,
            'reject_note' => $this->reject_note,
            'verified_at' => $this->verified_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'user' => $this->whenLoaded('user', fn () => $this->user->only(['id', 'name', 'username'])),
            'booking' => $this->whenLoaded('booking', fn () => [
                'id' => $this->booking->id,
                'booking_code' => $this->booking->booking_code,
                'hike_date' => $this->booking->hike_date?->format('Y-m-d'),
                'mountain_name' => $this->booking->relationLoaded('mountain') ? $this->booking->mountain?->name : null,
            ]),
        ];
    }
}