<?php

namespace App\Services;

use App\Models\Pass;
use App\Models\PassScanLog;
use App\Models\Registration;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Str;

class PassService
{
    /**
     * Issue active passes for a PAID registration (1 primary delegate pass + 1 per guest).
     * Idempotent: existing passes for the same registration/guest are preserved.
     *
     * @return Collection<int, Pass>
     */
    public function issueForRegistration(Registration $registration): Collection
    {
        if ($registration->payment_status !== 'paid' || $registration->status === 'review_required') {
            return new Collection();
        }

        $registration->loadMissing(['user', 'guests']);

        $baseCode = $this->normalizeBaseCode($registration);
        $categoryLabel = $registration->registration_type
            ? Str::headline(str_replace('_', ' ', $registration->registration_type))
            : 'Delegate';

        // Primary Delegate Pass
        $existingDelegatePass = Pass::where('registration_id', $registration->id)
            ->whereNull('registration_guest_id')
            ->first();

        if (! $existingDelegatePass) {
            Pass::create([
                'registration_id' => $registration->id,
                'registration_guest_id' => null,
                'pass_number' => $this->uniquePassNumber($baseCode.'-D'),
                'pass_token' => $this->generateToken(),
                'pass_type' => $registration->participant_type ?: 'delegate',
                'holder_name' => $registration->call_name ?: ($registration->user?->name ?? 'Delegate'),
                'category_label' => $categoryLabel,
                'club_name' => $registration->club ?: $registration->user?->club_name,
                'dietary_restriction' => $registration->dietary_restriction,
                'status' => Pass::STATUS_ACTIVE,
                'issued_at' => now(),
            ]);
        }

        // Accompanying Guest Passes
        foreach ($registration->guests->values() as $index => $guest) {
            $existingGuestPass = Pass::where('registration_id', $registration->id)
                ->where('registration_guest_id', $guest->id)
                ->first();

            if ($existingGuestPass) {
                continue;
            }

            $guestNum = $index + 1;
            $passType = $guest->guest_type
                ?: (Str::contains(strtolower((string) $guest->relationship), 'spouse') ? 'spouse' : 'guest');

            Pass::create([
                'registration_id' => $registration->id,
                'registration_guest_id' => $guest->id,
                'pass_number' => $this->uniquePassNumber($baseCode.'-G'.$guestNum),
                'pass_token' => $this->generateToken(),
                'pass_type' => $passType,
                'holder_name' => $guest->full_name,
                'category_label' => $guest->relationship ?: Str::headline($passType),
                'club_name' => $registration->club ?: $registration->user?->club_name,
                'dietary_restriction' => $guest->dietary_restriction,
                'status' => Pass::STATUS_ACTIVE,
                'issued_at' => now(),
            ]);
        }

        return Pass::where('registration_id', $registration->id)
            ->orderByRaw('CASE WHEN registration_guest_id IS NULL THEN 0 ELSE 1 END')
            ->orderBy('id')
            ->get();
    }

    /**
     * Scan a pass token at a given checkpoint and log the attempt.
     *
     * @return array<string, mixed>
     */
    public function scan(string $token, string $checkpoint = 'main_gate', ?User $scanner = null): array
    {
        $cleanToken = trim($token);
        $checkpoint = trim($checkpoint) ?: 'main_gate';

        if ($cleanToken === '') {
            $this->logScan(null, $scanner, $cleanToken, $checkpoint, PassScanLog::RESULT_INVALID, 'Empty token');

            return [
                'success' => false,
                'result' => PassScanLog::RESULT_INVALID,
                'message' => 'Invalid pass token.',
                'pass' => null,
            ];
        }

        $pass = Pass::with(['registration.user', 'guest'])
            ->where('pass_token', $cleanToken)
            ->first();

        if (! $pass) {
            $this->logScan(null, $scanner, $cleanToken, $checkpoint, PassScanLog::RESULT_INVALID, 'Token not found');

            return [
                'success' => false,
                'result' => PassScanLog::RESULT_INVALID,
                'message' => 'Pass not found or invalid QR code.',
                'pass' => null,
            ];
        }

        if (
            $pass->isRevoked()
            || $pass->registration?->payment_status !== 'paid'
            || $pass->registration?->status === 'review_required'
        ) {
            $reason = $pass->isRevoked()
                ? 'Pass revoked'
                : ($pass->registration?->status === 'review_required'
                    ? 'Registration payment requires review'
                    : 'Registration not paid');
            $this->logScan($pass, $scanner, null, $checkpoint, PassScanLog::RESULT_REVOKED, $reason);

            return [
                'success' => false,
                'result' => PassScanLog::RESULT_REVOKED,
                'message' => $pass->isRevoked()
                    ? 'This pass has been revoked.'
                    : 'This registration is not paid.',
                'pass' => $this->formatPassSummary($pass),
            ];
        }

        $previousScan = $pass->lastAllowedScanAt($checkpoint);

        if ($previousScan) {
            $this->logScan($pass, $scanner, null, $checkpoint, PassScanLog::RESULT_DUPLICATE, 'Already scanned at checkpoint');

            return [
                'success' => false,
                'result' => PassScanLog::RESULT_DUPLICATE,
                'message' => 'Already scanned at '.$this->checkpointLabel($checkpoint).'.',
                'previous_scanned_at' => $previousScan->scanned_at?->toIso8601String(),
                'pass' => $this->formatPassSummary($pass),
            ];
        }

        $log = $this->logScan($pass, $scanner, null, $checkpoint, PassScanLog::RESULT_ALLOWED);

        return [
            'success' => true,
            'result' => PassScanLog::RESULT_ALLOWED,
            'message' => 'Pass verified — entry allowed.',
            'scanned_at' => $log->scanned_at?->toIso8601String(),
            'checkpoint' => $checkpoint,
            'checkpoint_label' => $this->checkpointLabel($checkpoint),
            'pass' => $this->formatPassSummary($pass),
        ];
    }

