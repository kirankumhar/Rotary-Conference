<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pass;
use App\Services\PassService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PassController extends Controller
{
    public function __construct(
        private readonly PassService $passService,
    ) {
    }

    /**
     * List all conference passes for the authenticated delegate (paid only).
     */
    public function index(Request $request): JsonResponse
    {
        $registration = $request->user()->registration;

        if (
            ! $registration
            || $registration->payment_status !== 'paid'
            || $registration->status === 'review_required'
        ) {
            return response()->json([
                'success' => true,
                'eligible' => false,
                'message' => 'Passes will be generated once payment is confirmed.',
                'count' => 0,
                'data' => [],
            ]);
        }

        $passes = $this->passService->issueForRegistration($registration);
        $passes->load('registration.user');

        $data = $passes->map(fn (Pass $pass) => $this->formatPass($pass))->values();

        return response()->json([
            'success' => true,
            'eligible' => true,
            'count' => $data->count(),
            'data' => $data,
        ]);
    }

    /**
     * Show a single pass owned by the authenticated delegate.
     */
    public function show(Request $request, Pass $pass): JsonResponse
    {
        $pass->load(['registration.user', 'scanLogs']);

        if ((int) $pass->registration?->user_id !== (int) $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to view this pass.',
            ], 403);
        }

        if (
            $pass->registration?->payment_status !== 'paid'
            || $pass->registration?->status === 'review_required'
            || $pass->isRevoked()
        ) {
            return response()->json([
                'success' => false,
                'message' => 'This pass is not active.',
            ], 403);
        }

        $payload = $this->formatPass($pass);
        $payload['scan_history'] = $pass->scanLogs->map(fn ($log) => [
            'checkpoint' => $log->checkpoint,
            'checkpoint_label' => $this->passService->checkpointLabel($log->checkpoint),
            'result' => $log->result,
            'scanned_at' => $log->scanned_at?->toIso8601String(),
        ])->values()->all();

        return response()->json([
            'success' => true,
            'data' => $payload,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatPass(Pass $pass): array
    {
        return [
            ...$this->passService->formatPassSummary($pass),
            'pass_token' => $pass->pass_token,
            'qr_data_uri' => $this->passService->qrDataUri($pass->pass_token),
            'pdf_url' => route('passes.pdf', $pass),
        ];
    }
}
