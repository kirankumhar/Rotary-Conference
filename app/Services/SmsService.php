<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

class SmsService
{
    /**
     * Send a 6-digit OTP to the given 10-digit mobile number.
     * Uses the configured SMS driver, falling back to 'log' until
     * production SMS/WhatsApp credentials are configured.
     */
    public function sendOtp(string $phone, string $otp): void
    {
        $driver = config('services.sms.driver', 'log');

        if ($driver === 'log') {
            Log::info("[SMS OTP] Phone: {$phone} | OTP: {$otp}");

            return;
        }

        // Future SMS/WhatsApp provider integration goes here.
        Log::info("[SMS OTP ({$driver} fallback)] Phone: {$phone} | OTP: {$otp}");
    }
}
