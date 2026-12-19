<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Anggota rombongan per booking (selain ketua). Data ketua tetap di tabel bookings seperti sebelumnya.
 * Kolom sama dengan data ketua agar setiap pendaki tercatat lengkap untuk izin dan keselamatan.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('booking_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('position')->default(2);
            $table->string('full_name', 100);
            $table->string('nik', 20);
            $table->string('phone', 20);
            $table->string('email', 100)->nullable();
            $table->unsignedTinyInteger('age')->nullable();
            $table->string('gender', 10)->nullable();
            $table->text('address')->nullable();
            $table->string('blood_type', 5)->nullable();
            $table->string('emergency_name', 100);
            $table->string('emergency_phone', 20);
            $table->string('emergency_relation', 50)->nullable();
            $table->string('experience', 50)->nullable();
            $table->text('medical_notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_members');
    }
};
