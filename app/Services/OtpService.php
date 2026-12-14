<?php

namespace App\Services;

use App\Models\OtpVerification;
use Illuminate\Contracts\Mail\Mailable;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class OtpService
{
    public const EXPIRY_MINUTES = 10;

    public const MAX_ATTEMPTS = 5;

    /**
     * Generate a 6-digit OTP, persist its hash, and send it via mail.
     *
     * @param  callable(string): Mailable  $makeMailable
     */
    public function send(string $email, callable $makeMailable): void
    {
        $otp = (string) random_int(100000, 999999);

        $this->clear($email);

        OtpVerification::create([
            'email' => $email,
            'otp_hash' => Hash::make($otp),
            'expires_at' => now()->addMinutes(self::EXPIRY_MINUTES),
            'attempts' => 0,
        ]);

        Mail::to($email)->send($makeMailable($otp));
    }

    /**
     * Generate a 6-digit OTP, persist its hash, and send it via SMS.
     */
    public function sendSms(string $phone, SmsService $smsService): void
    {
        $otp = (string) random_int(100000, 999999);

        $this->clear($phone);

        OtpVerification::create([
            'email' => $phone,
            'otp_hash' => Hash::make($otp),
            'expires_at' => now()->addMinutes(self::EXPIRY_MINUTES),
            'attempts' => 0,
        ]);

        $smsService->sendOtp($phone, $otp);
    }

    /**
     * Verify a 6-digit OTP for the given email address.
     *
     * @throws ValidationException
     */
    public function verify(string $email, string $otp, bool $markVerified = false): OtpVerification
    {
        $record = OtpVerification::where('email', $email)
            ->latest()
            ->first();

        if (! $record || $record->isExpired()) {
            throw ValidationException::withMessages([
                'otp' => 'Your OTP has expired or was not found. Please request a new one.',
            ]);
        }

        if ($record->attempts >= self::MAX_ATTEMPTS) {
            throw ValidationException::withMessages([
                'otp' => 'Too many incorrect attempts. Please request a new OTP.',
            ]);
        }

        if (! Hash::check($otp, $record->otp_hash)) {
            $record->increment('attempts');

            throw ValidationException::withMessages([
                'otp' => 'The OTP you entered is incorrect.',
            ]);
        }

        if ($markVerified) {
            $record->update([
                'verified_at' => now(),
            ]);
        }

        return $record;
    }

    /**
     * Ensure the email has a recently verified OTP record.
     *
     * @throws ValidationException
     */
    public function ensureRecentlyVerified(string $email, int $withinMinutes = 30): void
    {
        $record = OtpVerification::where('email', $email)
            ->latest()
            ->first();

        if (! $record || ! $record->isVerified() || $record->verified_at->lt(now()->subMinutes($withinMinutes))) {
            throw ValidationException::withMessages([
                'email' => 'Please verify your email address with OTP before submitting.',
            ]);
        }
    }

    /**
     * Remove all OTP records for the given email address.
     */
    public function clear(string $email): void
    {
        OtpVerification::where('email', $email)->delete();
    }
}