    /**
     * Revoke an active pass.
     */
    public function revoke(Pass $pass): Pass
    {
        $pass->update([
            'status' => Pass::STATUS_REVOKED,
            'revoked_at' => now(),
        ]);

        return $pass->refresh();
    }

    /**
     * @return array<string, mixed>
     */
    public function formatPassSummary(Pass $pass): array
    {
        return [
            'id' => $pass->id,
            'pass_number' => $pass->pass_number,
            'pass_type' => $pass->pass_type,
            'holder_name' => $pass->holder_name,
            'category_label' => $pass->category_label,
            'club_name' => $pass->club_name,
            'dietary_restriction' => $pass->dietary_restriction,
            'status' => $pass->status,
            'registration_code' => $pass->registration?->registration_code,
            'photo_url' => $pass->isPrimaryDelegate() ? $pass->registration?->user?->profile_photo_url : null,
            'issued_at' => $pass->issued_at?->toIso8601String(),
        ];
    }

    public function checkpointLabel(string $checkpoint): string
    {
        $checkpoints = config('conference.pass_checkpoints', []);

        return (string) ($checkpoints[$checkpoint] ?? Str::headline(str_replace('_', ' ', $checkpoint)));
    }

    /**
     * Generate a pure SVG base64 data URI for the given pass token.
     */
    public function qrDataUri(string $token, int $size = 220): string
    {
        $renderer = new \BaconQrCode\Renderer\ImageRenderer(
            new \BaconQrCode\Renderer\RendererStyle\RendererStyle($size, 1),
            new \BaconQrCode\Renderer\Image\SvgImageBackEnd()
        );
        $writer = new \BaconQrCode\Writer($renderer);
        $svg = $writer->writeString($token);

        return 'data:image/svg+xml;base64,'.base64_encode($svg);
    }

    private function logScan(
        ?Pass $pass,
        ?User $scanner,
        ?string $rawToken,
        string $checkpoint,
        string $result,
        ?string $notes = null,
    ): PassScanLog {
        return PassScanLog::create([
            'pass_id' => $pass?->id,
            'scanned_by' => $scanner?->id,
            'raw_token' => $rawToken !== null ? Str::limit($rawToken, 120, '') : null,
            'checkpoint' => $checkpoint,
            'result' => $result,
            'notes' => $notes,
            'scanned_at' => now(),
        ]);
    }

    private function generateToken(): string
    {
        do {
            $token = Str::uuid()->toString().'-'.Str::lower(Str::random(12));
        } while (Pass::where('pass_token', $token)->exists());

        return $token;
    }

    private function normalizeBaseCode(Registration $registration): string
    {
        $code = trim((string) ($registration->registration_code ?: 'C9-'.$registration->id));

        return strtoupper(preg_replace('/[^A-Za-z0-9\-]/', '', $code) ?: 'C9-'.$registration->id);
    }

    private function uniquePassNumber(string $candidate): string
    {
        $number = $candidate;
        $suffix = 1;

        while (Pass::where('pass_number', $number)->exists()) {
            $suffix++;
            $number = $candidate.'-'.$suffix;
        }

        return $number;
    }
}
