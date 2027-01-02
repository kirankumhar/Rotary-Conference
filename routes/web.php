<?php

use App\Http\Controllers\Admin\AuthController as AdminAuthController;
use App\Http\Controllers\Admin\DiscountCodeController as AdminDiscountCodeController;
use App\Http\Controllers\Admin\HotelController as AdminHotelController;
use App\Http\Controllers\Admin\PricingController as AdminPricingController;
use App\Http\Controllers\Admin\RegistrationController as AdminRegistrationController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\NttAtomPaymentController;
use App\Http\Controllers\OfflineEntryController;
use App\Http\Controllers\PassController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RegistrationController;
use App\Http\Controllers\ScannerController;
use App\Models\Registration;
use App\Models\RegistrationDownloadLog;
use App\Models\RegistrationSetting;
use App\Models\User;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function (\Illuminate\Http\Request $request) {
    $webUser = $request->user('web');
    if ($webUser) {
        if ($webUser->isOfflineEntry()) {
            return redirect()->route('offline-entry.index');
        }
        if ($webUser->isScanner()) {
            return redirect()->route('scanner.index');
        }

        return redirect()->route('dashboard');
    }

    return Inertia::render('Auth/Login', [
        'canResetPassword' => Route::has('password.request'),
        'status' => session('status'),
    ]);
})->name('home');

Route::get('/registration-guide', fn () => Inertia::render('Guide'))->name('guide');

Route::middleware('guest')->group(function () {
    Route::get('/captcha/refresh', [HomeController::class, 'refreshCaptcha'])->name('home.captcha.refresh');
    Route::post('/otp/send', [HomeController::class, 'sendOtp'])->middleware('throttle:6,1')->name('home.otp.send');
    Route::post('/otp/verify', [HomeController::class, 'verifyOtp'])->middleware('throttle:10,1')->name('home.otp.verify');
    Route::post('/register-basic', [HomeController::class, 'store'])->middleware('throttle:6,1')->name('home.register');
});

