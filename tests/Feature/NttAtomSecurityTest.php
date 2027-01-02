<?php

namespace Tests\Feature;

use App\Models\Payment;
use App\Models\Registration;
use App\Models\User;
use App\Services\AtomAes;
use App\Services\NttAtomService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class NttAtomSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_simulator_is_blocked_in_production_mode(): void
    {
        config()->set('services.ntt_atom.mode', 'production');
        config()->set('services.ntt_atom.password', '');
        config()->set('services.ntt_atom.simulator', true);

        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_type' => 'rotarian',
            'registration_charge' => 12000,
            'total_amount' => 12000,
            'accepted_policies_at' => now(),
            'payment_status' => 'unpaid',
            'status' => 'draft',
        ]);

        $payment = Payment::create([
            'registration_id' => $registration->id,
            'merchant_txn_id' => 'SIMBLOCK1',
            'method' => 'ntt_atom',
            'amount' => 12000,
            'currency' => 'INR',
            'status' => 'pending',
        ]);

        $this->actingAs($user)
            ->post(route('ntt-atom.simulate'), [
                'payment_id' => $payment->id,
                'outcome' => 'success',
            ])->assertStatus(403);

        $this->assertSame('unpaid', $registration->refresh()->payment_status);
    }

    public function test_policy_acceptance_is_required_before_initiating_payment(): void
    {
        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_type' => 'rotarian',
            'registration_charge' => 12000,
            'total_amount' => 12000,
            'accepted_policies_at' => null,
            'payment_status' => 'unpaid',
            'status' => 'draft',
        ]);

        $this->actingAs($user)
            ->postJson(route('ntt-atom.initiate'))
            ->assertStatus(422)
            ->assertJsonPath('message', 'Please accept the Terms & Conditions and Cancellation Policy before proceeding to payment.');

        $this->assertNull($registration->refresh()->accepted_policies_at);
    }

    public function test_pending_payment_is_reused_instead_of_creating_duplicate_attempt(): void
    {
        config()->set('services.ntt_atom.mode', 'production');
        config()->set('services.ntt_atom.password', 'TestSecret');
        config()->set('services.ntt_atom.mid', '882485');

        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_type' => 'rotarian',
            'registration_charge' => 12000,
            'total_amount' => 12000,
            'accepted_policies_at' => now(),
            'payment_status' => 'unpaid',
            'status' => 'draft',
        ]);

        $payment = Payment::create([
            'registration_id' => $registration->id,
            'merchant_txn_id' => 'REUSE001',
            'atom_token_id' => 'TOKEN_EXISTING_123',
            'method' => 'ntt_atom',
            'amount' => 12000,
            'currency' => 'INR',
            'status' => 'pending',
        ]);
        $payment->forceFill(['created_at' => now()->subMinutes(20)])->save();

        Http::fake();

        $result = app(NttAtomService::class)->initiate(
            $registration,
            $user,
            'https://example.com/callback',
            '127.0.0.1'
        );

        $this->assertTrue($result['reused']);
        $this->assertSame('TOKEN_EXISTING_123', $result['atomTokenId']);
        $this->assertDatabaseCount('payments', 1);
        Http::assertNothingSent();
    }

    public function test_pending_simulator_payment_is_reused_as_simulator(): void
    {
        config()->set('services.ntt_atom.mode', 'uat');
        config()->set('services.ntt_atom.password', '');
        config()->set('services.ntt_atom.simulator', true);

        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_type' => 'rotarian',
            'registration_charge' => 12000,
            'total_amount' => 12000,
            'accepted_policies_at' => now(),
            'payment_status' => 'unpaid',
            'status' => 'draft',
        ]);

        Payment::create([
            'registration_id' => $registration->id,
            'merchant_txn_id' => 'SIMREUSE001',
            'atom_token_id' => 'SIM-ATOM-EXISTING',
            'method' => 'ntt_atom',
            'payment_mode' => 'simulator',
            'amount' => 12000,
            'currency' => 'INR',
            'status' => 'pending',
        ]);

        $result = app(NttAtomService::class)->initiate(
            $registration,
            $user,
            'https://example.com/callback',
            '127.0.0.1'
        );

        $this->assertSame('simulator', $result['mode']);
        $this->assertTrue($result['reused']);
        $this->assertSame('SIM-ATOM-EXISTING', $result['atomTokenId']);
        $this->assertDatabaseCount('payments', 1);
    }

    public function test_pricing_update_is_blocked_while_payment_is_in_progress(): void
    {
        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_type' => 'rotarian',
            'pricing_phase' => 'goa_launch',
            'registration_charge' => 12000,
            'total_amount' => 12000,
            'current_step' => 5,
            'payment_status' => 'unpaid',
            'status' => 'draft',
        ]);

        Payment::create([
            'registration_id' => $registration->id,
            'merchant_txn_id' => 'LOCK001',
            'method' => 'ntt_atom',
            'amount' => 12000,
            'currency' => 'INR',
            'status' => 'pending',
        ]);

        $this->actingAs($user)
            ->post(route('registration.pricing'), [
                'pricing_phase' => 'regular',
                'registration_type' => 'rotarian',
            ])->assertSessionHasErrors('payment');
    }

    public function test_guest_addition_is_blocked_while_payment_is_in_progress(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->get(route('registration.index'));
        $registration = Registration::where('user_id', $user->id)->firstOrFail();
        $registration->update([
            'registration_type' => 'rotarian',
            'registration_charge' => 12000,
            'total_amount' => 12000,
            'current_step' => 5,
        ]);

        Payment::create([
            'registration_id' => $registration->id,
            'merchant_txn_id' => 'GUESTLOCK001',
            'method' => 'ntt_atom',
            'amount' => 12000,
            'currency' => 'INR',
            'status' => 'pending',
        ]);

        $this->actingAs($user)
            ->post(route('registration.guests.store'), [
                'full_name' => 'Additional Guest',
                'is_adult' => true,
            ])
            ->assertSessionHasErrors('payment');

        $this->assertDatabaseCount('registration_guests', 0);
    }

    public function test_amount_mismatch_on_callback_flags_registration_for_review(): void
    {
        Mail::fake();

        $aes = app(AtomAes::class);
        $respKey = '22222222222222222222222222222222';
        config()->set('services.ntt_atom.response_key', $respKey);
        config()->set('services.ntt_atom.response_hash_key', 'KEYRESP123657234');

        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_type' => 'rotarian',
            'registration_charge' => 15000,
            'total_amount' => 15000,
            'payment_status' => 'unpaid',
            'status' => 'draft',
        ]);

        $payment = Payment::create([
            'registration_id' => $registration->id,
            'merchant_txn_id' => 'MISMATCH001',
            'method' => 'ntt_atom',
            'amount' => 12000, // Charged 12000 vs current total 15000
            'currency' => 'INR',
            'status' => 'pending',
        ]);

        $expectedMid = (string) config('services.ntt_atom.mid');
        $payload = json_encode([
            'payInstrument' => [
                'merchDetails' => ['merchTxnId' => 'MISMATCH001', 'merchId' => $expectedMid],
                'payDetails' => ['atomTxnId' => 'ATOMMISMATCH1', 'amount' => 12000.00, 'txnCurrency' => 'INR'],
                'payModeSpecificData' => ['subChannel' => ['UPI']],
                'responseDetails' => ['statusCode' => 'OTS0000', 'message' => 'SUCCESS'],
            ],
        ]);
        $enc = $aes->encrypt($payload, $respKey);

        app(NttAtomService::class)->handleCallback($enc, '127.0.0.1');

        $registration->refresh();
        $this->assertSame('paid', $registration->payment_status);
        $this->assertSame('review_required', $registration->status);
        $this->assertDatabaseCount('passes', 0);
        Mail::assertNothingSent();
        $this->assertDatabaseHas('payment_logs', [
            'payment_id' => $payment->id,
            'event_type' => 'amount_mismatch',
        ]);
    }

    public function test_registration_code_is_not_generated_for_pay_later_unpaid_registration(): void
    {
        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_type' => 'rotarian',
            'registration_charge' => 12000,
            'total_amount' => 12000,
            'registration_code' => null,
            'accepted_policies_at' => now(),
            'payment_status' => 'unpaid',
            'status' => 'draft',
            'current_step' => 5,
        ]);

        $this->actingAs($user)
            ->post(route('registration.payment'), [
                'payment_option' => 'pay_later',
                'currency' => 'INR',
            ])->assertRedirect();

        $registration->refresh();
        $this->assertSame('pending', $registration->payment_status);
        $this->assertNull($registration->registration_code);
    }
}
