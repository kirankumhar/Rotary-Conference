<?php

namespace App\Http\Controllers;

use App\Models\PassScanLog;
use App\Services\PassService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Inertia\Response;

class ScannerController extends Controller
{
    public function __construct(
        private readonly PassService $passService,
    ) {
    }

    /**
     * Display the mobile-friendly Volunteer QR Scanner page.
     */
    public function index(Request $request): Response
    {
        $configured = config('conference.pass_checkpoints', ['main_gate' => 'Main Gate Entry']);
        $checkpoints = collect($configured)
            ->map(fn (string $label, string $key) => [
                'key' => $key,
                'label' => $label,
            ])
            ->values()
            ->all();

        $recentLogs = PassScanLog::with(['pass', 'scanner:id,name'])
            ->latest('scanned_at')
            ->take(20)
            ->get()
            ->map(fn (PassScanLog $log) => [
                'id' => $log->id,
                'pass_number' => $log->pass?->pass_number,
                'holder_name' => $log->pass?->holder_name,
                'checkpoint' => $log->checkpoint,
                'checkpoint_label' => $this->passService->checkpointLabel($log->checkpoint),
                'result' => $log->result,
                'scanner_name' => $log->scanner?->name,
                'scanned_at' => $log->scanned_at?->toIso8601String(),
            ])
            ->values()
            ->all();

        return Inertia::render('Scanner/Index', [
            'checkpoints' => $checkpoints,
            'recentLogs' => $recentLogs,
        ]);
    }

    /**
     * Process a QR scan from the Volunteer web scanner UI.
     */
    public function scan(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'pass_token' => ['required', 'string', 'max:120'],
            'checkpoint' => ['nullable', 'string', 'max:60'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();
        $checkpoint = trim((string) ($validated['checkpoint'] ?? 'main_gate')) ?: 'main_gate';

        $result = $this->passService->scan(
            $validated['pass_token'],
            $checkpoint,
            $request->user()
        );

        $statusCode = match ($result['result']) {
            PassScanLog::RESULT_ALLOWED => 200,
            PassScanLog::RESULT_DUPLICATE => 409,
            PassScanLog::RESULT_REVOKED => 403,
            default => 404,
        };

        return response()->json($result, $statusCode);
    }
}
