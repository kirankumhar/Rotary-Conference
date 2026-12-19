<?php

namespace App\Http\Controllers;

use App\Mail\RegistrationOtpMail;
use App\Models\Hotel;
use App\Models\RegistrationPricingTier;
use App\Models\User;
use App\Services\OtpService;
use App\Services\SmsService;
use App\Support\Cloud9Validation;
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
    public function __construct(
        private readonly OtpService $otpService,
        private readonly SmsService $smsService,
    ) {
    }
    /**
     * Display the conference home & basic registration page.
     */
    public function index(Request $request): Response
    {
        $dbTiers = RegistrationPricingTier::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $dbHotels = Hotel::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return Inertia::render('Home', [
            'canLogin' => Route::has('login'),
            'captchaQuestion' => $this->generateCaptcha($request),
            'cloud9' => [
                'phases' => config('cloud9.phases', []),
                'registration_types' => $dbTiers->isNotEmpty()
                    ? $dbTiers->map(fn (RegistrationPricingTier $t) => $t->toCloud9Array())->values()->all()
                    : config('cloud9.registration_types', []),
                'hotels' => $dbHotels->isNotEmpty()
                    ? $dbHotels->map(fn (Hotel $h) => [
                        'key' => $h->key,
                        'name' => $h->name,
                        'distance' => $h->distance,
                        'per_night_label' => $h->per_night_label,
                        'total_per_room' => (int) $h->total_per_room,
                    ])->values()->all()
                    : config('cloud9.hotels', []),
            ],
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
     * Send a 6-digit OTP to the user's email address or mobile number before final submission.
     */
    public function sendOtp(Request $request): JsonResponse
    {
        $channel = $request->input('channel', 'email');

        if ($channel === 'phone') {
            $normalizedPhone = Cloud9Validation::normalizePhone($request->input('phone'));
            $request->merge(['phone' => $normalizedPhone]);

            $validated = $request->validate([
                'phone' => ['required', 'string', 'regex:'.Cloud9Validation::PHONE_REGEX, 'unique:'.User::class],
            ], [
                'phone.required' => 'Mobile number is required.',
                'phone.regex' => 'Enter a valid 10-digit mobile number.',
                'phone.unique' => 'This mobile number is already registered.',
            ]);

            $this->otpService->sendSms($validated['phone'], $this->smsService);

            return response()->json([
                'message' => 'A 6-digit OTP has been sent to your mobile number.',
            ]);
        }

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
        $channel = $request->input('channel', 'email');

        if ($channel === 'phone') {
            $normalizedPhone = Cloud9Validation::normalizePhone($request->input('phone'));
            $request->merge(['phone' => $normalizedPhone]);

            $validated = $request->validate([
                'phone' => ['required', 'string', 'regex:'.Cloud9Validation::PHONE_REGEX],
                'otp' => ['required', 'digits:6'],
            ], [
                'phone.required' => 'Mobile number is required.',
                'phone.regex' => 'Enter a valid 10-digit mobile number.',
            ]);

            $this->otpService->verify($validated['phone'], $validated['otp'], markVerified: true);

            return response()->json([
                'message' => 'Mobile number verified successfully.',
                'verified' => true,
            ]);
        }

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
        $normalizedPhone = Cloud9Validation::normalizePhone($request->input('phone'));
        $request->merge(['phone' => $normalizedPhone]);

        $validated = $request->validate([
            'role' => ['nullable', 'string', 'in:delegate,club'],
            'club_name' => ['required_if:role,club', 'nullable', 'string', 'max:150'],
            'club_id' => ['nullable', 'string', 'max:60'],
            'country' => ['required', 'string', 'max:100'],
            'name' => ['required', 'string', 'max:255', 'regex:/^[^0-9]+$/'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
            'phone' => ['required', 'string', 'regex:'.Cloud9Validation::PHONE_REGEX, 'unique:'.User::class],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'captcha' => ['required', 'string'],
        ], [
            'club_name.required_if' => 'Please enter your Rotary / Rotaract Club name.',
            'name.regex' => 'Numbers are not allowed in the name field.',
            'phone.required' => 'Mobile number is required.',
            'phone.regex' => 'Enter a valid 10-digit mobile number.',
            'phone.unique' => 'This mobile number is already registered.',
        ]);

        $expectedCaptcha = (string) $request->session()->get('registration_captcha_answer', '');

        if ($expectedCaptcha === '' || trim($validated['captcha']) !== $expectedCaptcha) {
            $this->generateCaptcha($request);

            throw ValidationException::withMessages([
                'captcha' => 'Incorrect captcha code. Please try the new code (case-sensitive).',
            ]);
        }

        $verificationTarget = $request->input('verification_channel') === 'phone'
            ? $validated['phone']
            : $validated['email'];
        $this->otpService->ensureRecentlyVerified($verificationTarget);

        $role = ($validated['role'] ?? User::ROLE_DELEGATE) === User::ROLE_CLUB
            ? User::ROLE_CLUB
            : User::ROLE_DELEGATE;

        $user = User::create([
            'country' => $validated['country'],
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'role' => $role,
            'club_name' => $role === User::ROLE_CLUB ? ($validated['club_name'] ?? null) : null,
            'club_id' => $role === User::ROLE_CLUB ? ($validated['club_id'] ?? null) : null,
            'password' => $validated['password'],
            'password_changed_at' => now(),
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
     * Generate a case-sensitive alphanumeric captcha code and store it in session.
     */
    private function generateCaptcha(Request $request): string
    {
        $upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
        $lower = 'abcdefghjkmnpqrstuvwxyz';
        $digits = '23456789';
        $all = $upper.$lower.$digits;

        $chars = [
            $upper[random_int(0, strlen($upper) - 1)],
            $lower[random_int(0, strlen($lower) - 1)],
            $digits[random_int(0, strlen($digits) - 1)],
        ];

        for ($i = 0; $i < 3; $i++) {
            $chars[] = $all[random_int(0, strlen($all) - 1)];
        }

        // Fisher-Yates shuffle using cryptographically secure random_int
        for ($i = count($chars) - 1; $i > 0; $i--) {
            $j = random_int(0, $i);
            [$chars[$i], $chars[$j]] = [$chars[$j], $chars[$i]];
        }

        $code = implode('', $chars);

        $request->session()->put('registration_captcha_answer', $code);

        return $code;
    }
}
