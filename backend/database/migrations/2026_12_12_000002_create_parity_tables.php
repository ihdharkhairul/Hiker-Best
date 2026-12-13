<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Proyek lama: hapus gunung ikut menghapus booking-nya (ON DELETE CASCADE)
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropForeign(['mountain_id']);
            $table->foreign('mountain_id')->references('id')->on('mountains')->cascadeOnDelete();
        });

        Schema::create('rewards', function (Blueprint $table) {
            $table->id();
            $table->string('name', 60);
            $table->string('label', 80);
            $table->string('icon', 10);
            $table->unsignedTinyInteger('min_cert');
            $table->unsignedTinyInteger('max_cert')->nullable();
            $table->string('color', 30)->default('#10b981');
            $table->string('description', 200)->nullable();
        });

        Schema::create('checklists', function (Blueprint $table) {
            $table->id();
            $table->string('title', 150);
            $table->string('category', 50)->default('tektok');
            $table->string('description', 255)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('checklist_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('checklist_id')->constrained()->cascadeOnDelete();
            $table->string('item', 200);
            $table->boolean('is_required')->default(true);
            $table->unsignedTinyInteger('sort_order')->default(0);
        });

        Schema::create('user_checklists', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('checklist_item_id')->constrained('checklist_items')->cascadeOnDelete();
            $table->foreignId('booking_id')->nullable()->constrained()->cascadeOnDelete();
            $table->boolean('is_checked')->default(false);
            $table->dateTime('checked_at')->nullable();
        });

        Schema::create('booking_checklists', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->string('hiking_type', 10);
            $table->text('checklist_data');
            $table->timestamps();
        });

        Schema::create('hiking_proofs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('photo_peak')->nullable();
            $table->string('photo_act')->nullable();
            $table->text('description')->nullable();
            $table->string('status', 20)->default('pending')->index();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('verified_at')->nullable();
            $table->text('reject_note')->nullable();
            $table->timestamps();
        });

        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->string('cert_number', 30)->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('mountain_id')->constrained()->cascadeOnDelete();
            $table->foreignId('booking_id')->nullable()->constrained()->nullOnDelete();
            $table->date('hike_date');
            $table->timestamp('issued_at')->useCurrent();
            $table->string('qr_code')->nullable();
            $table->boolean('is_valid')->default(true);
        });

        Schema::create('equipment', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('category', 20)->default('Wajib');
            $table->text('description')->nullable();
            $table->boolean('is_essential')->default(false);
            $table->timestamps();
        });

        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action', 100);
            $table->string('module', 50)->nullable();
            $table->text('detail')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        DB::table('rewards')->insert([
            ['name' => 'bronze_hiker', 'label' => 'Bronze Hiker', 'icon' => '🥉', 'min_cert' => 1, 'max_cert' => 3, 'color' => '#cd7f32', 'description' => 'Pendaki pemula yang telah menaklukkan 1-3 gunung'],
            ['name' => 'silver_hiker', 'label' => 'Silver Hiker', 'icon' => '🥈', 'min_cert' => 4, 'max_cert' => 7, 'color' => '#c0c0c0', 'description' => 'Pendaki menengah yang telah menaklukkan 4-7 gunung'],
            ['name' => 'gold_hiker', 'label' => 'Gold Hiker', 'icon' => '🥇', 'min_cert' => 8, 'max_cert' => 15, 'color' => '#ffd700', 'description' => 'Pendaki berpengalaman yang telah menaklukkan 8-15 gunung'],
            ['name' => 'expert_hiker', 'label' => 'Expert Hiker', 'icon' => '🏆', 'min_cert' => 16, 'max_cert' => null, 'color' => '#10b981', 'description' => 'Pendaki expert yang telah menaklukkan 16+ gunung'],
        ]);
    }

    public function down(): void
    {
        foreach (['activity_logs', 'equipment', 'certificates', 'hiking_proofs', 'booking_checklists', 'user_checklists', 'checklist_items', 'checklists', 'rewards'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};