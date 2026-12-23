<?php

use App\Http\Controllers\Api\Admin as A;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Auth\PasswordResetController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\CertificateController;
use App\Http\Controllers\Api\CertificateVerifyController;
use App\Http\Controllers\Api\ChecklistController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EquipmentController;
use App\Http\Controllers\Api\HomeController;
use App\Http\Controllers\Api\MountainController;
use App\Http\Controllers\Api\LiveWeatherController;
use App\Http\Controllers\Api\OfflineMapController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ProofFileController;
use App\Http\Controllers\Api\RewardController;
use App\Http\Controllers\Api\TipController;
use App\Http\Controllers\Api\WeatherController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // ===== Publik =====
    Route::post('auth/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
    Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('auth/forgot-password', [PasswordResetController::class, 'forgot'])->middleware('throttle:5,1');
    Route::post('auth/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:10,1');

    Route::get('home', HomeController::class);
    Route::get('mountains', [MountainController::class, 'index']);
    Route::get('mountains/{mountain:slug}', [MountainController::class, 'show']);
    Route::get('tips', [TipController::class, 'index']);
    Route::get('tips/{tip:slug}', [TipController::class, 'show']);
    Route::get('weather', WeatherController::class);
    Route::get('weather/live', [LiveWeatherController::class, 'index']);
    Route::get('mountains/{mountain:slug}/weather', [LiveWeatherController::class, 'show']);
    Route::get('mountains/{mountain:slug}/reviews', [ReviewController::class, 'mountain']);
    Route::get('reviews/platform', [ReviewController::class, 'platform']);
Route::get('reviews/latest', [ReviewController::class, 'latest']);
    Route::get('certificates/verify/{number}', CertificateVerifyController::class);

    // Foto bukti pendakian (privat): hanya bisa dibuka lewat link bertanda tangan yang diberikan API.
    Route::get('files/proofs/{name}', ProofFileController::class)->name('proof.file')->middleware('signed:relative')->where('name', '[A-Za-z0-9._-]+');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('auth/me', [AuthController::class, 'me']);
        Route::post('auth/logout', [AuthController::class, 'logout']);

        // ===== Area pendaki (user) =====
        Route::middleware('role:user')->group(function () {
            Route::get('dashboard', DashboardController::class);

            Route::get('bookings', [BookingController::class, 'index']);
            Route::post('bookings', [BookingController::class, 'store']);
            Route::get('bookings/{booking}', [BookingController::class, 'show']);
            Route::patch('bookings/{booking}/cancel', [BookingController::class, 'cancel']);
            Route::post('bookings/{booking}/proof', [BookingController::class, 'proof']);

            Route::get('checklists', [ChecklistController::class, 'forType']);
            Route::get('my-checklist', [ChecklistController::class, 'index']);
            Route::post('my-checklist/toggle', [ChecklistController::class, 'toggle']);

            Route::get('rewards', RewardController::class);
            Route::get('equipment', EquipmentController::class);

            Route::get('profile', [ProfileController::class, 'show']);
            Route::post('profile', [ProfileController::class, 'update']);
            Route::post('profile/password', [ProfileController::class, 'password']);
            Route::get('history', [ProfileController::class, 'history']);

            Route::get('certificates', [CertificateController::class, 'index']);
            Route::get('certificates/{certificate}', [CertificateController::class, 'show']);

            Route::get('my/reviews', [ReviewController::class, 'mine']);
            Route::get('my/reviewable', [ReviewController::class, 'reviewable']);
            Route::post('reviews', [ReviewController::class, 'store'])->middleware('throttle:20,1');
            Route::post('reviews/{review}', [ReviewController::class, 'update']); // POST: multipart (foto)
            Route::delete('reviews/{review}', [ReviewController::class, 'destroy']);
            Route::get('bookings/{booking}/offline-map', OfflineMapController::class);
        });

        // ===== Admin =====
        Route::middleware('role:admin')->prefix('admin')->group(function () {
            Route::get('dashboard', A\DashboardController::class);


            Route::get('mountains', [A\MountainController::class, 'index']);
            Route::get('mountains/{mountain}', [A\MountainController::class, 'show']);
            Route::post('mountains/{mountain}', [A\MountainController::class, 'update']); // POST: multipart

            Route::get('bookings', [A\BookingController::class, 'index']);
            Route::get('bookings/{booking}', [A\BookingController::class, 'show']);
            Route::patch('bookings/{booking}/approve', [A\BookingController::class, 'approve']);
            Route::patch('bookings/{booking}/reject', [A\BookingController::class, 'reject']);
            Route::patch('bookings/{booking}/complete', [A\BookingController::class, 'complete']);

            Route::get('proofs', [A\ProofController::class, 'index']);
            Route::get('proofs/{proof}', [A\ProofController::class, 'show']);
            Route::patch('proofs/{proof}/approve', [A\ProofController::class, 'approve']);
            Route::patch('proofs/{proof}/reject', [A\ProofController::class, 'reject']);

            Route::get('certificates', [A\CertificateController::class, 'index']);
            Route::post('certificates/{booking}/issue', [A\CertificateController::class, 'issue']);
            Route::delete('certificates/{certificate}', [A\CertificateController::class, 'destroy']);

            Route::get('weather', [A\WeatherController::class, 'index']);
            Route::post('weather', [A\WeatherController::class, 'store']);
            Route::get('weather/{weather}', [A\WeatherController::class, 'show']);
            Route::put('weather/{weather}', [A\WeatherController::class, 'update']);
            Route::delete('weather/{weather}', [A\WeatherController::class, 'destroy']);




            // ===== Hanya Super Admin: konten global, data pendaki, tambah/hapus gunung, kelola Admin Gunung =====
            Route::middleware('super')->group(function () {
                Route::get('admin-gunung', [A\MountainAdminController::class, 'index']);
                Route::post('admin-gunung', [A\MountainAdminController::class, 'store']);
                Route::put('admin-gunung/{admin}', [A\MountainAdminController::class, 'update']);
                Route::patch('admin-gunung/{admin}/toggle', [A\MountainAdminController::class, 'toggle']);
                Route::delete('admin-gunung/{admin}', [A\MountainAdminController::class, 'destroy']);

                Route::post('mountains', [A\MountainController::class, 'store']);
                Route::delete('mountains/{mountain}', [A\MountainController::class, 'destroy']);

                Route::get('users', [A\UserController::class, 'index']);
                Route::post('users', [A\UserController::class, 'store']);
                Route::get('users/{user}', [A\UserController::class, 'show']);
                Route::post('users/{user}', [A\UserController::class, 'update']); // POST: multipart (foto)
                Route::patch('users/{user}/toggle', [A\UserController::class, 'toggle']);
                Route::delete('users/{user}', [A\UserController::class, 'destroy']);

                Route::get('tips', [A\TipController::class, 'index']);
                Route::post('tips', [A\TipController::class, 'store']);
                Route::get('tips/{tip}', [A\TipController::class, 'show']);
                Route::post('tips/{tip}', [A\TipController::class, 'update']); // POST: multipart (thumbnail)
                Route::delete('tips/{tip}', [A\TipController::class, 'destroy']);

                Route::get('equipment', [A\EquipmentController::class, 'index']);
                Route::post('equipment', [A\EquipmentController::class, 'store']);
                Route::put('equipment/{equipment}', [A\EquipmentController::class, 'update']);
                Route::delete('equipment/{equipment}', [A\EquipmentController::class, 'destroy']);

                Route::get('checklists', [A\ChecklistController::class, 'index']);
                Route::post('checklists', [A\ChecklistController::class, 'store']);
                Route::delete('checklists/{checklist}', [A\ChecklistController::class, 'destroy']);
            });

            Route::get('reviews', [A\ReviewController::class, 'index']);
            Route::patch('reviews/{review}/toggle', [A\ReviewController::class, 'toggle']);
            Route::delete('reviews/{review}', [A\ReviewController::class, 'destroy']);
        });
    });
});