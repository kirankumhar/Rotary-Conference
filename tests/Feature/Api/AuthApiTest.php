<?php

namespace Tests\Feature\Api;

use App\Models\OtpVerification;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_mobile_user_can_login_and_receive_bearer_token(): void
    {
        $user = User::factory()->create([
            'email' => 'delegate@example.com',
            'password' => Hash::make('Secret@123'),
            'status' => 'active',
            'password_changed_at' => now(),
        ]);

        $response = $this->postJson(route('api.login'), [
            'email' => 'delegate@example.com',
            'password' => 'Secret@123',
            'device_name' => 'android-app',
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('token_type', 'Bearer')
            ->assertJsonPath('password_change_required', false)
            ->assertJsonPath('user.email', 'delegate@example.com')
            ->assertJsonStructure([
                'success',
                'message',
                'token',
                'token_type',
                'password_change_required',
                'password_days_since_change',
                'user' => ['id', 'name', 'email', 'role', 'registration'],
            ]);

        $this->assertDatabaseHas('personal_access_tokens', [
            'tokenable_id' => $user->id,
            'name' => 'android-app',
        ]);
    }

    public function test_invalid_credentials_return_401(): void
    {
        User::factory()->create([
            'email' => 'delegate@example.com',
            'password' => Hash::make('Secret@123'),
            'status' => 'active',
        ]);

        $this->postJson(route('api.login'), [
            'email' => 'delegate@example.com',
            'password' => 'WrongPassword',
        ])->assertStatus(401)
            ->assertJsonPath('success', false);
    }

    public function test_authenticated_user_can_fetch_profile_and_logout(): void
    {
        $user = User::factory()->create([
            'email' => 'delegate@example.com',
            'password' => Hash::make('Secret@123'),
            'status' => 'active',
            'password_changed_at' => now(),
        ]);

        $token = $user->createToken('ios-app')->plainTextToken;

        $this->withToken($token)
            ->getJson(route('api.me'))
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('user.email', 'delegate@example.com');

        $this->withToken($token)
            ->postJson(route('api.logout'))
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_unauthenticated_request_to_me_returns_401(): void
    {
        $this->getJson(route('api.me'))->assertStatus(401);
    }

    public function test_expired_password_flag_is_returned_on_login(): void
    {
        User::factory()->create([
            'email' => 'expired@example.com',
            'password' => Hash::make('Secret@123'),
            'status' => 'active',
            'password_changed_at' => now()->subDays(95),
        ]);

        $this->postJson(route('api.login'), [
            'email' => 'expired@example.com',
            'password' => 'Secret@123',
        ])->assertOk()
            ->assertJsonPath('password_change_required', true);
    }

    public function test_missing_email_returns_json_422_even_without_accept_json_header(): void
    {
        $this->post(route('api.login'), [
            'password' => 'Secret@123',
        ])->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['success', 'message', 'errors' => ['email']]);
    }

    public function test_mobile_user_can_register_and_receive_bearer_token(): void
    {
        OtpVerification::create([
            'email' => 'rahul@example.com',
            'otp_hash' => Hash::make('123456'),
            'expires_at' => now()->addMinutes(10),
            'verified_at' => now(),
            'attempts' => 0,
        ]);

        $response = $this->postJson(route('api.register'), [
            'name' => 'Rahul Sharma',
            'email' => 'rahul@example.com',
            'phone' => '9876543210',
            'country' => 'India',
            'role' => 'delegate',
            'password' => 'Secret@123',
            'password_confirmation' => 'Secret@123',
            'device_name' => 'android-app',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('token_type', 'Bearer')
            ->assertJsonPath('user.email', 'rahul@example.com')
            ->assertJsonPath('user.phone', '9876543210')
            ->assertJsonPath('user.email_verified', true)
            ->assertJsonStructure(['success', 'message', 'token', 'token_type', 'user']);

        $this->assertDatabaseHas('users', [
            'email' => 'rahul@example.com',
            'phone' => '9876543210',
            'role' => 'delegate',
        ]);
        $this->assertDatabaseMissing('otp_verifications', [
            'email' => 'rahul@example.com',
        ]);
    }

    public function test_register_without_otp_verification_returns_422(): void
    {
        $this->postJson(route('api.register'), [
            'name' => 'No Otp User',
            'email' => 'nootp@example.com',
            'phone' => '9876543211',
            'country' => 'India',
            'role' => 'delegate',
            'password' => 'Secret@123',
            'password_confirmation' => 'Secret@123',
        ])->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Please verify your email address with OTP before submitting.');

        $this->assertDatabaseMissing('users', [
            'email' => 'nootp@example.com',
        ]);
    }

    public function test_register_validation_returns_json_422_without_accept_json_header(): void
    {
        $this->post(route('api.register'), [
            'name' => 'Rahul123',
            'email' => 'bad-email',
            'phone' => '123',
            'password' => 'Secret@123',
        ])->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['success', 'message', 'errors' => ['name', 'email', 'phone', 'password']]);
    }
}