Route::get('/dashboard', function (\Illuminate\Http\Request $request) {
    if ($request->user()->isOfflineEntry()) {
        return redirect()->route('offline-entry.index');
    }
    if ($request->user()->isScanner()) {
        return redirect()->route('scanner.index');
    }

    $registration = $request->user()->registration()
        ->with(['guests', 'sessions'])
        ->withCount(['guests', 'sessions'])
        ->first();

    return Inertia::render('Dashboard', [
        'registration' => $registration,
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::get('/id-card', function (\Illuminate\Http\Request $request) {
    if (! config('conference.id_card_enabled', false)) {
        return redirect()
            ->route('dashboard')
            ->with('info', 'ID Card will be activated before the conference starts.');
    }

    $registration = $request->user()->registration()
        ->withCount(['guests', 'sessions'])
        ->first();

    return Inertia::render('IdCard', [
        'registration' => $registration,
    ]);
})->middleware(['auth', 'verified'])->name('id-card');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/passes', [PassController::class, 'index'])->name('passes.index');
    Route::get('/passes/{pass}/pdf', [PassController::class, 'pdf'])->name('passes.pdf');
});

Route::middleware(['auth', 'scanner'])->prefix('scanner')->name('scanner.')->group(function () {
    Route::get('/', [ScannerController::class, 'index'])->name('index');
    Route::post('/scan', [ScannerController::class, 'scan'])->name('scan');
});

Route::middleware(['auth', 'offline_entry'])->prefix('offline-entry')->name('offline-entry.')->group(function () {
    Route::get('/', [OfflineEntryController::class, 'index'])->name('index');
    Route::get('/create', [OfflineEntryController::class, 'create'])->name('create');
    Route::post('/', [OfflineEntryController::class, 'store'])->name('store');
    Route::get('/{registration}', [OfflineEntryController::class, 'show'])->name('show');
});

Route::middleware(['auth', 'verified'])->prefix('registration')->name('registration.')->group(function () {
    Route::get('/', [RegistrationController::class, 'index'])->name('index');
    Route::post('/personal-info', [RegistrationController::class, 'savePersonalInfo'])->name('personal-info');
    Route::post('/accompanying', [RegistrationController::class, 'saveAccompanying'])->name('accompanying');
    Route::post('/pricing', [RegistrationController::class, 'savePricing'])->name('pricing');
    Route::post('/discount/apply', [RegistrationController::class, 'applyDiscount'])->name('discount.apply');
    Route::delete('/discount/remove', [RegistrationController::class, 'removeDiscount'])->name('discount.remove');
    Route::post('/hotel', [RegistrationController::class, 'saveHotel'])->name('hotel');
    Route::post('/guests', [RegistrationController::class, 'storeGuest'])->name('guests.store');
    Route::delete('/guests/{guest}', [RegistrationController::class, 'destroyGuest'])->name('guests.destroy');
    Route::post('/guests/continue', [RegistrationController::class, 'continueGuests'])->name('guests.continue');
    Route::post('/sessions', [RegistrationController::class, 'saveSessions'])->name('sessions');
    Route::post('/summary', [RegistrationController::class, 'saveSummary'])->name('summary');
    Route::post('/payment', [RegistrationController::class, 'makePayment'])->name('payment');
    Route::post('/final-submit', [RegistrationController::class, 'finalSubmit'])->name('final-submit');
    Route::get('/confirmation-pdf', [RegistrationController::class, 'downloadConfirmationPdf'])->name('confirmation-pdf');
});

Route::middleware(['auth', 'verified'])->prefix('payments/ntt-atom')->name('ntt-atom.')->group(function () {
    Route::post('/initiate', [NttAtomPaymentController::class, 'initiate'])->name('initiate');
    Route::post('/verify', [NttAtomPaymentController::class, 'verifyStatus'])->name('verify');
    Route::post('/simulate', [NttAtomPaymentController::class, 'simulate'])->name('simulate');
});

Route::post('/payments/ntt-atom/callback', [NttAtomPaymentController::class, 'callback'])->name('ntt-atom.callback');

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
            $finalSubmittedCount = Registration::whereNotNull('final_submitted_at')->count();
            $paidRegistrationsCount = Registration::where('payment_status', 'paid')->count();
            $totalRevenue = (float) Registration::where('payment_status', 'paid')->sum('total_amount');
            $pdfDownloadsCount = RegistrationDownloadLog::count();
            $pricingSettings = RegistrationSetting::current();

            $countryBreakdown = User::selectRaw("COALESCE(country, 'India') as country, COUNT(*) as total")
                ->groupBy('country')
                ->orderByDesc('total')
                ->take(8)
                ->get();

            $recentDownloads = RegistrationDownloadLog::with(['user:id,name,email', 'registration:id,registration_code'])
                ->latest('downloaded_at')
                ->take(4)
                ->get()
                ->map(fn (RegistrationDownloadLog $log) => [
                    'id' => $log->id,
                    'user_name' => $log->user?->name ?? 'Delegate',
                    'registration_id' => $log->registration_id,
                    'registration_code' => $log->registration?->registration_code ?? ('#'.$log->registration_id),
                    'downloaded_at' => $log->downloaded_at?->diffForHumans() ?? 'Just now',
                ]);

            $recentDelegates = User::with('registration')
                ->latest()
                ->take(6)
                ->get(['id', 'name', 'email', 'country', 'profile_photo_path', 'email_verified_at', 'created_at'])
                ->map(fn (User $user) => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'country' => $user->country ?? 'India',
                    'profile_photo_url' => $user->profile_photo_url,
                    'verified' => $user->email_verified_at !== null,
                    'joined_at' => $user->created_at?->diffForHumans() ?? 'Just now',
                    'registration_id' => $user->registration?->id,
                    'registration_code' => $user->registration?->registration_code,
                    'registration_status' => $user->registration?->status ?? 'not_started',
                    'payment_status' => $user->registration?->payment_status ?? 'unpaid',
                    'final_submitted' => $user->registration?->final_submitted_at !== null,
                    'total_amount' => $user->registration?->total_amount,
                ]);

            return Inertia::render('Admin/Dashboard', [
                'stats' => [
                    'totalDelegates' => $totalDelegates,
                    'verifiedDelegates' => $verifiedDelegates,
                    'thisWeekDelegates' => $thisWeekDelegates,
                    'countriesCount' => $countriesCount,
                    'finalSubmittedCount' => $finalSubmittedCount,
                    'paidRegistrationsCount' => $paidRegistrationsCount,
                    'totalRevenue' => $totalRevenue,
                    'currency' => $pricingSettings->currency,
                    'pdfDownloadsCount' => $pdfDownloadsCount,
                    'baseFee' => (float) $pricingSettings->base_fee,
                    'guestFee' => (float) $pricingSettings->guest_fee,
                    'idCardEnabled' => (bool) config('conference.id_card_enabled', false),
                ],
                'recentDelegates' => $recentDelegates,
                'countryBreakdown' => $countryBreakdown,
                'recentDownloads' => $recentDownloads,
            ]);
        })->name('dashboard');

        Route::get('/registrations', [AdminRegistrationController::class, 'index'])->name('registrations.index');
        Route::get('/registrations/{registration}', [AdminRegistrationController::class, 'show'])->name('registrations.show');
        Route::post('/registrations/{registration}/verify-payment', [AdminRegistrationController::class, 'verifyPayment'])->name('registrations.verify-payment');
        Route::post('/registrations/{registration}/approve', [AdminRegistrationController::class, 'approve'])->name('registrations.approve');
        Route::post('/registrations/{registration}/reject', [AdminRegistrationController::class, 'reject'])->name('registrations.reject');

        Route::get('/pricing', [AdminPricingController::class, 'index'])->name('pricing.index');
        Route::post('/pricing/tiers', [AdminPricingController::class, 'storeTier'])->name('pricing.tiers.store');
        Route::put('/pricing/tiers/{tier}', [AdminPricingController::class, 'updateTier'])->name('pricing.tiers.update');
        Route::put('/pricing/settings', [AdminPricingController::class, 'updateSettings'])->name('pricing.settings.update');
        Route::post('/pricing/sessions', [AdminPricingController::class, 'storeSession'])->name('pricing.sessions.store');
        Route::put('/pricing/sessions/{session}', [AdminPricingController::class, 'updateSession'])->name('pricing.sessions.update');

        Route::get('/hotels', [AdminHotelController::class, 'index'])->name('hotels.index');
        Route::get('/hotels/create', [AdminHotelController::class, 'create'])->name('hotels.create');
        Route::post('/hotels', [AdminHotelController::class, 'store'])->name('hotels.store');
        Route::get('/hotels/{hotel}/edit', [AdminHotelController::class, 'edit'])->name('hotels.edit');
        Route::put('/hotels/{hotel}', [AdminHotelController::class, 'update'])->name('hotels.update');
        Route::delete('/hotels/{hotel}', [AdminHotelController::class, 'destroy'])->name('hotels.destroy');

        Route::get('/discount-codes', [AdminDiscountCodeController::class, 'index'])->name('discount-codes.index');
        Route::post('/discount-codes', [AdminDiscountCodeController::class, 'store'])->name('discount-codes.store');
        Route::put('/discount-codes/{discountCode}', [AdminDiscountCodeController::class, 'update'])->name('discount-codes.update');
        Route::delete('/discount-codes/{discountCode}', [AdminDiscountCodeController::class, 'destroy'])->name('discount-codes.destroy');

        Route::post('/logout', [AdminAuthController::class, 'destroy'])->name('logout');
    });
});

require __DIR__.'/auth.php';
