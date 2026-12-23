<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\RegistrationOtpMail;
use App\Models\User;
use App\Services\OtpService;
use App\Services\SmsService;
use App\Support\Cloud9Validation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class OtpController extends Controller
{
    public function __construct(
        private readonly OtpService $otpService,
        private readonly SmsService $smsService,
    ) {
    }

    /**
     * Send a 6-digit OTP to the given email or mobile number.
     */
    public function send(Request $request): JsonResponse
    {
        $channel = strtolower(trim((string) $request->input('channel', 'email')));

        if ($channel === 'phone') {
            $request->merge([
                'phone' => Cloud9Validation::normalizePhone($request->input('phone')),
            ]);

            $validator = Validator::make($request->all(), [
                'phone' => ['required', 'string', 'regex:'.Cloud9Validation::PHONE_REGEX],
            ], [
                'phone.required' => 'Mobile number is required.',
                'phone.regex' => 'Enter a valid 10-digit mobile number.',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => $validator->errors()->first(),
                    'errors' => $validator->errors(),
                ], 422);
            }

            $phone = $validator->validated()['phone'];
            $this->otpService->sendSms($phone, $this->smsService);

            return response()->json([
                'success' => true,
                'channel' => 'phone',
                'message' => 'A 6-digit OTP has been sent to your mobile number.',
            ]);
        }

        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
        ]);

        $validator = Validator::make($request->all(), [
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $email = $validator->validated()['email'];

        $this->otpService->send(
            $email,
            fn (string $otp) => new RegistrationOtpMail($otp),
        );

        return response()->json([
            'success' => true,
            'channel' => 'email',
            'message' => 'A 6-digit OTP has been sent to your email address.',
        ]);
    }

    /**
     * Verify a 6-digit OTP for email or mobile number.
     */
    public function verify(Request $request): JsonResponse
    {
        $channel = strtolower(trim((string) $request->input('channel', 'email')));

        if ($channel === 'phone') {
            $request->merge([
                'phone' => Cloud9Validation::normalizePhone($request->input('phone')),
            ]);

            $validator = Validator::make($request->all(), [
                'phone' => ['required', 'string', 'regex:'.Cloud9Validation::PHONE_REGEX],
                'otp' => ['required', 'digits:6'],
            ], [
                'phone.required' => 'Mobile number is required.',
                'phone.regex' => 'Enter a valid 10-digit mobile number.',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => $validator->errors()->first(),
                    'errors' => $validator->errors(),
                ], 422);
            }

            $validated = $validator->validated();
            $target = $validated['phone'];
        } else {
            $request->merge([
                'email' => strtolower(trim((string) $request->input('email'))),
            ]);

            $validator = Validator::make($request->all(), [
                'email' => ['required', 'string', 'lowercase', 'email', 'max:255'],
                'otp' => ['required', 'digits:6'],
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => $validator->errors()->first(),
                    'errors' => $validator->errors(),
                ], 422);
            }

            $validated = $validator->validated();
            $target = $validated['email'];
        }

        try {
            $this->otpService->verify($target, $validated['otp'], markVerified: true);
        } catch (ValidationException $e) {
            $errors = $e->errors();
            $firstMessage = collect($errors)->flatten()->first() ?: 'Invalid OTP.';

            return response()->json([
                'success' => false,
                'message' => $firstMessage,
                'errors' => $errors,
            ], 422);
        }

        if ($channel !== 'phone') {
            $existingUser = User::whereRaw('LOWER(email) = ?', [$target])->first();
            if ($existingUser && ! $existingUser->email_verified_at) {
                $existingUser->forceFill(['email_verified_at' => now()])->save();
            }
        }

        return response()->json([
            'success' => true,
            'channel' => $channel === 'phone' ? 'phone' : 'email',
            'verified' => true,
            'message' => $channel === 'phone'
                ? 'Mobile number verified successfully.'
                : 'Email verified successfully.',
        ]);
    }
}
