<?php

namespace Tests\Feature\Auth;

use App\Models\AdminUser;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class PasswordExpiryTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_with_recent_password_can_access_dashboard(): void
    {
        $user = User::factory()->create([
            'password_changed_at' => now()->subDays(30),
        ]);

        $response = $this->actingAs($user)->get(route('dashboard'));

        $response->assertOk();
    }

    public function test_user_with_90_day_old_password_is_redirected_to_change_password_with_reminder(): void
    {
        $user = User::factory()->create([
            'password_changed_at' => now()->subDays(90),
        ]);

        $response = $this->actingAs($user)->get(route('dashboard'));

        $response->assertRedirect(route('password.change'));
        $response->assertSessionHas('warning');
    }

    public function test_user_with_null_password_changed_at_uses_created_at(): void
    {
        $user = User::factory()->create([
            'password_changed_at' => null,
            'created_at' => now()->subDays(95),
        ]);

        $response = $this->actingAs($user)->get(route('dashboard'));

        $response->assertRedirect(route('password.change'));
        $response->assertSessionHas('warning');
    }

    public function test_expired_user_can_view_change_password_page(): void
    {
        $user = User::factory()->create([
            'password_changed_at' => now()->subDays(92),
        ]);

        $response = $this->actingAs($user)->get(route('password.change'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Auth/ChangePassword')
            ->where('passwordExpired', true)
            ->where('expiryDays', 90)
        );
    }

    public function test_updating_expired_password_resets_timestamp_and_redirects_to_dashboard(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('old-password'),
            'password_changed_at' => now()->subDays(100),
        ]);

        $response = $this->actingAs($user)
            ->from(route('password.change'))
            ->put(route('password.update'), [
                'current_password' => 'old-password',
                'password' => 'NewSecurePass#2026',
                'password_confirmation' => 'NewSecurePass#2026',
            ]);

        $response->assertRedirect(route('dashboard'));
        $response->assertSessionHas('success');

        $user->refresh();
        $this->assertNotNull($user->password_changed_at);
        $this->assertFalse($user->needsPasswordChange());

        $this->actingAs($user)->get(route('dashboard'))->assertOk();
    }

    public function test_admin_dashboard_loads_without_needs_password_change_error(): void
    {
        $admin = AdminUser::create([
            'name' => 'Admin Tester',
            'email' => 'admin-expiry-test@example.com',
            'password' => Hash::make('password123'),
        ]);

        $this->actingAs($admin, 'admin')
            ->get(route('admin.dashboard'))
            ->assertOk();
    }
}
