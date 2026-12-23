<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Hak akses admin berjenjang:
 * - users.role tetap 'admin' untuk semua admin (web dan mobile tidak berubah);
 * - users.is_super_admin = true  -> Super Admin, melihat semua gunung dan mengelola Admin Gunung;
 * - users.is_super_admin = false -> Admin Gunung, hanya gunung yang tercatat di tabel mountain_admins.
 * Admin yang sudah ada saat migrasi dijalankan otomatis menjadi Super Admin.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_super_admin')->default(false)->after('role');
        });

        DB::table('users')->where('role', 'admin')->update(['is_super_admin' => true]);

        Schema::create('mountain_admins', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('mountain_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->primary(['user_id', 'mountain_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mountain_admins');
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('is_super_admin');
        });
    }
};
