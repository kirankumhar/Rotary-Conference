<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Socialite\Contracts\User as SocialiteUserContract;
use Laravel\Socialite\Facades\Socialite;
use Mockery;
use Tests\TestCase;

class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_google_redirect_handles_missing_credentials_gracefully(): void
    {
        config()->set('services.google.client_id', null);
        config()->set('services.google.client_secret', null);

        $this->get(route('google.redirect'))
            ->assertRedirect(route('login'))
            ->assertSessionHas('error');
    }

    public function test_existing_user_is_linked_and_logged_in_via_google(): void
    {
        config()->set('services.google.client_id', 'test-client-id');
        config()->set('services.google.client_secret', 'test-client-secret');
        config()->set('services.google.redirect', 'http://localhost/auth/google/callback');

        $user = User::factory()->create([
            'email' => 'delegate@example.com',
            'google_id' => null,
            'status' => 'active',
            'password' => Hash::make('Secret@123'),
            'password_changed_at' => now(),
        ]);

        $socialiteUser = Mockery::mock(SocialiteUserContract::class);
        $socialiteUser->shouldReceive('getId')->andReturn('google-uid-123');
        $socialiteUser->shouldReceive('getEmail')->andReturn('Delegate@Example.com');
        $socialiteUser->shouldReceive('getName')->andReturn('Delegate User');

        Socialite::shouldReceive('driver->user')->once()->andReturn($socialiteUser);

        $this->get(route('google.callback'))
            ->assertRedirect(route('dashboard', absolute: false));

        $this->assertAuthenticatedAs($user);
        $this->assertSame('google-uid-123', $user->refresh()->google_id);
    }

    public function test_new_google_user_is_created_and_exempt_from_password_expiry(): void
    {
        config()->set('services.google.client_id', 'test-client-id');
        config()->set('services.google.client_secret', 'test-client-secret');
        config()->set('services.google.redirect', 'http://localhost/auth/google/callback');

        $socialiteUser = Mockery::mock(SocialiteUserContract::class);
        $socialiteUser->shouldReceive('getId')->andReturn('google-uid-999');
        $socialiteUser->shouldReceive('getEmail')->andReturn('newgoogle@example.com');
        $socialiteUser->shouldReceive('getName')->andReturn('New Google Delegate');

        Socialite::shouldReceive('driver->user')->once()->andReturn($socialiteUser);

        $this->get(route('google.callback'))
            ->assertRedirect(route('dashboard', absolute: false));

        $created = User::where('email', 'newgoogle@example.com')->firstOrFail();
        $this->assertAuthenticatedAs($created);
        $this->assertSame('google-uid-999', $created->google_id);
        $this->assertNotNull($created->email_verified_at);

        $created->forceFill(['created_at' => now()->subDays(120)])->save();
        $this->assertFalse($created->refresh()->needsPasswordChange());
    }
}
