<?php

namespace App\Http\Controllers;

use App\Mail\RegistrationOtpMail;
use App\Models\User;
use App\Services\OtpService;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __construct(private readonly OtpService $otpService)
    {
    }
    /**
     * Display the conference home & basic registration page.
     */
    public function index(Request $request): Response
    {
        return Inertia::render('Home', [
            'canLogin' => Route::has('login'),
            'captchaQuestion' => $this->generateCaptcha($request),
        ]);
    }

    /**
     * Generate a fresh math captcha for the registration form.
     */
    public function refreshCaptcha(Request $request): JsonResponse
    {
        return response()->json([
            'captchaQuestion' => $this->generateCaptcha($request),
        ]);
    }

    /**
     * Send a 6-digit OTP to the user's email address before final submission.
     */
    public function sendOtp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
        ]);

        $this->otpService->send(
            $validated['email'],
            fn (string $otp) => new RegistrationOtpMail($otp),
        );

        return response()->json([
            'message' => 'A 6-digit OTP has been sent to your email address.',
        ]);
    }

    /**
     * Verify the 6-digit OTP inline before allowing registration submit.
     */
    public function verifyOtp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255'],
            'otp' => ['required', 'digits:6'],
        ]);

        $this->otpService->verify($validated['email'], $validated['otp'], markVerified: true);

        return response()->json([
            'message' => 'Email verified successfully.',
            'verified' => true,
        ]);
    }

    /**
     * Register a new attendee after inline OTP verification and captcha check.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'country' => ['required', 'string', 'max:100'],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'captcha' => ['required', 'string'],
        ]);

        $expectedCaptcha = (string) $request->session()->get('registration_captcha_answer', '');

        if ($expectedCaptcha === '' || trim($validated['captcha']) !== $expectedCaptcha) {
            $this->generateCaptcha($request);

            throw ValidationException::withMessages([
                'captcha' => 'Incorrect captcha answer. Please try the new question.',
            ]);
        }

        $this->otpService->ensureRecentlyVerified($validated['email']);

        $user = User::create([
            'country' => $validated['country'],
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
        ]);

        $user->forceFill(['email_verified_at' => now()])->save();

        $this->otpService->clear($validated['email']);
        $request->session()->forget('registration_captcha_answer');

        event(new Registered($user));

        Auth::login($user);
        $request->session()->regenerate();

        return redirect(route('dashboard', absolute: false));
    }

    /**
     * Generate a simple math captcha question and store the answer in session.
     */
    private function generateCaptcha(Request $request): string
    {
        $a = random_int(1, 9);
        $b = random_int(1, 9);

        $request->session()->put('registration_captcha_answer', (string) ($a + $b));

        return "{$a} + {$b} = ?";
    }
}
