<?php

use App\Http\Controllers\Admin\AuthController as AdminAuthController;
use App\Http\Controllers\Admin\PricingController as AdminPricingController;
use App\Http\Controllers\Admin\RegistrationController as AdminRegistrationController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RegistrationController;
use App\Models\User;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::middleware('guest')->group(function () {
    Route::get('/captcha/refresh', [HomeController::class, 'refreshCaptcha'])->name('home.captcha.refresh');
    Route::post('/otp/send', [HomeController::class, 'sendOtp'])->middleware('throttle:6,1')->name('home.otp.send');
    Route::post('/otp/verify', [HomeController::class, 'verifyOtp'])->middleware('throttle:10,1')->name('home.otp.verify');
    Route::post('/register-basic', [HomeController::class, 'store'])->middleware('throttle:6,1')->name('home.register');
});

Route::get('/dashboard', function (\Illuminate\Http\Request $request) {
    $registration = $request->user()->registration()
        ->withCount(['guests', 'sessions'])
        ->first();

    return Inertia::render('Dashboard', [
        'registration' => $registration,
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::get('/id-card', function (\Illuminate\Http\Request $request) {
    $registration = $request->user()->registration()
        ->withCount(['guests', 'sessions'])
        ->first();

    return Inertia::render('IdCard', [
        'registration' => $registration,
    ]);
})->middleware(['auth', 'verified'])->name('id-card');

Route::middleware(['auth', 'verified'])->prefix('registration')->name('registration.')->group(function () {
    Route::get('/', [RegistrationController::class, 'index'])->name('index');
    Route::post('/personal-info', [RegistrationController::class, 'savePersonalInfo'])->name('personal-info');
    Route::post('/guests', [RegistrationController::class, 'storeGuest'])->name('guests.store');
    Route::delete('/guests/{guest}', [RegistrationController::class, 'destroyGuest'])->name('guests.destroy');
    Route::post('/guests/continue', [RegistrationController::class, 'continueGuests'])->name('guests.continue');
    Route::post('/sessions', [RegistrationController::class, 'saveSessions'])->name('sessions');
    Route::post('/summary', [RegistrationController::class, 'saveSummary'])->name('summary');
    Route::post('/payment', [RegistrationController::class, 'makePayment'])->name('payment');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::prefix('admin')->name('admin.')->group(function () {
    Route::middleware('guest:admin')->group(function () {
        Route::get('/login', [AdminAuthController::class, 'create'])->name('login');
        Route::post('/login', [AdminAuthController::class, 'store'])->name('login.store');
    });

    Route::middleware('auth:admin')->group(function () {
        Route::get('/dashboard', function () {
            $totalDelegates = User::count();
            $verifiedDelegates = User::whereNotNull('email_verified_at')->count();
            $thisWeekDelegates = User::where('created_at', '>=', now()->subDays(7))->count();
            $countriesCount = User::whereNotNull('country')->distinct('country')->count('country');

            $recentDelegates = User::with('registration')
                ->latest()
                ->take(6)
                ->get(['id', 'name', 'email', 'country', 'email_verified_at', 'created_at'])
                ->map(fn (User $user) => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'country' => $user->country ?? 'India',
                    'verified' => $user->email_verified_at !== null,
                    'joined_at' => $user->created_at?->diffForHumans() ?? 'Just now',
                    'registration_id' => $user->registration?->id,
                    'registration_code' => $user->registration?->registration_code,
                    'registration_status' => $user->registration?->status ?? 'not_started',
                    'payment_status' => $user->registration?->payment_status ?? 'unpaid',
                    'total_amount' => $user->registration?->total_amount,
                ]);

            return Inertia::render('Admin/Dashboard', [
                'stats' => [
                    'totalDelegates' => $totalDelegates,
                    'verifiedDelegates' => $verifiedDelegates,
                    'thisWeekDelegates' => $thisWeekDelegates,
                    'countriesCount' => $countriesCount,
                ],
                'recentDelegates' => $recentDelegates,
            ]);
        })->name('dashboard');

        Route::get('/registrations', [AdminRegistrationController::class, 'index'])->name('registrations.index');
        Route::get('/registrations/{registration}', [AdminRegistrationController::class, 'show'])->name('registrations.show');

        Route::get('/pricing', [AdminPricingController::class, 'index'])->name('pricing.index');
        Route::put('/pricing/settings', [AdminPricingController::class, 'updateSettings'])->name('pricing.settings.update');
        Route::post('/pricing/sessions', [AdminPricingController::class, 'storeSession'])->name('pricing.sessions.store');
        Route::put('/pricing/sessions/{session}', [AdminPricingController::class, 'updateSession'])->name('pricing.sessions.update');

        Route::post('/logout', [AdminAuthController::class, 'destroy'])->name('logout');
    });
});

require __DIR__.'/auth.php';
