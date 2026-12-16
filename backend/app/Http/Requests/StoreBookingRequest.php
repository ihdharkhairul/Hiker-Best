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
            'nik' => ['required', 'string', 'max:20'],
            'phone' => ['required', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:100'],
            'age' => ['nullable', 'integer', 'min:1', 'max:120'],
            'gender' => ['nullable', 'string', 'max:10'],
            'address' => ['nullable', 'string'],
            'blood_type' => ['nullable', 'string', 'max:5'],
            'hike_date' => ['required', 'date', 'after_or_equal:today'],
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
        return ['payment_method.required' => 'Pilih metode pembayaran.'];
    }
}