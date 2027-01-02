<?php

namespace Tests\Feature;

use App\Models\PassScanLog;
use App\Models\Registration;
use App\Models\RegistrationGuest;
use App\Models\User;
use App\Services\PassService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PassServiceTest extends TestCase
{
    use RefreshDatabase;

    private PassService $passService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->passService = app(PassService::class);
    }

    public function test_unpaid_registration_does_not_receive_passes(): void
    {
        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_code' => 'C9-2028-0001',
            'call_name' => 'Unpaid Delegate',
            'payment_status' => 'unpaid',
            'status' => 'draft',
            'total_amount' => 10000,
        ]);

        $passes = $this->passService->issueForRegistration($registration);

        $this->assertCount(0, $passes);
        $this->assertDatabaseCount('passes', 0);
    }

    public function test_registration_under_payment_review_does_not_receive_passes(): void
    {
        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_code' => 'C9-2028-0002',
            'call_name' => 'Review Delegate',
            'payment_status' => 'paid',
            'status' => 'review_required',
            'total_amount' => 10000,
        ]);

        $passes = $this->passService->issueForRegistration($registration);

        $this->assertCount(0, $passes);
        $this->assertDatabaseCount('passes', 0);
    }

    public function test_paid_registration_issues_delegate_and_guest_passes_idempotently(): void
    {
        $user = User::factory()->create(['name' => 'Rahul Sharma']);
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_code' => 'C9-2028-0010',
            'call_name' => 'Rahul Sharma',
            'club' => 'Rotary Club Jaipur',
            'registration_type' => 'couple',
            'payment_status' => 'paid',
            'status' => 'confirmed',
            'total_amount' => 19500,
        ]);

        RegistrationGuest::create([
            'registration_id' => $registration->id,
            'full_name' => 'Priya Sharma',
            'relationship' => 'Spouse',
            'guest_type' => 'spouse',
            'fee' => 0,
        ]);

        $firstRun = $this->passService->issueForRegistration($registration);
        $secondRun = $this->passService->issueForRegistration($registration);

        $this->assertCount(2, $firstRun);
        $this->assertCount(2, $secondRun);
        $this->assertDatabaseCount('passes', 2);

        $this->assertSame('C9-2028-0010-D', $firstRun[0]->pass_number);
        $this->assertSame('C9-2028-0010-G1', $firstRun[1]->pass_number);
        $this->assertNotSame($firstRun[0]->pass_token, $firstRun[1]->pass_token);
    }

    public function test_scan_allows_first_entry_blocks_duplicate_and_allows_other_checkpoint(): void
    {
        $user = User::factory()->create();
        $scanner = User::factory()->create(['role' => User::ROLE_SCANNER]);
        $this->assertTrue($scanner->isScanner());

        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_code' => 'C9-2028-0020',
            'call_name' => 'Scan Delegate',
            'payment_status' => 'paid',
            'status' => 'confirmed',
            'total_amount' => 10000,
        ]);

        $pass = $this->passService->issueForRegistration($registration)->first();

        $first = $this->passService->scan($pass->pass_token, 'main_gate', $scanner);
        $this->assertTrue($first['success']);
        $this->assertSame(PassScanLog::RESULT_ALLOWED, $first['result']);

        $duplicate = $this->passService->scan($pass->pass_token, 'main_gate', $scanner);
        $this->assertFalse($duplicate['success']);
        $this->assertSame(PassScanLog::RESULT_DUPLICATE, $duplicate['result']);
        $this->assertArrayHasKey('previous_scanned_at', $duplicate);

        $otherCheckpoint = $this->passService->scan($pass->pass_token, 'kit_collection', $scanner);
        $this->assertTrue($otherCheckpoint['success']);
        $this->assertSame(PassScanLog::RESULT_ALLOWED, $otherCheckpoint['result']);

        $this->assertDatabaseCount('pass_scan_logs', 3);
    }

    public function test_revoked_and_invalid_passes_are_rejected_and_logged(): void
    {
        $user = User::factory()->create();
        $scanner = User::factory()->create(['role' => User::ROLE_SCANNER]);
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_code' => 'C9-2028-0030',
            'call_name' => 'Revoked Delegate',
            'payment_status' => 'paid',
            'status' => 'confirmed',
            'total_amount' => 10000,
        ]);

        $pass = $this->passService->issueForRegistration($registration)->first();
        $this->passService->revoke($pass);

        $revoked = $this->passService->scan($pass->pass_token, 'main_gate', $scanner);
        $this->assertFalse($revoked['success']);
        $this->assertSame(PassScanLog::RESULT_REVOKED, $revoked['result']);

        $invalid = $this->passService->scan('fake-qr-token-123', 'main_gate', $scanner);
        $this->assertFalse($invalid['success']);
        $this->assertSame(PassScanLog::RESULT_INVALID, $invalid['result']);

        $this->assertDatabaseCount('pass_scan_logs', 2);
    }
}
