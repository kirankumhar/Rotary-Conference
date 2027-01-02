<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Services\NttAtomService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Throwable;

class NttAtomPaymentController extends Controller
{
    public function __construct(
        private readonly NttAtomService $atomService,
    ) {
    }

    public function initiate(Request $request): JsonResponse
    {
        $user = $request->user();
        $registration = $user->registration;

        if (! $registration || ! $registration->registration_type) {
            return response()->json([
                'message' => 'Please complete your registration details and pricing selection first.',
            ], 422);
        }

        if ($registration->payment_status === 'paid') {
            return response()->json([
                'message' => 'This registration has already been paid.',
            ], 422);
        }

        if (! $registration->accepted_policies_at) {
            if (! $request->boolean('accepted_policies')) {
                return response()->json([
                    'message' => 'Please accept the Terms & Conditions and Cancellation Policy before proceeding to payment.',
                ], 422);
            }

            $registration->update(['accepted_policies_at' => now()]);
        }

        try {
            $payload = $this->atomService->initiate(
                $registration,
                $user,
                route('ntt-atom.callback'),
                (string) $request->ip(),
            );

            return response()->json($payload);
        } catch (Throwable $e) {
            return response()->json([
                'message' => $e->getMessage() ?: 'Unable to initiate payment.',
            ], 422);
        }
    }

    public function callback(Request $request): RedirectResponse
    {
        $encData = (string) $request->input('encData', '');

        if ($encData === '') {
            return redirect()
                ->route('registration.index', ['step' => 5, 'payment_status' => 'cancelled'])
                ->with('status', 'Payment response was empty or cancelled.');
        }

        try {
            $payment = $this->atomService->handleCallback($encData, (string) $request->ip());

            if ($payment->status === 'success') {
                $registration = $payment->registration?->refresh();

                if ($registration?->status === 'review_required') {
                    return redirect()
                        ->route('registration.index', ['step' => 5, 'payment_status' => 'review_required'])
                        ->with('status', 'Payment was received, but the amount needs manual review. Please contact support and do not retry payment.');
                }

                if ($registration) {
                    app(\App\Services\PassService::class)->issueForRegistration($registration);
                }

                return redirect()
                    ->route('registration.index', ['step' => 5, 'payment_status' => 'success'])
                    ->with('status', 'Payment verified & successful! Your registration is confirmed.');
            }

            return redirect()
                ->route('registration.index', ['step' => 5, 'payment_status' => 'failed'])
                ->with('status', 'Payment failed: '.($payment->gateway_response_message ?: 'Please try again.'));
        } catch (Throwable $e) {
            return redirect()
                ->route('registration.index', ['step' => 5, 'payment_status' => 'error'])
                ->with('status', 'Payment verification error: '.$e->getMessage());
        }
    }

    public function simulate(Request $request): RedirectResponse
    {
        $password = (string) config('services.ntt_atom.password');
        $isProduction = app()->environment('production') || config('services.ntt_atom.mode') === 'production';
        $simulatorEnabled = ! $isProduction && $password === '' && (bool) config('services.ntt_atom.simulator', false);

        if (! $simulatorEnabled) {
            abort(403, 'Payment simulator is disabled.');
        }

        $validated = $request->validate([
            'payment_id' => ['required', 'integer', 'exists:payments,id'],
            'outcome' => ['required', 'in:success,failed'],
        ]);

        $payment = Payment::where('id', $validated['payment_id'])
            ->whereHas('registration', fn ($q) => $q->where('user_id', $request->user()->id))
            ->firstOrFail();

        $updated = $this->atomService->handleSimulation(
            $payment,
            $validated['outcome'],
            (string) $request->ip(),
        );

        $registration = $updated->registration?->refresh();
        $statusMessage = $registration?->status === 'review_required'
            ? 'Payment was received, but the amount needs manual review. Please contact support and do not retry payment.'
            : ($updated->status === 'success'
                ? 'Test payment successful! Your registration is confirmed.'
                : 'Test payment marked as failed. You can retry anytime.');

        return redirect()
            ->route('registration.index', ['step' => 5])
            ->with('status', $statusMessage);
    }

    /**
     * Allow a delegate to manually re-check their latest pending NTT ATOM payment status.
     */
    public function verifyStatus(Request $request): JsonResponse
    {
        $registration = $request->user()->registration;

        if (! $registration) {
            return response()->json([
                'success' => false,
                'message' => 'Registration not found.',
            ], 404);
        }

        if ($registration->payment_status === 'paid') {
            if ($registration->status === 'review_required') {
                return response()->json([
                    'success' => true,
                    'status' => 'review_required',
                    'message' => 'Payment was received, but the registration amount needs manual review. Please do not retry payment.',
                    'changed' => false,
                ]);
            }

            return response()->json([
                'success' => true,
                'status' => 'success',
                'message' => 'Your registration is already paid and confirmed.',
                'changed' => false,
            ]);
        }

        $payment = Payment::where('registration_id', $registration->id)
            ->whereNotNull('merchant_txn_id')
            ->latest('id')
            ->first();

        if (! $payment) {
            return response()->json([
                'success' => false,
                'status' => 'none',
                'message' => 'No payment attempt found to verify.',
                'changed' => false,
            ], 404);
        }

        $result = $this->atomService->verifyTransactionStatus($payment);

        return response()->json([
            'success' => $result['status'] === 'success',
            ...$result,
        ]);
    }
}
