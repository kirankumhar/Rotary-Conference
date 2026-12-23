<?php

namespace Tests\Feature\Api;

use App\Mail\RegistrationOtpMail;
use App\Models\OtpVerification;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class OtpApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_send_and_verify_email_otp_and_mark_existing_user_verified(): void
    {
        Mail::fake();

        $user = User::factory()->create([
            'email' => 'verifyme@example.com',
            'email_verified_at' => null,
        ]);

        $this->postJson(route('api.register.otp.send'), [
            'email' => 'verifyme@example.com',
        ])->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('channel', 'email');

        Mail::assertSent(RegistrationOtpMail::class);

        OtpVerification::where('email', 'verifyme@example.com')->update([
            'otp_hash' => Hash::make('123456'),
            'expires_at' => now()->addMinutes(10),
        ]);

        $this->postJson(route('api.register.otp.verify'), [
            'email' => 'verifyme@example.com',
            'otp' => '123456',
        ])->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('verified', true);

        $this->assertNotNull($user->refresh()->email_verified_at);
    }

    public function test_invalid_otp_returns_json_422(): void
    {
        OtpVerification::create([
            'email' => 'wrongotp@example.com',
            'otp_hash' => Hash::make('654321'),
            'expires_at' => now()->addMinutes(10),
            'attempts' => 0,
        ]);

        $this->post(route('api.register.otp.verify'), [
            'email' => 'wrongotp@example.com',
            'otp' => '111111',
        ])->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['success', 'message', 'errors' => ['otp']]);
    }
}
