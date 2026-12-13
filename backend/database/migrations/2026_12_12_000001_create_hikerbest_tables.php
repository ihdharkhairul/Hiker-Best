<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 50)->nullable()->unique()->after('name');
            $table->string('role', 20)->default('user')->index()->after('email');
            $table->string('phone', 20)->nullable();
            $table->enum('gender', ['L', 'P'])->nullable();
            $table->date('birth_date')->nullable();
            $table->string('photo')->nullable();
            $table->string('status', 20)->default('active');
            $table->timestamp('last_login_at')->nullable();
        });

        Schema::create('mountains', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 120)->unique();
            $table->string('location', 150);
            $table->string('city', 100);
            $table->unsignedSmallInteger('altitude');
            $table->string('difficulty', 20)->default('Sedang');
            $table->text('description')->nullable();
            $table->json('trails')->nullable();
            $table->string('est_duration', 50)->nullable();
            $table->decimal('ticket_price', 10, 2)->default(0);
            $table->unsignedSmallInteger('quota')->default(100);
            $table->string('status', 20)->default('open');
            $table->string('thumbnail')->nullable();
            $table->unsignedInteger('views')->default(0);
            $table->boolean('is_featured')->default(false);
            $table->timestamps();
        });

        Schema::create('mountain_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mountain_id')->constrained()->cascadeOnDelete();
            $table->string('path');
            $table->string('caption', 200)->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('booking_code', 20)->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('mountain_id')->constrained()->restrictOnDelete();
            $table->date('hike_date')->index();
            $table->date('hike_end_date')->nullable();
            $table->unsignedTinyInteger('participants')->default(1);
            $table->string('trail', 100)->nullable();
            $table->string('hiking_type', 10)->default('tektok');
            $table->string('full_name', 100)->nullable();
            $table->string('nik', 20)->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('email', 100)->nullable();
            $table->unsignedTinyInteger('age')->nullable();
            $table->string('gender', 10)->nullable();
            $table->text('address')->nullable();
            $table->string('blood_type', 5)->nullable();
            $table->string('emergency_name', 100)->nullable();
            $table->string('emergency_phone', 20)->nullable();
            $table->string('emergency_relation', 50)->nullable();
            $table->string('experience', 50)->nullable();
            $table->text('medical_notes')->nullable();
            $table->string('payment_method', 20)->nullable();
            $table->decimal('total_price', 12, 2)->default(0);
            $table->string('status', 20)->default('pending')->index();
            $table->text('notes')->nullable();
            $table->text('admin_notes')->nullable();
            $table->unsignedBigInteger('approved_by')->nullable();
            $table->dateTime('approved_at')->nullable();
            $table->timestamps();
        });

        Schema::create('weather_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mountain_id')->constrained()->cascadeOnDelete();
            $table->date('record_date');
            $table->decimal('temperature', 4, 1);
            $table->unsignedTinyInteger('humidity');
            $table->decimal('wind_speed', 5, 1)->default(0);
            $table->string('weather_condition', 30)->default('Cerah');
            $table->boolean('is_safe')->default(true);
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->index(['mountain_id', 'record_date']);
        });

        Schema::create('tips', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->string('slug', 220)->unique();
            $table->string('thumbnail')->nullable();
            $table->longText('content');
            $table->string('category', 30)->default('Persiapan');
            $table->unsignedBigInteger('author_id')->nullable();
            $table->unsignedInteger('views')->default(0);
            $table->string('status', 20)->default('published')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tips');
        Schema::dropIfExists('weather_records');
        Schema::dropIfExists('bookings');
        Schema::dropIfExists('mountain_images');
        Schema::dropIfExists('mountains');
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['username']);
            $table->dropIndex(['role']);
            $table->dropColumn(['username', 'role', 'phone', 'gender', 'birth_date', 'photo', 'status', 'last_login_at']);
        });
    }
};