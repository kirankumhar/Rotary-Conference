<?php

use App\Http\Controllers\Api\HotelController;
use Illuminate\Support\Facades\Route;

Route::prefix('hotels')->name('api.hotels.')->group(function () {
    Route::get('/', [HotelController::class, 'index'])->name('index');
    Route::get('/{key}', [HotelController::class, 'show'])->name('show');
});
