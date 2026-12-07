<?php

namespace Tests\Feature;

use App\Models\AdminUser;
use App\Models\ConferenceSession;
use App\Models\Registration;
use App\Models\RegistrationSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminPricingTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_access_admin_pricing(): void
    {
        $this->get(route('admin.pricing.index'))
            ->assertRedirect(route('admin.login', absolute: false));
    }

    public function test_admin_can_update_registration_pricing_and_sessions(): void
    {
        $admin = AdminUser::create([
            'name' => 'Conference Admin',
            'email' => 'admin@rotaryconference.com',
            'password' => 'password',
        ]);

        $session = ConferenceSession::create([
            'title' => 'Gala Dinner',
            'starts_at' => '2027-06-28',
            'ends_at' => '2027-06-28',
            'price' => 100.00,
            'currency' => 'USD',
            'capacity' => 100,
            'is_sold_out' => false,
            'is_active' => true,
        ]);

        $this->actingAs($admin, 'admin')
            ->get(route('admin.pricing.index'))
            ->assertOk();

        $this->actingAs($admin, 'admin')
            ->put(route('admin.pricing.settings.update'), [
                'base_fee' => 950.00,
                'guest_fee' => 225.00,
                'currency' => 'INR',
            ])
            ->assertRedirect(route('admin.pricing.index'));

        $settings = RegistrationSetting::current();
        $this->assertEquals(950.00, (float) $settings->base_fee);
        $this->assertEquals(225.00, (float) $settings->guest_fee);
        $this->assertSame('INR', $settings->currency);

        $this->actingAs($admin, 'admin')
            ->put(route('admin.pricing.sessions.update', $session), [
                'title' => 'Gala Dinner VIP',
                'description' => 'Updated dinner',
                'starts_at' => '2027-06-29',
                'ends_at' => '2027-06-29',
                'price' => 175.00,
                'capacity' => 80,
                'is_sold_out' => true,
                'is_active' => true,
            ])
            ->assertRedirect(route('admin.pricing.index'));

        $session->refresh();
        $this->assertSame('Gala Dinner VIP', $session->title);
        $this->assertEquals(175.00, (float) $session->price);
        $this->assertTrue($session->is_sold_out);
    }

    public function test_new_registration_and_guest_use_admin_configured_pricing(): void
    {
        RegistrationSetting::create([
            'base_fee' => 500.00,
            'guest_fee' => 120.00,
            'currency' => 'INR',
        ]);

        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('registration.index'))
            ->assertOk();

        $registration = Registration::where('user_id', $user->id)->firstOrFail();
        $this->assertEquals(500.00, (float) $registration->base_fee);
        $this->assertEquals(500.00, (float) $registration->total_amount);
        $this->assertSame('INR', $registration->currency);

        $this->actingAs($user)
            ->post(route('registration.guests.store'), [
                'full_name' => 'Guest One',
                'is_adult' => true,
            ])
            ->assertRedirect(route('registration.index', ['step' => 2]));

        $registration->refresh();
        $this->assertEquals(620.00, (float) $registration->total_amount);
        $this->assertEquals(120.00, (float) $registration->guests()->first()->fee);
    }
}
