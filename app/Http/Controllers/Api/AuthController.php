<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\OtpService;
use App\Support\Cloud9Validation;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Throwable;

class AuthController extends Controller
{
    /**
     * Register a new mobile app user and issue a Sanctum Bearer token.
     */
    public function register(Request $request, OtpService $otpService): JsonResponse
    {
        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
            'phone' => Cloud9Validation::normalizePhone($request->input('phone')),
        ]);

        $validator = Validator::make($request->all(), [
            'role' => ['nullable', 'string', 'in:delegate,club'],
            'club_name' => ['required_if:role,club', 'nullable', 'string', 'max:150'],
            'club_id' => ['nullable', 'string', 'max:60'],
            'country' => ['nullable', 'string', 'max:100'],
            'name' => ['required', 'string', 'max:255', 'regex:/^[^0-9]+$/'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
            'phone' => ['required', 'string', 'regex:'.Cloud9Validation::PHONE_REGEX, 'unique:'.User::class],
            'password' => ['required', 'confirmed', Password::defaults()],
            'device_name' => ['nullable', 'string', 'max:100'],
        ], [
            'club_name.required_if' => 'Please enter your Rotary / Rotaract Club name.',
            'name.regex' => 'Numbers are not allowed in the name field.',
            'phone.required' => 'Mobile number is required.',
            'phone.regex' => 'Enter a valid 10-digit mobile number.',
            'phone.unique' => 'This mobile number is already registered.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        $verificationTarget = strtolower(trim((string) $request->input('verification_channel', 'email'))) === 'phone'
            ? $validated['phone']
            : $validated['email'];

        try {
            $otpService->ensureRecentlyVerified($verificationTarget);
        } catch (ValidationException $e) {
            $errors = $e->errors();
            $firstMessage = collect($errors)->flatten()->first()
                ?: 'Please verify your email address with OTP before submitting.';

            return response()->json([
                'success' => false,
                'message' => $firstMessage,
                'errors' => $errors,
            ], 422);
        }

        $role = ($validated['role'] ?? User::ROLE_DELEGATE) === User::ROLE_CLUB
            ? User::ROLE_CLUB
            : User::ROLE_DELEGATE;

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'country' => trim((string) ($validated['country'] ?? 'India')) ?: 'India',
            'role' => $role,
            'club_name' => $role === User::ROLE_CLUB ? ($validated['club_name'] ?? null) : null,
            'club_id' => $role === User::ROLE_CLUB ? ($validated['club_id'] ?? null) : null,
            'status' => 'active',
            'password' => Hash::make($validated['password']),
            'password_changed_at' => now(),
        ]);

        $user->forceFill(['email_verified_at' => now()])->save();
        $otpService->clear($verificationTarget);

        event(new Registered($user));

        $deviceName = trim((string) ($validated['device_name'] ?? 'mobile-app')) ?: 'mobile-app';
        $token = $user->createToken($deviceName)->plainTextToken;

        $user->load('registration');

        return response()->json([
            'success' => true,
            'message' => 'Registration successful.',
            'token' => $token,
            'token_type' => 'Bearer',
            'password_change_required' => false,
            'password_days_since_change' => 0,
            'user' => $this->formatUser($user),
        ], 201);
    }

    /**
     * Authenticate a mobile app user and issue a Sanctum Bearer token.
     */
    public function login(Request $request): JsonResponse
    {
        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
        ]);

        $validator = Validator::make($request->all(), [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
            'device_name' => ['nullable', 'string', 'max:100'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        $user = User::whereRaw('LOWER(email) = ?', [$validated['email']])->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid email or password.',
            ], 401);
        }

        if ($user->status !== null && strtolower((string) $user->status) !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'Your account is not active. Please contact support.',
            ], 403);
        }

        $deviceName = trim((string) ($validated['device_name'] ?? 'mobile-app')) ?: 'mobile-app';
        $token = $user->createToken($deviceName)->plainTextToken;

        $expiryDays = (int) config('conference.password_expiry_days', 90);
        $user->load('registration');

        return response()->json([
            'success' => true,
            'message' => 'Login successful.',
            'token' => $token,
            'token_type' => 'Bearer',
            'password_change_required' => $user->needsPasswordChange($expiryDays),
            'password_days_since_change' => $user->passwordDaysSinceChange(),
            'user' => $this->formatUser($user),
        ]);
    }

    /**
     * Authenticate a mobile app user with Google (id_token or access_token)
     * and issue a Sanctum Bearer token.
     */
    public function google(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'id_token' => ['nullable', 'string', 'required_without:access_token'],
            'access_token' => ['nullable', 'string', 'required_without:id_token'],
            'device_name' => ['nullable', 'string', 'max:100'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();
        $googleProfile = null;

        try {
            if (! empty($validated['id_token'])) {
                $response = Http::timeout(10)->get('https://oauth2.googleapis.com/tokeninfo', [
                    'id_token' => $validated['id_token'],
                ]);

                if (! $response->ok()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Invalid Google ID token.',
                    ], 401);
                }

                $payload = $response->json();

                $allowedClientIds = array_values(array_filter([
                    config('services.google.client_id'),
                    config('services.google.android_client_id'),
                    config('services.google.ios_client_id'),
                ]));

                if (! empty($allowedClientIds) && ! in_array($payload['aud'] ?? null, $allowedClientIds, true)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Google token audience mismatch.',
                    ], 401);
                }

                $emailVerified = filter_var($payload['email_verified'] ?? false, FILTER_VALIDATE_BOOLEAN);
                if (! $emailVerified) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Your Google email address is not verified.',
                    ], 401);
                }

                $googleProfile = [
                    'id' => (string) ($payload['sub'] ?? ''),
                    'email' => strtolower(trim((string) ($payload['email'] ?? ''))),
                    'name' => trim((string) ($payload['name'] ?? '')),
                ];
            } else {
                $response = Http::timeout(10)
                    ->withToken($validated['access_token'])
                    ->get('https://www.googleapis.com/oauth2/v3/userinfo');

                if (! $response->ok()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Invalid Google access token.',
                    ], 401);
                }

                $payload = $response->json();

                $emailVerified = filter_var($payload['email_verified'] ?? false, FILTER_VALIDATE_BOOLEAN);
                if (! $emailVerified) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Your Google email address is not verified.',
                    ], 401);
                }

                $googleProfile = [
                    'id' => (string) ($payload['sub'] ?? ''),
                    'email' => strtolower(trim((string) ($payload['email'] ?? ''))),
                    'name' => trim((string) ($payload['name'] ?? '')),
                ];
            }
        } catch (Throwable $e) {
            Log::warning('Mobile Google OAuth verification failed.', [
                'message' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Unable to verify Google login right now. Please try again.',
            ], 502);
        }

        $email = $googleProfile['email'] ?? '';
        $googleId = $googleProfile['id'] ?? '';

        if ($email === '' || $googleId === '') {
            return response()->json([
                'success' => false,
                'message' => 'Google did not provide a valid email address.',
            ], 422);
        }

        $user = User::where('google_id', $googleId)
            ->orWhereRaw('LOWER(email) = ?', [$email])
            ->first();

        if ($user) {
            if ($user->status !== null && strtolower((string) $user->status) !== 'active') {
                return response()->json([
                    'success' => false,
                    'message' => 'Your account is not active. Please contact support.',
                ], 403);
            }

            $updates = [];

            if (! $user->google_id) {
                $updates['google_id'] = $googleId;
            }

            if (! $user->email_verified_at) {
                $updates['email_verified_at'] = now();
            }

            if (! empty($updates)) {
                $user->forceFill($updates)->save();
            }
        } else {
            $name = ($googleProfile['name'] ?? '') ?: Str::before($email, '@');

            $user = User::create([
                'name' => $name,
                'email' => $email,
                'google_id' => $googleId,
                'role' => User::ROLE_DELEGATE,
                'status' => 'active',
                'country' => 'India',
                'password' => Hash::make(Str::random(40)),
            ]);

            $user->forceFill(['email_verified_at' => now()])->save();
        }

        $deviceName = trim((string) ($validated['device_name'] ?? 'mobile-app-google')) ?: 'mobile-app-google';
        $token = $user->createToken($deviceName)->plainTextToken;

        $expiryDays = (int) config('conference.password_expiry_days', 90);
        $user->load('registration');

        return response()->json([
            'success' => true,
            'message' => 'Google login successful.',
            'token' => $token,
            'token_type' => 'Bearer',
            'password_change_required' => $user->needsPasswordChange($expiryDays),
            'password_days_since_change' => $user->passwordDaysSinceChange(),
            'user' => $this->formatUser($user),
        ]);
    }

    /**
     * Return the currently authenticated mobile app user.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->load('registration');
        $expiryDays = (int) config('conference.password_expiry_days', 90);

        return response()->json([
            'success' => true,
            'password_change_required' => $user->needsPasswordChange($expiryDays),
            'password_days_since_change' => $user->passwordDaysSinceChange(),
            'user' => $this->formatUser($user),
        ]);
    }

    /**
     * Revoke the current access token (mobile app logout).
     */
    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()?->currentAccessToken();

        if ($token && method_exists($token, 'delete')) {
            $token->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatUser(User $user): array
    {
        $registration = $user->registration;

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'country' => $user->country,
            'role' => $user->role ?? User::ROLE_DELEGATE,
            'club_name' => $user->club_name,
            'club_id' => $user->club_id,
            'status' => $user->status,
            'profile_photo_url' => $user->profile_photo_url,
            'email_verified' => $user->email_verified_at !== null,
            'registration' => $registration ? [
                'id' => $registration->id,
                'registration_code' => $registration->registration_code,
                'status' => $registration->status,
                'payment_status' => $registration->payment_status,
                'registration_type' => $registration->registration_type,
                'total_amount' => (float) $registration->total_amount,
                'currency' => $registration->currency ?? 'INR',
                'final_submitted' => $registration->final_submitted_at !== null,
            ] : null,
        ];
    }
}
