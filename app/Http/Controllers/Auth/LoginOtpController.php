<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Registration;
use App\Models\User;
use App\Services\OtpService;
use App\Services\SmsService;
use App\Support\Cloud9Validation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class LoginOtpController extends Controller
{
    public function __construct(
        private readonly OtpService $otpService,
        private readonly SmsService $smsService,
    ) {
    }

    /**
     * Send a 6-digit login OTP to the user's mobile number and redirect to the OTP page.
     */
    public function send(Request $request): RedirectResponse
    {
        $normalizedPhone = Cloud9Validation::normalizePhone($request->input('phone'));
        $request->merge(['phone' => $normalizedPhone]);

        $validated = $request->validate([
            'phone' => ['required', 'string', 'regex:'.Cloud9Validation::PHONE_REGEX],
        ], [
            'phone.required' => 'Mobile number is required.',
            'phone.regex' => 'Enter a valid 10-digit mobile number.',
        ]);

        $phone = $validated['phone'];
        $user = $this->findUserByPhone($phone);

        if (! $user) {
            throw ValidationException::withMessages([
                'phone' => 'No account found with this mobile number.',
            ]);
        }

        $this->otpService->sendSms($phone, $this->smsService);

        $request->session()->put('login_otp_phone', $phone);

        return redirect()
            ->route('login.otp')
            ->with('status', 'A 6-digit OTP has been sent to your mobile number.');
    }

    /**
     * Display the OTP verification login page.
     */
    public function show(Request $request): Response|RedirectResponse
    {
        $phone = $request->session()->get('login_otp_phone');

        if (! $phone) {
            return redirect()->route('login');
        }

        return Inertia::render('Auth/LoginOtp', [
            'phone' => $phone,
            'status' => session('status'),
        ]);
    }

    /**
     * Verify the login OTP and authenticate the user.
     *
     * @throws ValidationException
     */
    public function verify(Request $request): RedirectResponse
    {
        $normalizedPhone = Cloud9Validation::normalizePhone($request->input('phone'));
        $request->merge(['phone' => $normalizedPhone]);

        $validated = $request->validate([
            'phone' => ['required', 'string', 'regex:'.Cloud9Validation::PHONE_REGEX],
            'otp' => ['required', 'digits:6'],
        ], [
            'phone.required' => 'Mobile number is required.',
            'phone.regex' => 'Enter a valid 10-digit mobile number.',
        ]);

        $phone = $validated['phone'];
        $user = $this->findUserByPhone($phone);

        if (! $user) {
            throw ValidationException::withMessages([
                'phone' => 'No account found with this mobile number.',
            ]);
        }

        $this->otpService->verify($phone, $validated['otp']);

        if (! $user->email_verified_at) {
            $user->forceFill(['email_verified_at' => now()])->save();
        }

        $this->otpService->clear($phone);
        $request->session()->forget('login_otp_phone');

        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard', absolute: false));
    }

    private function findUserByPhone(string $phone): ?User
    {
        $user = User::where('phone', $phone)->first();
        if ($user) {
            return $user;
        }

        $registration = Registration::where('whatsapp', $phone)
            ->orWhere('phone', $phone)
            ->first();

        return $registration?->user;
    }
}
