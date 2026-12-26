<?php

namespace Tests\Feature;

use App\Models\Registration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HotelBookingRequestTest extends TestCase
{
    use RefreshDatabase;

    public function test_when_hotel_booking_disabled_request_is_saved_with_zero_hotel_charge(): void
    {
        config()->set('conference.hotel_booking_enabled', false);

        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_type' => 'rotarian',
            'registration_charge' => 12000,
            'hotel_option' => 'royal_orchid',
            'hotel_rooms' => 2,
            'hotel_amount' => 44840,
            'total_amount' => 56840,
            'current_step' => 4,
            'payment_status' => 'unpaid',
            'status' => 'draft',
        ]);

        $response = $this->actingAs($user)->post(route('registration.hotel'), [
            'hotel_booking_requested' => true,
            'hotel_booking_notes' => 'Need 1 room near venue for 2 nights',
            'hotel_option' => 'royal_orchid',
            'hotel_rooms' => 2,
        ]);

        $response->assertRedirect(route('registration.index', ['step' => 5]));

        $registration->refresh();
        $this->assertTrue($registration->hotel_booking_requested);
        $this->assertSame('Need 1 room near venue for 2 nights', $registration->hotel_booking_notes);
        $this->assertNull($registration->hotel_option);
        $this->assertSame(0, (int) $registration->hotel_rooms);
        $this->assertSame(0.0, (float) $registration->hotel_amount);
        $this->assertSame(12000.0, (float) $registration->total_amount);
    }

    public function test_when_hotel_booking_request_is_false_notes_are_cleared(): void
    {
        config()->set('conference.hotel_booking_enabled', false);

        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_type' => 'rotarian',
            'registration_charge' => 12000,
            'hotel_booking_requested' => true,
            'hotel_booking_notes' => 'Old note',
            'current_step' => 4,
            'payment_status' => 'unpaid',
            'status' => 'draft',
        ]);

        $this->actingAs($user)->post(route('registration.hotel'), [
            'hotel_booking_requested' => false,
            'hotel_booking_notes' => 'Should be cleared',
        ])->assertRedirect(route('registration.index', ['step' => 5]));

        $registration->refresh();
        $this->assertFalse($registration->hotel_booking_requested);
        $this->assertNull($registration->hotel_booking_notes);
        $this->assertSame(12000.0, (float) $registration->total_amount);
    }
}
