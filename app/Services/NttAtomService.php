<?php

namespace App\Services;

use App\Mail\RegistrationFinalSubmittedMail;
use App\Models\Payment;
use App\Models\PaymentLog;
use App\Models\Registration;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class NttAtomService
{
    public function __construct(
        private readonly AtomAes $aes,
    ) {
    }

    /**
     * Initiate an NTT ATOM payment attempt (or UAT test simulator if password is not configured).
     *
     * @return array<string, mixed>
     */
    public function initiate(Registration $registration, User $user, string $returnUrl, string $ip): array
    {
        $isProduction = app()->environment('production') || config('services.ntt_atom.mode') === 'production';
        $mid = (string) config('services.ntt_atom.mid');
        $password = (string) config('services.ntt_atom.password');
        $requestKey = (string) config('services.ntt_atom.request_key');
        $responseKey = (string) config('services.ntt_atom.response_key');
        $authUrl = (string) config('services.ntt_atom.auth_url');
        $checkoutJs = (string) config('services.ntt_atom.checkout_js');
        $useSimulator = ! $isProduction && $password === '' && (bool) config('services.ntt_atom.simulator', false);

        if ($password === '' && ! $useSimulator) {
            throw new RuntimeException('NTT ATOM payment gateway credentials are not configured.');
        }

        $prepared = DB::transaction(function () use ($registration, $useSimulator) {
            $lockedRegistration = Registration::whereKey($registration->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedRegistration->payment_status === 'paid') {
                throw new RuntimeException('This registration has already been paid.');
            }

            $lockedRegistration->recalculateTotal();
            $lockedRegistration->refresh();
            $amount = $this->resolveChargeAmount($lockedRegistration);

            if ($amount <= 0) {
                throw new RuntimeException('Total payable amount must be greater than zero.');
            }

            $existingPayment = Payment::where('registration_id', $lockedRegistration->id)
                ->whereIn('status', ['initiated', 'pending'])
                ->whereNotNull('merchant_txn_id')
                ->latest('id')
                ->lockForUpdate()
                ->first();

            if ($existingPayment) {
                $existingAmount = round((float) $existingPayment->amount, 2);
                if (
                    $existingPayment->status === 'pending'
                    && $existingPayment->atom_token_id
                    && abs($existingAmount - $amount) < 0.01
                ) {
                    return [
                        'payment' => $existingPayment,
                        'amount' => $amount,
                        'reused' => true,
                    ];
                }

                throw new RuntimeException('A payment attempt is already in progress. Please verify its status before starting another payment.');
            }

            $merchantTxnId = 'C9-'.$lockedRegistration->id.'-'.now()->format('YmdHis').'-'.strtoupper(Str::random(4));

            return [
                'payment' => Payment::create([
                    'registration_id' => $lockedRegistration->id,
                    'merchant_txn_id' => $merchantTxnId,
                    'gateway_name' => 'NTT_ATOM',
                    'currency' => 'INR',
                    'amount' => $amount,
                    'method' => 'ntt_atom',
                    'payment_mode' => $useSimulator ? 'simulator' : null,
                    'status' => 'initiated',
                    'initiated_at' => now(),
                ]),
                'amount' => $amount,
                'reused' => false,
            ];
        });

        $payment = $prepared['payment'];
        $amount = $prepared['amount'];
        $registration->refresh();

        $custEmail = $user->email ?: 'delegate@rotarycloud9.in';
        $custMobile = $registration->whatsapp ?: ($user->phone ?: '9999999999');

        if ($prepared['reused']) {
            $isSimulatorPayment = $payment->payment_mode === 'simulator'
                || Str::startsWith((string) $payment->atom_token_id, 'SIM-ATOM-');

            if ($isSimulatorPayment && ! $useSimulator) {
                throw new RuntimeException('A simulator payment attempt is still pending. Verify or resolve it before switching payment modes.');
            }

            $payload = [
                'paymentId' => $payment->id,
                'merchantTxnId' => $payment->merchant_txn_id,
                'atomTokenId' => (string) $payment->atom_token_id,
                'merchId' => $mid,
                'custEmail' => $custEmail,
                'custMobile' => preg_replace('/\D+/', '', (string) $custMobile) ?: '9999999999',
                'returnUrl' => $returnUrl,
                'amount' => number_format($amount, 2, '.', ''),
                'reused' => true,
            ];

            if ($isSimulatorPayment) {
                return ['mode' => 'simulator', ...$payload];
            }

            return [
                'mode' => 'atom',
                ...$payload,
                'checkoutJs' => $checkoutJs,
                'atomEnv' => config('services.ntt_atom.mode') === 'production' ? 'prod' : 'uat',
            ];
        }

        $merchantTxnId = (string) $payment->merchant_txn_id;
        $txnDate = now()->format('Y-m-d H:i:s');

        $sanitizedPayload = [
            'payInstrument' => [
                'headDetails' => [
                    'version' => 'OTSv1.1',
                    'api' => 'AUTH',
                    'platform' => 'FLASH',
                ],
                'merchDetails' => [
                    'merchId' => $mid,
                    'userId' => '',
                    'password' => '***REDACTED***',
                    'merchTxnId' => $merchantTxnId,
                    'merchTxnDate' => $txnDate,
                ],
                'payDetails' => [
                    'amount' => number_format($amount, 2, '.', ''),
                    'product' => (string) config('services.ntt_atom.product', 'NSE'),
                    'custAccNo' => '213232323',
                    'txnCurrency' => 'INR',
                ],
                'custDetails' => [
                    'custEmail' => $custEmail,
                    'custMobile' => $custMobile,
                ],
                'extras' => [
                    'udf1' => (string) ($registration->registration_code ?? $registration->id),
                    'udf2' => (string) $registration->registration_type,
                    'udf3' => (string) $registration->pricing_phase,
                    'udf4' => '',
                    'udf5' => '',
                ],
            ],
        ];

        PaymentLog::create([
            'payment_id' => $payment->id,
            'event_type' => 'token_request',
            'request_payload' => json_encode($sanitizedPayload, JSON_UNESCAPED_SLASHES),
            'ip_address' => $ip,
            'processed' => true,
        ]);

        if ($useSimulator) {
            $simToken = 'SIM-ATOM-'.strtoupper(Str::random(12));
            $payment->update([
                'atom_token_id' => $simToken,
                'status' => 'pending',
            ]);

            return [
                'mode' => 'simulator',
                'paymentId' => $payment->id,
                'merchantTxnId' => $merchantTxnId,
                'atomTokenId' => $simToken,
                'merchId' => $mid,
                'amount' => number_format($amount, 2, '.', ''),
                'custEmail' => $custEmail,
                'custMobile' => $custMobile,
                'returnUrl' => $returnUrl,
            ];
        }

        $actualPayload = $sanitizedPayload;
        $actualPayload['payInstrument']['merchDetails']['password'] = $password;

        $encData = $this->aes->encrypt((string) json_encode($actualPayload), $requestKey);

        try {
            $response = Http::asForm()
                ->timeout(20)
                ->post($authUrl, [
                    'encData' => $encData,
                    'merchId' => $mid,
                ]);
        } catch (Throwable $e) {
            $payment->update([
                'status' => 'failed',
                'gateway_response_code' => 'AUTH_FAILED',
                'gateway_response_message' => $e->getMessage(),
            ]);

            PaymentLog::create([
                'payment_id' => $payment->id,
                'event_type' => 'token_response',
                'ip_address' => $ip,
                'processed' => false,
                'error_message' => $e->getMessage(),
            ]);

            throw $e;
        }

        $body = $response->body();
        parse_str($body, $parsedQuery);
        $rawEncResp = $parsedQuery['encData'] ?? null;

        $decryptedJson = $rawEncResp ? $this->aes->decrypt((string) $rawEncResp, $responseKey) : $body;
        $decoded = json_decode($decryptedJson, true);
        $respDetails = is_array($decoded) ? ($decoded['responseDetails'] ?? []) : [];
        $respCode = $respDetails['statusCode'] ?? $respDetails['txnStatusCode'] ?? null;
        $respMessage = $respDetails['message'] ?? $respDetails['txnDescription'] ?? null;

        $atomTokenId = $decoded['atomTokenId'] ?? null;
        $isEmptyBody = trim($body) === '';

        PaymentLog::create([
            'payment_id' => $payment->id,
            'event_type' => 'token_response',
            'response_payload' => $decryptedJson !== '' ? $decryptedJson : $body,
            'http_status' => $response->status(),
            'ip_address' => $ip,
            'processed' => is_array($decoded) && isset($decoded['atomTokenId']),
            'error_message' => is_array($decoded)
                ? $respMessage
                : ($isEmptyBody
                    ? 'Empty response body from gateway (check MID/password/keys/Product ID/activation)'
                    : 'Invalid gateway response'),
        ]);

        if (! $response->successful() || ! $atomTokenId) {
            \Illuminate\Support\Facades\Log::error('NTT ATOM token init failed', [
                'payment_id' => $payment->id,
                'http_status' => $response->status(),
                'body_length' => strlen($body),
                'has_enc_data' => $rawEncResp !== null,
                'request_id' => $response->header('x-amzn-RequestId'),
                'resp_code' => $respCode,
                'resp_message' => $respMessage,
                'product' => config('services.ntt_atom.product'),
                'auth_url' => $authUrl,
            ]);

            $payment->update([
                'status' => 'failed',
                'gateway_response_code' => $respCode ?? 'AUTH_FAILED',
                'gateway_response_message' => $respMessage ?? 'Unable to initialize payment gateway.',
            ]);

            throw new RuntimeException($respMessage ?? 'Unable to initialize NTT ATOM payment.');
        }

        $payment->update([
            'atom_token_id' => (string) $atomTokenId,
            'status' => 'pending',
        ]);

        return [
            'mode' => 'atom',
            'atomEnv' => config('services.ntt_atom.mode') === 'production' ? 'prod' : 'uat',
            'paymentId' => $payment->id,
            'merchantTxnId' => $merchantTxnId,
            'atomTokenId' => (string) $atomTokenId,
            'merchId' => $mid,
            'amount' => number_format($amount, 2, '.', ''),
            'custEmail' => $custEmail,
            'custMobile' => $custMobile,
            'returnUrl' => $returnUrl,
            'checkoutJs' => $checkoutJs,
        ];
    }

    /**
     * Decrypt, validate, and atomically record NTT ATOM callback response.
     */
    public function handleCallback(string $encData, string $ip): Payment
    {
        $responseKey = (string) config('services.ntt_atom.response_key');
        $expectedMid = (string) config('services.ntt_atom.mid');

        $decrypted = $this->aes->decrypt($encData, $responseKey);
        $decoded = json_decode($decrypted, true);

        if (! is_array($decoded) || ! isset($decoded['payInstrument'])) {
            throw new RuntimeException('Invalid or tampered payment response.');
        }

        $instrument = $decoded['payInstrument'];
        $merchTxnId = (string) ($instrument['merchDetails']['merchTxnId'] ?? '');
        $mid = (string) ($instrument['merchDetails']['merchId'] ?? '');
        $atomTxnId = (string) ($instrument['payDetails']['atomTxnId'] ?? '');
        $amount = round((float) ($instrument['payDetails']['amount'] ?? 0), 2);
        $currency = strtoupper((string) ($instrument['payDetails']['txnCurrency'] ?? ''));
        $statusCode = (string) ($instrument['responseDetails']['statusCode'] ?? $instrument['responseDetails']['txnStatusCode'] ?? '');
        $statusMsg = (string) ($instrument['responseDetails']['message'] ?? $instrument['responseDetails']['txnDescription'] ?? '');
        $mode = (string) ($instrument['payModeSpecificData']['subChannel'][0] ?? ($instrument['payModeSpecificData']['payMode'] ?? ''));
        $bankRef = (string) ($instrument['payModeSpecificData']['bankDetails']['bankTxnId'] ?? '');

        return DB::transaction(function () use (
            $merchTxnId,
            $mid,
            $expectedMid,
            $atomTxnId,
            $amount,
            $currency,
            $statusCode,
            $statusMsg,
            $mode,
            $bankRef,
            $decrypted,
            $ip
        ) {
            $payment = Payment::where('merchant_txn_id', $merchTxnId)
                ->lockForUpdate()
                ->first();

            if (! $payment) {
                throw new RuntimeException('Matching payment transaction not found.');
            }

            PaymentLog::create([
                'payment_id' => $payment->id,
                'event_type' => 'checkout_callback',
                'response_payload' => $decrypted,
                'http_status' => 200,
                'ip_address' => $ip,
                'processed' => true,
            ]);

            if ($payment->status === 'success') {
                return $payment;
            }

            $isSuccess = $statusCode === 'OTS0000'
                && $mid === $expectedMid
                && $currency === 'INR'
                && abs($amount - round((float) $payment->amount, 2)) < 0.01
                && $atomTxnId !== '';

            if ($isSuccess) {
                $this->markPaymentSucceeded($payment, $atomTxnId, $mode, $bankRef, $statusCode, $statusMsg);
            } else {
                $payment->update([
                    'gateway_txn_id' => $atomTxnId ?: null,
                    'payment_mode' => $mode ?: null,
                    'gateway_reference' => $bankRef ?: null,
                    'gateway_response_code' => $statusCode ?: 'FAILED',
                    'gateway_response_message' => $statusMsg ?: 'Payment was not successful.',
                    'status' => $statusCode === 'OTS0002' ? 'cancelled' : 'failed',
                ]);
            }

            return $payment->fresh();
        });
    }

    /**
     * Complete or fail a simulated UAT payment (only when simulator is active).
     */
    public function handleSimulation(Payment $payment, string $outcome, string $ip): Payment
    {
        return DB::transaction(function () use ($payment, $outcome, $ip) {
            $locked = Payment::where('id', $payment->id)->lockForUpdate()->firstOrFail();

            if ($locked->status === 'success') {
                return $locked;
            }

            $simTxnId = 'SIM-TXN-'.strtoupper(Str::random(10));
            $isSuccess = $outcome === 'success';

            PaymentLog::create([
                'payment_id' => $locked->id,
                'event_type' => 'checkout_callback',
                'response_payload' => json_encode([
                    'simulated' => true,
                    'outcome' => $outcome,
                    'merchantTxnId' => $locked->merchant_txn_id,
                    'gatewayTxnId' => $simTxnId,
                    'amount' => $locked->amount,
                    'currency' => 'INR',
                ]),
                'http_status' => 200,
                'ip_address' => $ip,
                'processed' => true,
            ]);

            if ($isSuccess) {
                $this->markPaymentSucceeded(
                    $locked,
                    $simTxnId,
                    'UPI',
                    'SIM-UTR-'.strtoupper(Str::random(8)),
                    'OTS0000',
                    'Simulated UAT payment successful',
                );
            } else {
                $locked->update([
                    'gateway_txn_id' => $simTxnId,
                    'gateway_response_code' => 'OTS0001',
                    'gateway_response_message' => 'Simulated UAT payment failed by tester',
                    'status' => 'failed',
                ]);
            }

            return $locked->fresh();
        });
    }

    private function markPaymentSucceeded(
        Payment $payment,
        string $gatewayTxnId,
        string $mode,
        string $bankRef,
        string $code,
        string $message
    ): void {
        $now = now();

        $payment->update([
            'gateway_txn_id' => $gatewayTxnId,
            'payment_mode' => $mode ?: 'ONLINE',
            'gateway_reference' => $bankRef ?: $gatewayTxnId,
            'gateway_response_code' => $code,
            'gateway_response_message' => $message,
            'status' => 'success',
            'paid_at' => $now,
            'verified_at' => $now,
        ]);

        $registration = $payment->registration;
        $regCode = $registration->registration_code
            ?? 'RC-2028-'.str_pad((string) $registration->id, 4, '0', STR_PAD_LEFT);

        $paidAmount = round((float) $payment->amount, 2);
        $expectedAmount = $this->resolveChargeAmount($registration);
        $hasAmountMismatch = abs($paidAmount - $expectedAmount) > 0.01;

        if ($hasAmountMismatch) {
            Log::error('NTT ATOM payment amount mismatch detected', [
                'payment_id' => $payment->id,
                'registration_id' => $registration->id,
                'paid_amount' => $paidAmount,
                'expected_amount' => $expectedAmount,
            ]);

            PaymentLog::create([
                'payment_id' => $payment->id,
                'event_type' => 'amount_mismatch',
                'response_payload' => json_encode([
                    'paid_amount' => $paidAmount,
                    'expected_amount' => $expectedAmount,
                ]),
                'http_status' => 200,
                'processed' => false,
                'error_message' => "Amount mismatch: paid {$paidAmount}, expected {$expectedAmount}",
            ]);
        }

        $registration->update([
            'registration_code' => $regCode,
            'currency' => 'INR',
            'payment_option' => 'pay_now',
            'payment_status' => 'paid',
            'status' => $hasAmountMismatch ? 'review_required' : 'confirmed',
            'confirmed_at' => $registration->confirmed_at ?? $now,
            'final_submitted_at' => $registration->final_submitted_at ?? $now,
            'current_step' => max((int) $registration->current_step, 5),
        ]);

        $registrationId = $registration->id;
        DB::afterCommit(function () use ($registrationId, $hasAmountMismatch) {
            if ($hasAmountMismatch) {
                return;
            }

            try {
                $reg = Registration::with(['user', 'guests', 'sessions'])->find($registrationId);
                if (! $reg) {
                    return;
                }

                try {
                    app(PassService::class)->issueForRegistration($reg);
                } catch (Throwable $e) {
                    Log::warning('Failed to auto-issue passes: '.$e->getMessage(), [
                        'registration_id' => $registrationId,
                    ]);
                }

                if ($reg->user?->email) {
                    Mail::to($reg->user->email)->send(new RegistrationFinalSubmittedMail($reg));
                }
            } catch (Throwable $e) {
                Log::warning('Failed to send registration confirmation email: '.$e->getMessage(), [
                    'registration_id' => $registrationId,
                ]);
            }
        });
    }

    /**
     * Query NTT ATOM Transaction Status API for a pending/initiated payment.
     * Prevents stuck "pending" registrations when a user closes their browser after paying.
     *
     * @return array{status: string, code: string, message: string, changed: bool}
     */
    public function verifyTransactionStatus(Payment $payment): array
    {
        if ($payment->status === 'success') {
            return [
                'status' => 'success',
                'code' => (string) ($payment->gateway_response_code ?: 'OTS0000'),
                'message' => 'Payment is already verified as paid.',
                'changed' => false,
            ];
        }

        $mid = (string) config('services.ntt_atom.mid');
        $password = (string) config('services.ntt_atom.password');
        $requestKey = (string) config('services.ntt_atom.request_key');
        $responseKey = (string) config('services.ntt_atom.response_key');

        $statusUrl = trim((string) config('services.ntt_atom.status_url'));
        if ($statusUrl === '') {
            $authUrl = (string) config('services.ntt_atom.auth_url');
            $statusUrl = str_contains($authUrl, '/ots/aipay/auth')
                ? str_replace('/ots/aipay/auth', '/ots/payment/status', $authUrl)
                : 'https://payment1.atomtech.in/ots/payment/status';
        }

        if ($password === '' || ! $payment->merchant_txn_id) {
            return [
                'status' => (string) $payment->status,
                'code' => 'SKIPPED',
                'message' => 'Live credentials or merchant transaction ID missing.',
                'changed' => false,
            ];
        }

        $txnDate = ($payment->created_at ?? now())->timezone('Asia/Kolkata')->format('Y-m-d');
        $payload = [
            'payInstrument' => [
                'headDetails' => [
                    'api' => 'TXNVERIFICATION',
                    'source' => 'OTS',
                ],
                'merchDetails' => [
                    'merchId' => $mid,
                    'password' => $password,
                    'merchTxnId' => (string) $payment->merchant_txn_id,
                    'merchTxnDate' => $txnDate,
                ],
                'payDetails' => [
                    'amount' => number_format((float) $payment->amount, 2, '.', ''),
                    'txnCurrency' => (string) ($payment->currency ?: 'INR'),
                ],
            ],
        ];

        $encData = $this->aes->encrypt((string) json_encode($payload), $requestKey);

        $response = Http::asForm()
            ->timeout(20)
            ->post($statusUrl, [
                'encData' => $encData,
                'merchId' => $mid,
            ]);

        $body = $response->body();
        parse_str($body, $parsedQuery);
        $rawEncResp = $parsedQuery['encData'] ?? null;
        $decryptedJson = $rawEncResp ? $this->aes->decrypt((string) $rawEncResp, $responseKey) : $body;
        $decoded = json_decode($decryptedJson, true);

        $instrument = is_array($decoded)
            ? ($decoded['payInstrument'][0] ?? $decoded['payInstrument'] ?? $decoded)
            : [];
        $statusCode = (string) ($instrument['responseDetails']['statusCode']
            ?? $instrument['responseDetails']['txnStatusCode']
            ?? '');
        $statusMsg = (string) ($instrument['responseDetails']['message']
            ?? $instrument['responseDetails']['txnDescription']
            ?? '');
        $atomTxnId = (string) ($instrument['payDetails']['atomTxnId'] ?? '');
        $bankRef = (string) ($instrument['payModeSpecificData']['bankDetails']['bankTxnId'] ?? '');
        $mode = (string) ($instrument['payModeSpecificData']['subChannel'][0] ?? 'ONLINE');

        PaymentLog::create([
            'payment_id' => $payment->id,
            'event_type' => 'status_check',
            'response_payload' => $decryptedJson !== '' ? $decryptedJson : $body,
            'http_status' => $response->status(),
            'ip_address' => '127.0.0.1',
            'processed' => $statusCode !== '',
            'error_message' => $statusCode === 'OTS0000' ? null : ($statusMsg ?: 'Pending or unknown status'),
        ]);

        if (! $response->successful() || $statusCode === '') {
            return [
                'status' => (string) $payment->status,
                'code' => 'UNAVAILABLE',
                'message' => 'Could not verify status with NTT ATOM right now. Please try again shortly.',
                'changed' => false,
            ];
        }

        if ($statusCode === 'OTS0000') {
            DB::transaction(function () use ($payment, $atomTxnId, $mode, $bankRef, $statusCode, $statusMsg) {
                $locked = Payment::with('registration')->lockForUpdate()->find($payment->id);
                if (! $locked || $locked->status === 'success') {
                    return;
                }
                $this->markPaymentSucceeded($locked, $atomTxnId, $mode, $bankRef, $statusCode, $statusMsg ?: 'Verified via status API');
            });

            $requiresReview = Registration::whereKey($payment->registration_id)
                ->value('status') === 'review_required';

            return [
                'status' => 'success',
                'code' => $statusCode,
                'message' => $requiresReview
                    ? 'Payment was received, but the registration amount needs manual review. Please contact support; do not retry payment.'
                    : 'Payment verified as PAID! Your registration is confirmed.',
                'changed' => true,
            ];
        }

        if (in_array($statusCode, ['OTS0002', 'OTS0551', 'OTS0600'], true)) {
            $newStatus = $statusCode === 'OTS0002' ? 'cancelled' : 'failed';
            $payment->update([
                'gateway_response_code' => $statusCode,
                'gateway_response_message' => $statusMsg ?: 'Payment '.$newStatus,
                'status' => $newStatus,
            ]);

            return [
                'status' => $newStatus,
                'code' => $statusCode,
                'message' => $statusMsg ?: 'Payment was '.$newStatus.'.',
                'changed' => true,
            ];
        }

        return [
            'status' => (string) $payment->status,
            'code' => $statusCode,
            'message' => $statusMsg ?: 'Payment is still pending confirmation.',
            'changed' => false,
        ];
    }

    /**
     * Resolve the payable amount for NTT ATOM.
     * Supports temporary testing override via NTT_ATOM_TEST_AMOUNT in .env.
     */
    private function resolveChargeAmount(Registration $registration): float
    {
        $testAmount = config('services.ntt_atom.test_amount');
        if ($testAmount !== null && $testAmount !== '' && is_numeric($testAmount) && (float) $testAmount > 0) {
            return round((float) $testAmount, 2);
        }

        return round((float) $registration->total_amount, 2);
    }
}
