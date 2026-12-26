<?php

namespace Tests\Feature;

use App\Models\Registration;
use App\Models\RegistrationGuest;
use App\Models\User;
use App\Services\PassService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PassPhase2Test extends TestCase
{
    use RefreshDatabase;

    public function test_unpaid_user_gets_ineligible_response_from_passes_api(): void
    {
        $user = User::factory()->create();
        Registration::create([
            'user_id' => $user->id,
            'registration_code' => 'C9-UNPAID-1',
            'call_name' => 'Unpaid User',
            'payment_status' => 'unpaid',
            'status' => 'draft',
            'total_amount' => 10000,
        ]);

        $token = $user->createToken('app')->plainTextToken;

        $this->withToken($token)
            ->getJson(route('api.passes.index'))
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('eligible', false)
            ->assertJsonPath('count', 0);
    }

    public function test_paid_user_gets_passes_with_qr_data_uri_and_pdf_url(): void
    {
        $user = User::factory()->create(['name' => 'Amit Jain']);
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_code' => 'C9-PAID-1',
            'call_name' => 'Amit Jain',
            'registration_type' => 'couple',
            'payment_status' => 'paid',
            'status' => 'confirmed',
            'total_amount' => 19500,
        ]);

        RegistrationGuest::create([
            'registration_id' => $registration->id,
            'full_name' => 'Neha Jain',
            'relationship' => 'Spouse',
            'guest_type' => 'spouse',
            'fee' => 0,
        ]);

        $token = $user->createToken('app')->plainTextToken;

        $response = $this->withToken($token)
            ->getJson(route('api.passes.index'))
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('eligible', true)
            ->assertJsonPath('count', 2)
            ->assertJsonStructure([
                'data' => [
                    ['id', 'pass_number', 'pass_token', 'qr_data_uri', 'pdf_url', 'holder_name'],
                ],
            ]);

        $this->assertStringStartsWith(
            'data:image/svg+xml;base64,',
            $response->json('data.0.qr_data_uri')
        );
    }

    public function test_user_cannot_view_or_download_another_users_pass(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        $registration = Registration::create([
            'user_id' => $owner->id,
            'registration_code' => 'C9-OWNER-1',
            'call_name' => 'Owner User',
            'payment_status' => 'paid',
            'status' => 'confirmed',
            'total_amount' => 10000,
        ]);

        $pass = app(PassService::class)->issueForRegistration($registration)->first();

        $otherToken = $other->createToken('app')->plainTextToken;

        $this->withToken($otherToken)
            ->getJson(route('api.passes.show', $pass))
            ->assertStatus(403);

        $this->actingAs($other)
            ->get(route('passes.pdf', $pass))
            ->assertStatus(403);
    }

    public function test_owner_can_download_pass_pdf(): void
    {
        $owner = User::factory()->create(['name' => 'PDF Delegate']);
        $registration = Registration::create([
            'user_id' => $owner->id,
            'registration_code' => 'C9-PDF-1',
            'call_name' => 'PDF Delegate',
            'payment_status' => 'paid',
            'status' => 'confirmed',
            'total_amount' => 10000,
        ]);

        $pass = app(PassService::class)->issueForRegistration($registration)->first();

        $response = $this->actingAs($owner)->get(route('passes.pdf', $pass));

        $response->assertOk();
        $response->assertHeader('content-type', 'application/pdf');
    }
}
