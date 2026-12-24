<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\HotelController;
use App\Http\Controllers\Api\OtpController;
use App\Http\Controllers\Api\PassController as ApiPassController;
use App\Http\Controllers\Api\ScannerController as ApiScannerController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register'])
    ->middleware('throttle:6,1')
    ->name('api.register');

Route::post('/register/otp/send', [OtpController::class, 'send'])
    ->middleware('throttle:6,1')
    ->name('api.register.otp.send');

Route::post('/register/otp/verify', [OtpController::class, 'verify'])
    ->middleware('throttle:10,1')
    ->name('api.register.otp.verify');

Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:10,1')
    ->name('api.login');

Route::post('/auth/google', [AuthController::class, 'google'])
    ->middleware('throttle:10,1')
    ->name('api.auth.google');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me'])->name('api.me');
    Route::post('/logout', [AuthController::class, 'logout'])->name('api.logout');

    Route::get('/passes', [ApiPassController::class, 'index'])->name('api.passes.index');
    Route::get('/passes/{pass}', [ApiPassController::class, 'show'])->name('api.passes.show');

    Route::middleware('scanner')->prefix('scanner')->name('api.scanner.')->group(function () {
        Route::get('/checkpoints', [ApiScannerController::class, 'checkpoints'])->name('checkpoints');
        Route::post('/scan', [ApiScannerController::class, 'scan'])->name('scan');
        Route::get('/logs', [ApiScannerController::class, 'logs'])->name('logs');
    });
});

Route::prefix('hotels')->name('api.hotels.')->group(function () {
    Route::get('/', [HotelController::class, 'index'])->name('index');
    Route::get('/{key}', [HotelController::class, 'show'])->name('show');
});
