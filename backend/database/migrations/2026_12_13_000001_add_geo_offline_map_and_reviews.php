<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mountains', function (Blueprint $table) {
            $table->decimal('latitude', 10, 7)->nullable()->after('city');
            $table->decimal('longitude', 10, 7)->nullable()->after('latitude');
            $table->string('bmkg_adm4', 20)->nullable()->after('longitude');
            $table->string('weather_area', 150)->nullable()->after('bmkg_adm4');
            $table->string('offline_map')->nullable()->after('thumbnail');
        });

        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('mountain_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('booking_id')->nullable()->constrained()->nullOnDelete();
            $table->string('type', 20)->default('mountain'); // mountain | platform
            $table->string('category', 30)->nullable();
            $table->unsignedTinyInteger('rating');
            $table->string('title', 120)->nullable();
            $table->text('body');
            $table->json('photos')->nullable();
            $table->boolean('is_hidden')->default(false);
            $table->timestamps();

            $table->unique('booking_id');
            $table->index(['mountain_id', 'type', 'is_hidden']);
            $table->index(['type', 'category']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reviews');
        Schema::table('mountains', function (Blueprint $table) {
            $table->dropColumn(['latitude', 'longitude', 'bmkg_adm4', 'weather_area', 'offline_map']);
        });
    }
};