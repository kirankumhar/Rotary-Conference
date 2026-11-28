<?php

namespace Tests\Feature;

use App\Models\AdminUser;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_login_screen_can_be_rendered(): void
    {
        $response = $this->get('/admin/login');

        $response->assertStatus(200);
    }

    public function test_admins_can_authenticate_using_the_admin_login_screen(): void
    {
        $admin = AdminUser::create([
            'name' => 'Conference Admin',
            'email' => 'admin@rotaryconference.com',
            'password' => 'password',
        ]);

        $response = $this->post('/admin/login', [
            'email' => $admin->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($admin, 'admin');
        $response->assertRedirect(route('admin.dashboard', absolute: false));
    }

    public function test_admins_cannot_authenticate_with_invalid_password(): void
    {
        $admin = AdminUser::create([
            'name' => 'Conference Admin',
            'email' => 'admin@rotaryconference.com',
            'password' => 'password',
        ]);

        $this->post('/admin/login', [
            'email' => $admin->email,
            'password' => 'wrong-password',
        ]);

        $this->assertGuest('admin');
    }

    public function test_regular_users_cannot_authenticate_as_admin(): void
    {
        $user = User::factory()->create();

        $this->post('/admin/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertGuest('admin');
    }

    public function test_guests_are_redirected_to_admin_login_from_admin_dashboard(): void
    {
        $response = $this->get('/admin/dashboard');

        $response->assertRedirect(route('admin.login', absolute: false));
    }

    public function test_admins_can_logout(): void
    {
        $admin = AdminUser::create([
            'name' => 'Conference Admin',
            'email' => 'admin@rotaryconference.com',
            'password' => 'password',
        ]);

        $response = $this->actingAs($admin, 'admin')->post('/admin/logout');

        $this->assertGuest('admin');
        $response->assertRedirect(route('admin.login', absolute: false));
    }
}
