<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Mail\LoginOtpMail;
use App\Models\OtpVerification;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class LoginOtpController extends Controller
{
    /**
     * Send a 6-digit login OTP to the user's email and redirect to the OTP page.
     */
    public function send(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'lowercase', 'email', 'exists:users,email'],
        ], [
            'email.exists' => 'No account found with this email address.',
        ]);

        $email = $validated['email'];
        $otp = (string) random_int(100000, 999999);

        OtpVerification::where('email', $email)->delete();

        OtpVerification::create([
            'email' => $email,
            'otp_hash' => Hash::make($otp),
            'expires_at' => now()->addMinutes(10),
            'attempts' => 0,
        ]);

        Mail::to($email)->send(new LoginOtpMail($otp));

        $request->session()->put('login_otp_email', $email);

        return redirect()
            ->route('login.otp')
            ->with('status', 'A 6-digit OTP has been sent to your email.');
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
        $validated = $request->validate([
            'email' => ['required', 'string', 'lowercase', 'email', 'exists:users,email'],
            'otp' => ['required', 'digits:6'],
        ]);

        $record = OtpVerification::where('email', $validated['email'])
            ->latest()
            ->first();

        if (! $record || $record->isExpired()) {
            throw ValidationException::withMessages([
                'otp' => 'Your OTP has expired or was not found. Please resend OTP.',
            ]);
        }

        if ($record->attempts >= 5) {
            throw ValidationException::withMessages([
                'otp' => 'Too many incorrect attempts. Please resend a new OTP.',
            ]);
        }

        if (! Hash::check($validated['otp'], $record->otp_hash)) {
            $record->increment('attempts');

            throw ValidationException::withMessages([
                'otp' => 'The OTP you entered is incorrect.',
            ]);
        }

        $user = User::where('email', $validated['email'])->firstOrFail();

        if (! $user->email_verified_at) {
            $user->forceFill(['email_verified_at' => now()])->save();
        }

        OtpVerification::where('email', $validated['email'])->delete();
        $request->session()->forget('login_otp_email');

        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard', absolute: false));
    }
}
