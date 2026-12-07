<?php

namespace Tests\Feature;

use App\Mail\RegistrationFinalSubmittedMail;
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

    public function test_user_can_complete_all_six_registration_steps_with_pay_now(): void
    {
        $this->seed(ConferenceSessionSeeder::class);
        $user = User::factory()->create(['country' => 'India']);

        $this->actingAs($user)->get(route('registration.index'))->assertOk();

        // Step 1: Personal Info
        $this->actingAs($user)->post(route('registration.personal-info'), [
            'address_line' => '132/A, South Office Para, Doranda',
            'city' => 'Ranchi',
            'state' => 'Jharkhand',
            'postal_code' => '834002',
            'country' => 'India',
            'call_name' => 'Rajat Behl',
            'phone' => '9905132408',
            'emergency_contact_name' => 'Astha Behl',
            'emergency_contact_phone' => '9264456948',
            'classification' => 'Education - School Management',
            'dietary_restriction' => 'Vegetarian',
            'special_needs' => 'None',
            'volunteer_sergeant_at_arms' => true,
            'opt_out_personal_info_sharing' => false,
        ])->assertRedirect(route('registration.index', ['step' => 2]));

        // Step 2: Add Guest + Continue
        $this->actingAs($user)->post(route('registration.guests.store'), [
            'full_name' => 'Astha Behl',
            'call_name' => 'Astha',
            'email' => 'astha@example.com',
            'relationship' => 'Spouse',
            'is_adult' => true,
            'dietary_restriction' => 'Vegetarian',
        ])->assertRedirect(route('registration.index', ['step' => 2]));

        $this->actingAs($user)->post(route('registration.guests.continue'))
            ->assertRedirect(route('registration.index', ['step' => 3]));

        // Step 3: Select available session
        $availableSession = ConferenceSession::where('is_sold_out', false)->firstOrFail();

        $this->actingAs($user)->post(route('registration.sessions'), [
            'session_ids' => [$availableSession->id],
        ])->assertRedirect(route('registration.index', ['step' => 4]));

        // Step 4: Summary policy acceptance
        $this->actingAs($user)->post(route('registration.summary'), [
            'accept_policies' => true,
        ])->assertRedirect(route('registration.index', ['step' => 5]));

        // Step 5: Pay Now -> Step 6 Confirmation
        $this->actingAs($user)->post(route('registration.payment'), [
            'currency' => 'USD',
            'payment_option' => 'pay_now',
            'card_type' => 'Visa',
        ])->assertRedirect(route('registration.index', ['step' => 6]));

        $registration = Registration::where('user_id', $user->id)->firstOrFail();

        $this->assertSame(6, $registration->current_step);
        $this->assertSame('confirmed', $registration->status);
        $this->assertSame('paid', $registration->payment_status);
        $this->assertNotNull($registration->registration_code);
        // Base 795 + Guest 150 + Session price
        $expectedTotal = 795.00 + 150.00 + (float) $availableSession->price;
        $this->assertEquals($expectedTotal, (float) $registration->total_amount);

        // Step 6: Final Submit locks all further edits and emails PDF confirmation
        Mail::fake();

        $this->actingAs($user)
            ->post(route('registration.final-submit'))
            ->assertRedirect(route('registration.index', ['step' => 6]));

        $registration->refresh();
        $this->assertNotNull($registration->final_submitted_at);

        Mail::assertSent(RegistrationFinalSubmittedMail::class, function (RegistrationFinalSubmittedMail $mail) use ($user, $registration) {
            $attachments = $mail->attachments();
            $this->assertCount(1, $attachments);

            $pdfOutput = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.registration-confirmation', [
                'registration' => $mail->registration,
            ])->output();
            $this->assertStringStartsWith('%PDF-', $pdfOutput);

            return $mail->hasTo($user->email)
                && $mail->registration->id === $registration->id;
        });

        // User can download confirmation PDF from dashboard/registration
        $pdfResponse = $this->actingAs($user)
            ->get(route('registration.confirmation-pdf'));
        $pdfResponse->assertOk();
        $pdfResponse->assertHeader('content-type', 'application/pdf');

        $this->assertDatabaseHas('registration_download_logs', [
            'registration_id' => $registration->id,
            'user_id' => $user->id,
            'document_type' => 'confirmation_pdf',
        ]);

        // Attempting to edit after final submit is forbidden
        $this->actingAs($user)
            ->post(route('registration.guests.store'), [
                'full_name' => 'Blocked Guest',
                'is_adult' => true,
            ])
            ->assertForbidden();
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
