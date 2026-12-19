<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'booking_code' => $this->booking_code,
            'hike_date' => $this->hike_date?->format('Y-m-d'),
            'hike_end_date' => $this->hike_end_date?->format('Y-m-d'),
            'participants' => $this->participants,
            'trail' => $this->trail,
            'hiking_type' => $this->hiking_type,
            'total_price' => (float) $this->total_price,
            'status' => $this->status,
            'payment_method' => $this->payment_method,
            'full_name' => $this->full_name,
            'nik' => $this->nik,
            'phone' => $this->phone,
            'email' => $this->email,
            'age' => $this->age,
            'gender' => $this->gender,
            'address' => $this->address,
            'blood_type' => $this->blood_type,
            'emergency_name' => $this->emergency_name,
            'emergency_phone' => $this->emergency_phone,
            'emergency_relation' => $this->emergency_relation,
            'experience' => $this->experience,
            'medical_notes' => $this->medical_notes,
            'notes' => $this->notes,
            'admin_notes' => $this->admin_notes,
            'approved_at' => $this->approved_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'mountain' => $this->whenLoaded('mountain', fn () => [
                'id' => $this->mountain->id,
                'name' => $this->mountain->name,
                'slug' => $this->mountain->slug,
                'altitude' => $this->mountain->altitude,
                'difficulty' => $this->mountain->difficulty,
                'thumbnail_url' => $this->mountain->thumbnail
                    ? (str_starts_with($this->mountain->thumbnail, 'http') ? $this->mountain->thumbnail : asset('storage/mountains/'.$this->mountain->thumbnail))
                    : null,
            ]),
            'user' => $this->whenLoaded('user', fn () => $this->user->only(['id', 'name', 'email', 'phone', 'username'])),
            'proof' => $this->whenLoaded('proof', fn () => $this->proof ? (new ProofResource($this->proof))->resolve() : null),
            'certificate' => $this->whenLoaded('certificate', fn () => $this->certificate?->only(['id', 'cert_number'])),
            'members' => $this->whenLoaded('members', fn () => $this->members->map(fn ($m) => $m->only([
                'position', 'full_name', 'nik', 'phone', 'email', 'age', 'gender', 'address', 'blood_type',
                'emergency_name', 'emergency_phone', 'emergency_relation', 'experience', 'medical_notes',
            ]))->values()),
            'checklist_ids' => $this->whenLoaded('bookingChecklist', fn () => $this->bookingChecklist
                ? json_decode($this->bookingChecklist->checklist_data, true) : []),
        ];
    }
}