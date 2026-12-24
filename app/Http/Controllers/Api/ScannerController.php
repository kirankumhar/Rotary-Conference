<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PassScanLog;
use App\Services\PassService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ScannerController extends Controller
{
    public function __construct(
        private readonly PassService $passService,
    ) {
    }

    /**
     * List configured scan checkpoints.
     */
    public function checkpoints(): JsonResponse
    {
        $configured = config('conference.pass_checkpoints', ['main_gate' => 'Main Gate Entry']);
        $data = collect($configured)
            ->map(fn (string $label, string $key) => [
                'key' => $key,
                'label' => $label,
            ])
            ->values();

        return response()->json([
            'success' => true,
            'data' => $data,
        ]);
    }

    /**
     * Validate and log a scanned QR pass token at a checkpoint.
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

    /**
     * Return recent scan logs.
     */
    public function logs(Request $request): JsonResponse
    {
        $query = PassScanLog::with(['pass', 'scanner:id,name'])
            ->latest('scanned_at');

        if ($request->filled('checkpoint')) {
            $query->where('checkpoint', trim((string) $request->query('checkpoint')));
        }

        if ($request->boolean('mine')) {
            $query->where('scanned_by', $request->user()->id);
        }

        $limit = min(100, max(1, (int) $request->query('limit', 30)));

        $logs = $query->take($limit)->get()->map(fn (PassScanLog $log) => [
            'id' => $log->id,
            'pass_number' => $log->pass?->pass_number,
            'holder_name' => $log->pass?->holder_name,
            'pass_type' => $log->pass?->pass_type,
            'checkpoint' => $log->checkpoint,
            'checkpoint_label' => $this->passService->checkpointLabel($log->checkpoint),
            'result' => $log->result,
            'notes' => $log->notes,
            'scanner_name' => $log->scanner?->name,
            'scanned_at' => $log->scanned_at?->toIso8601String(),
        ])->values();

        return response()->json([
            'success' => true,
            'count' => $logs->count(),
            'data' => $logs,
        ]);
    }
}
