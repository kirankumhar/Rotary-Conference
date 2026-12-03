<?php

namespace Tests\Feature;

use App\Models\AdminUser;
use App\Models\Registration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminRegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_access_admin_registrations(): void
    {
        $this->get(route('admin.registrations.index'))
            ->assertRedirect(route('admin.login', absolute: false));
    }

    public function test_admin_can_view_registrations_list_and_filter(): void
    {
        $admin = AdminUser::create([
            'name' => 'Conference Admin',
            'email' => 'admin@rotaryconference.com',
            'password' => 'password',
        ]);

        $user = User::factory()->create(['name' => 'Rajat Behl']);
        Registration::create([
            'user_id' => $user->id,
            'registration_code' => 'RC-2027-0001',
            'current_step' => 6,
            'call_name' => 'Rajat Behl',
            'country' => 'India',
            'status' => 'confirmed',
            'payment_status' => 'paid',
            'total_amount' => 795.00,
        ]);

        $this->actingAs($admin, 'admin')
            ->get(route('admin.registrations.index', ['search' => 'RC-2027-0001', 'status' => 'confirmed']))
            ->assertOk();
    }

    public function test_admin_can_view_single_registration_details(): void
    {
        $admin = AdminUser::create([
            'name' => 'Conference Admin',
            'email' => 'admin@rotaryconference.com',
            'password' => 'password',
        ]);

        $user = User::factory()->create(['name' => 'Rajat Behl']);
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_code' => 'RC-2027-0002',
            'current_step' => 6,
            'call_name' => 'Rajat Behl',
            'country' => 'India',
            'status' => 'confirmed',
            'payment_status' => 'paid',
            'total_amount' => 795.00,
        ]);

        $this->actingAs($admin, 'admin')
            ->get(route('admin.registrations.show', $registration))
            ->assertOk();
    }
}
