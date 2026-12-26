<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'mountain_id' => ['required', 'exists:mountains,id'],
            'hiking_type' => ['required', Rule::in(['tektok', 'camp'])],
            'checklist' => ['nullable', 'array'],
            'checklist.*' => ['integer'],
            'full_name' => ['required', 'string', 'max:100'],
            'nik' => ['required', 'string', 'regex:/^\d{16}$/'],
            'phone' => ['required', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:100'],
            'age' => ['nullable', 'integer', 'min:1', 'max:120'],
            'gender' => ['nullable', 'string', 'max:10'],
            'address' => ['nullable', 'string'],
            'blood_type' => ['nullable', 'string', 'max:5'],
            'hike_date' => ['required', 'date', 'after_or_equal:'.now('Asia/Jakarta')->toDateString()],
            'hike_end_date' => ['nullable', 'date', 'after_or_equal:hike_date'],
            'trail' => ['nullable', 'string', 'max:100'],
            'participants' => ['required', 'integer', 'min:1', 'max:100'],
            'emergency_name' => ['required', 'string', 'max:100'],
            'emergency_phone' => ['required', 'string', 'max:20'],
            'emergency_relation' => ['nullable', 'string', 'max:50'],
            'experience' => ['nullable', 'string', 'max:50'],
            'medical_notes' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
            'payment_method' => ['required', Rule::in(['transfer_bank', 'ewallet', 'qris', 'tunai'])],

            // Anggota rombongan: wajib bila peserta lebih dari 1 (jumlahnya = peserta - 1). Untuk 1 peserta boleh dikosongkan.
            'members' => [\Illuminate\Validation\Rule::requiredIf((int) $this->input('participants', 1) > 1), 'array', 'size:'.max(0, (int) $this->input('participants', 1) - 1)],
            'members.*.full_name' => ['required', 'string', 'max:100'],
            'members.*.nik' => ['required', 'string', 'regex:/^\d{16}$/', 'distinct', 'different:nik'],
            'members.*.phone' => ['required', 'string', 'max:20'],
            'members.*.email' => ['nullable', 'email', 'max:100'],
            'members.*.age' => ['nullable', 'integer', 'min:1', 'max:120'],
            'members.*.gender' => ['nullable', 'string', 'max:10'],
            'members.*.address' => ['nullable', 'string'],
            'members.*.blood_type' => ['nullable', 'string', 'max:5'],
            'members.*.emergency_name' => ['required', 'string', 'max:100'],
            'members.*.emergency_phone' => ['required', 'string', 'max:20'],
            'members.*.emergency_relation' => ['nullable', 'string', 'max:50'],
            'members.*.experience' => ['nullable', 'string', 'max:50'],
            'members.*.medical_notes' => ['nullable', 'string'],
        ];
    }

    public function attributes(): array
    {
        return [
            'full_name' => 'Nama Lengkap', 'nik' => 'NIK', 'phone' => 'No. HP', 'hike_date' => 'Tanggal Mendaki',
            'participants' => 'Jumlah Peserta', 'emergency_name' => 'Nama Kontak Darurat',
            'emergency_phone' => 'HP Kontak Darurat', 'payment_method' => 'Metode pembayaran',
        ];
    }

    public function messages(): array
    {
        return [
            'payment_method.required' => 'Pilih metode pembayaran.',
            'members.size' => 'Data anggota rombongan harus diisi untuk semua peserta selain ketua.',
            'members.*.full_name.required' => 'Nama lengkap setiap anggota wajib diisi.',
            'members.*.nik.required' => 'NIK setiap anggota wajib diisi.',
            'members.*.nik.regex' => 'NIK setiap anggota harus 16 digit angka.',
            'members.*.nik.distinct' => 'NIK anggota rombongan tidak boleh sama.',
            'members.*.nik.different' => 'NIK anggota tidak boleh sama dengan NIK ketua.',
            'nik.regex' => 'NIK harus 16 digit angka.',
            'members.*.phone.required' => 'No. HP setiap anggota wajib diisi.',
            'members.*.emergency_name.required' => 'Nama kontak darurat setiap anggota wajib diisi.',
            'members.*.emergency_phone.required' => 'HP kontak darurat setiap anggota wajib diisi.',
        ];
    }
}