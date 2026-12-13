<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Certificate;

class CertificateService
{
    /** Terbitkan sertifikat bila belum ada untuk booking ini. */
    public function issueFor(Booking $booking): ?Certificate
    {
        $exists = Certificate::where('user_id', $booking->user_id)->where('booking_id', $booking->id)->exists();
        if ($exists) {
            return null;
        }

        return Certificate::create([
            'cert_number' => $this->generateNumber(),
            'user_id' => $booking->user_id,
            'mountain_id' => $booking->mountain_id,
            'booking_id' => $booking->id,
            'hike_date' => $booking->hike_date,
        ]);
    }

    private function generateNumber(): string
    {
        do {
            $number = 'HB-CERT-'.date('Y').'-'.strtoupper(substr(md5(uniqid()), 0, 6));
        } while (Certificate::where('cert_number', $number)->exists());

        return $number;
    }
}