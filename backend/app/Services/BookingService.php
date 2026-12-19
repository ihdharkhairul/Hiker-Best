<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\BookingChecklist;
use App\Models\Checklist;
use App\Models\ChecklistItem;
use App\Models\Mountain;
use App\Models\User;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

class BookingService
{
    /** Gabungan step1..step4 + simpan() pada Bookings.php lama. */
    public function create(User $user, array $data): Booking
    {
        return DB::transaction(function () use ($user, $data) {
            $mountain = Mountain::findOrFail($data['mountain_id']);
            abort_if($mountain->status !== 'open', 422, 'Gunung tidak tersedia.');

            // Step 2: semua item wajib pada checklist kategori ini harus dicentang
            $checked = array_map('intval', $data['checklist'] ?? []);
            $checklistIds = Checklist::where('category', $data['hiking_type'])->where('is_active', true)->pluck('id');
            $required = ChecklistItem::whereIn('checklist_id', $checklistIds)->where('is_required', true)->pluck('id')->all();
            abort_if(array_diff($required, $checked) !== [], 422, 'Semua item wajib harus dicentang sebelum melanjutkan.');

            $booking = Booking::create(Arr::except($data, ['checklist', 'members']) + [
                'booking_code' => $this->generateCode(),
                'user_id' => $user->id,
                'total_price' => $mountain->ticket_price * $data['participants'],
                'status' => 'pending',
            ]);

            BookingChecklist::create([
                'booking_id' => $booking->id,
                'hiking_type' => $data['hiking_type'],
                'checklist_data' => json_encode($checked),
            ]);

            // Anggota rombongan: peserta ke-2 dst. (ketua = peserta 1, datanya di tabel bookings)
            foreach (array_values($data['members'] ?? []) as $i => $member) {
                $booking->members()->create(Arr::only($member, [
                    'full_name', 'nik', 'phone', 'email', 'age', 'gender', 'address', 'blood_type',
                    'emergency_name', 'emergency_phone', 'emergency_relation', 'experience', 'medical_notes',
                ]) + ['position' => $i + 2]);
            }

            return $booking;
        });
    }

    private function generateCode(): string
    {
        do {
            $code = 'HB'.strtoupper(substr(md5(uniqid()), 0, 8));
        } while (Booking::where('booking_code', $code)->exists());

        return $code;
    }
}