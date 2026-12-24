<?php

namespace Tests\Feature;

use App\Models\PassScanLog;
use App\Models\Registration;
use App\Models\User;
use App\Services\PassService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ScannerPhase3Test extends TestCase
{
    use RefreshDatabase;

    public function test_delegate_cannot_access_scanner_api_or_web_routes(): void
    {
        $delegate = User::factory()->create(['role' => User::ROLE_DELEGATE]);
        $token = $delegate->createToken('app')->plainTextToken;

        $this->withToken($token)
            ->getJson(route('api.scanner.checkpoints'))
            ->assertStatus(403);

        $this->withToken($token)
            ->postJson(route('api.scanner.scan'), ['pass_token' => 'abc'])
            ->assertStatus(403);

        $this->withToken($token)
            ->getJson(route('api.scanner.logs'))
            ->assertStatus(403);

        $this->actingAs($delegate)
            ->get(route('scanner.index'))
            ->assertStatus(403);
    }

    public function test_scanner_api_scans_valid_duplicate_and_invalid_tokens(): void
    {
        $delegate = User::factory()->create(['name' => 'VIP Delegate']);
        $scanner = User::factory()->create(['name' => 'Gate Volunteer', 'role' => User::ROLE_SCANNER]);

        $registration = Registration::create([
            'user_id' => $delegate->id,
            'registration_code' => 'C9-SCAN-1',
            'call_name' => 'VIP Delegate',
            'payment_status' => 'paid',
            'status' => 'confirmed',
            'total_amount' => 10000,
        ]);

        $pass = app(PassService::class)->issueForRegistration($registration)->first();
        $token = $scanner->createToken('scanner-device')->plainTextToken;

        // Checkpoints
        $this->withToken($token)
            ->getJson(route('api.scanner.checkpoints'))
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.0.key', 'main_gate');

        // First valid scan -> 200 allowed
        $this->withToken($token)
            ->postJson(route('api.scanner.scan'), [
                'pass_token' => $pass->pass_token,
                'checkpoint' => 'main_gate',
            ])->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('result', PassScanLog::RESULT_ALLOWED)
            ->assertJsonPath('pass.holder_name', 'VIP Delegate');

        // Second scan at same checkpoint -> 409 duplicate
        $this->withToken($token)
            ->postJson(route('api.scanner.scan'), [
                'pass_token' => $pass->pass_token,
                'checkpoint' => 'main_gate',
            ])->assertStatus(409)
            ->assertJsonPath('success', false)
            ->assertJsonPath('result', PassScanLog::RESULT_DUPLICATE);

        // Invalid token -> 404 invalid
        $this->withToken($token)
            ->postJson(route('api.scanner.scan'), [
                'pass_token' => 'not-a-real-token',
                'checkpoint' => 'main_gate',
            ])->assertStatus(404)
            ->assertJsonPath('success', false)
            ->assertJsonPath('result', PassScanLog::RESULT_INVALID);

        // Logs
        $this->withToken($token)
            ->getJson(route('api.scanner.logs'))
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('count', 3);
    }

    public function test_scanner_user_can_scan_via_web_endpoint(): void
    {
        $delegate = User::factory()->create();
        $scanner = User::factory()->create(['role' => User::ROLE_SCANNER]);

        $registration = Registration::create([
            'user_id' => $delegate->id,
            'registration_code' => 'C9-WEBSCAN-1',
            'call_name' => 'Web Scan Delegate',
            'payment_status' => 'paid',
            'status' => 'confirmed',
            'total_amount' => 10000,
        ]);

        $pass = app(PassService::class)->issueForRegistration($registration)->first();

        $this->actingAs($scanner)
            ->postJson(route('scanner.scan'), [
                'pass_token' => $pass->pass_token,
                'checkpoint' => 'main_gate',
            ])->assertOk()
            ->assertJsonPath('result', PassScanLog::RESULT_ALLOWED);
    }
}
