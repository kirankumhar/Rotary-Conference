<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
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
