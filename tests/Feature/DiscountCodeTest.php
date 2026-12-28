<?php

namespace Tests\Feature;

use App\Models\AdminUser;
use App\Models\DiscountCode;
use App\Models\Registration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DiscountCodeTest extends TestCase
{
    use RefreshDatabase;

    public function test_phase_override_code_activates_goa_launch_rate_and_tracks_usage(): void
    {
        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_type' => 'rotarian',
            'pricing_phase' => 'regular',
            'base_fee' => 15000,
            'registration_charge' => 15000,
            'total_amount' => 15000,
            'current_step' => 3,
            'payment_status' => 'unpaid',
            'status' => 'draft',
        ]);

        $code = DiscountCode::create([
            'code' => 'GOA2028',
            'discount_type' => DiscountCode::TYPE_PHASE_OVERRIDE,
            'target_phase' => 'goa_launch',
            'max_uses' => 5,
            'is_active' => true,
        ]);

        $this->actingAs($user)
            ->post(route('registration.discount.apply'), [
                'code' => 'goa2028',
                'registration_type' => 'rotarian',
            ])->assertRedirect(route('registration.index', ['step' => 3]));

        $registration->refresh();
        $this->assertSame('goa_launch', $registration->pricing_phase);
        $this->assertSame('GOA2028', $registration->discount_code);
        $this->assertSame(12000.0, (float) $registration->base_fee);
        $this->assertSame(12000.0, (float) $registration->total_amount);
        $this->assertSame(1, $code->refresh()->used_count);

        // Removing code clears it and decrements usage count
        $this->actingAs($user)
            ->delete(route('registration.discount.remove'))
            ->assertRedirect(route('registration.index', ['step' => 3]));

        $this->assertNull($registration->refresh()->discount_code_id);
        $this->assertSame(0, $code->refresh()->used_count);
    }

    public function test_inactive_or_exhausted_code_is_rejected(): void
    {
        $user = User::factory()->create();
        Registration::create([
            'user_id' => $user->id,
            'registration_type' => 'rotarian',
            'pricing_phase' => 'regular',
            'registration_charge' => 15000,
            'total_amount' => 15000,
            'current_step' => 3,
            'payment_status' => 'unpaid',
            'status' => 'draft',
        ]);

        DiscountCode::create([
            'code' => 'INACTIVE1',
            'discount_type' => DiscountCode::TYPE_PHASE_OVERRIDE,
            'target_phase' => 'early_bird',
            'is_active' => false,
        ]);

        $this->actingAs($user)
            ->post(route('registration.discount.apply'), ['code' => 'INACTIVE1'])
            ->assertSessionHasErrors('code');

        DiscountCode::create([
            'code' => 'FULL1',
            'discount_type' => DiscountCode::TYPE_PHASE_OVERRIDE,
            'target_phase' => 'early_bird',
            'max_uses' => 1,
            'used_count' => 1,
            'is_active' => true,
        ]);

        $this->actingAs($user)
            ->post(route('registration.discount.apply'), ['code' => 'FULL1'])
            ->assertSessionHasErrors('code');
    }

    public function test_admin_can_create_toggle_and_delete_discount_code(): void
    {
        $admin = AdminUser::create([
            'name' => 'Admin Tester',
            'email' => 'admin-discount@example.com',
            'password' => Hash::make('password123'),
        ]);

        $this->actingAs($admin, 'admin')
            ->post(route('admin.discount-codes.store'), [
                'code' => 'ebird2028',
                'description' => 'Early Bird unlock',
                'discount_type' => 'phase_override',
                'target_phase' => 'early_bird',
                'max_uses' => 10,
                'is_active' => true,
            ])->assertRedirect();

        $code = DiscountCode::where('code', 'EBIRD2028')->firstOrFail();
        $this->assertTrue($code->is_active);

        $this->actingAs($admin, 'admin')
            ->put(route('admin.discount-codes.update', $code), [
                'is_active' => false,
            ])->assertRedirect();

        $this->assertFalse($code->refresh()->is_active);

        $this->actingAs($admin, 'admin')
            ->delete(route('admin.discount-codes.destroy', $code))
            ->assertRedirect();

        $this->assertDatabaseMissing('discount_codes', ['code' => 'EBIRD2028']);
    }
}
