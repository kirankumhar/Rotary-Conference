<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Mail\LoginOtpMail;
use App\Models\User;
use App\Services\OtpService;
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
    ) {
    }

    /**
     * Send a 6-digit login OTP to the user's email and redirect to the OTP page.
     */
    public function send(Request $request): RedirectResponse
    {
        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
        ]);

        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
        ], [
            'email.required' => 'Email address is required.',
            'email.email' => 'Enter a valid email address.',
        ]);

        $email = $validated['email'];
        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        if (! $user) {
            throw ValidationException::withMessages([
                'email' => 'No account found with this email address.',
            ]);
        }

        $this->otpService->send($email, fn (string $otp) => new LoginOtpMail($otp));

        $request->session()->put('login_otp_email', $email);

        return redirect()
            ->route('login.otp')
            ->with('status', 'A 6-digit OTP has been sent to your email address.');
    }

    /**
     * Display the OTP verification login page.
     */
    public function show(Request $request): Response|RedirectResponse
    {
        $email = $request->session()->get('login_otp_email');

        if (! $email) {
            return redirect()->route('login');
        }

        return Inertia::render('Auth/LoginOtp', [
            'email' => $email,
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
        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
        ]);

        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
            'otp' => ['required', 'digits:6'],
        ], [
            'email.required' => 'Email address is required.',
            'email.email' => 'Enter a valid email address.',
        ]);

        $email = $validated['email'];
        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        if (! $user) {
            throw ValidationException::withMessages([
                'email' => 'No account found with this email address.',
            ]);
        }

        $this->otpService->verify($email, $validated['otp']);

        if (! $user->email_verified_at) {
            $user->forceFill(['email_verified_at' => now()])->save();
        }

        $this->otpService->clear($email);
        $request->session()->forget('login_otp_email');

        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard', absolute: false));
    }
}
