<?php

namespace Tests\Feature;

use App\Models\ConferenceSession;
use App\Models\Registration;
use App\Models\User;
use Database\Seeders\ConferenceSessionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ConferenceRegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_view_registration_wizard(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get(route('registration.index'));

        $response->assertOk();
        $this->assertDatabaseHas('registrations', [
            'user_id' => $user->id,
            'current_step' => 1,
            'status' => 'draft',
        ]);
    }

    public function test_pay_now_is_not_treated_as_a_successful_payment(): void
    {
        $user = User::factory()->create(['country' => 'India']);
        $this->actingAs($user)->get(route('registration.index'))->assertOk();
        $registration = Registration::where('user_id', $user->id)->firstOrFail();
        $registration->update([
            'current_step' => 5,
            'status' => 'draft',
            'payment_status' => 'unpaid',
            'total_amount' => 945.00,
        ]);

        // Step 5: Pay Now is rejected until a verified payment gateway is integrated
        $this->actingAs($user)->post(route('registration.payment'), [
            'currency' => 'USD',
            'payment_option' => 'pay_now',
            'card_type' => 'Visa',
        ])
            ->assertSessionHasErrors('payment_option');

        $registration->refresh();

        $this->assertSame(5, $registration->current_step);
        $this->assertSame('draft', $registration->status);
        $this->assertSame('unpaid', $registration->payment_status);
        $this->assertDatabaseMissing('payments', [
            'registration_id' => $registration->id,
        ]);
    }

    public function test_sold_out_session_cannot_be_selected(): void
    {
        $this->seed(ConferenceSessionSeeder::class);
        $user = User::factory()->create();
        $this->actingAs($user)->get(route('registration.index'));

        $soldOutSession = ConferenceSession::where('is_sold_out', true)->firstOrFail();

        $this->actingAs($user)->post(route('registration.sessions'), [
            'session_ids' => [$soldOutSession->id],
        ])->assertSessionHasErrors('session_ids');
    }

    public function test_user_can_submit_with_pay_later(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->get(route('registration.index'));

        $this->actingAs($user)->post(route('registration.payment'), [
            'currency' => 'INR',
            'payment_option' => 'pay_later',
        ])->assertRedirect(route('registration.index', ['step' => 6]));

        $registration = Registration::where('user_id', $user->id)->firstOrFail();
        $this->assertSame('submitted', $registration->status);
        $this->assertSame('pending', $registration->payment_status);
        $this->assertSame('INR', $registration->currency);
    }
}
