<?php

namespace Tests\Feature;

use App\Models\Payment;
use App\Models\Registration;
use App\Models\User;
use App\Services\AtomAes;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class NttAtomReconcileTest extends TestCase
{
    use RefreshDatabase;

    private function fakeAtomStatusResponse(string $statusCode, string $message): void
    {
        $aes = app(AtomAes::class);
        $respKey = (string) config('services.ntt_atom.response_key');

        $payload = json_encode([
            'payInstrument' => [
                [
                    'responseDetails' => [
                        'statusCode' => $statusCode,
                        'message' => $message,
                    ],
                    'payDetails' => [
                        'atomTxnId' => 'ATOMTXN999999',
                    ],
                    'payModeSpecificData' => [
                        'subChannel' => ['UPI'],
                        'bankDetails' => ['bankTxnId' => 'BANKREF123'],
                    ],
                ],
            ],
        ]);

        $enc = $aes->encrypt($payload, $respKey);

        Http::fake([
            '*' => Http::response("merchId=882485&encData={$enc}", 200),
        ]);
    }

    public function test_reconcile_command_marks_stuck_pending_payment_paid_and_issues_pass(): void
    {
        Mail::fake();

        config()->set('services.ntt_atom.mid', '882485');
        config()->set('services.ntt_atom.password', 'TestPassword123');
        config()->set('services.ntt_atom.request_key', '11111111111111111111111111111111');
        config()->set('services.ntt_atom.response_key', '22222222222222222222222222222222');
        config()->set('services.ntt_atom.auth_url', 'https://payment1.atomtech.in/ots/aipay/auth');

        $this->fakeAtomStatusResponse('OTS0000', 'SUCCESS');

        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_code' => 'RC-2028-0099',
            'call_name' => 'Stuck Browser User',
            'payment_status' => 'pending',
            'status' => 'submitted',
            'total_amount' => 12000,
        ]);

        $payment = Payment::create([
            'registration_id' => $registration->id,
            'merchant_txn_id' => 'C9STUCK001',
            'method' => 'ntt_atom',
            'amount' => 12000,
            'currency' => 'INR',
            'status' => 'pending',
            'created_at' => now()->subMinutes(15),
        ]);
        $payment->forceFill(['created_at' => now()->subMinutes(15)])->save();

        $this->artisan('payments:reconcile-atom')
            ->assertExitCode(0);

        $this->assertSame('success', $payment->refresh()->status);
        $this->assertSame('paid', $registration->refresh()->payment_status);
        $this->assertSame('confirmed', $registration->status);
        $this->assertDatabaseHas('passes', [
            'registration_id' => $registration->id,
            'registration_guest_id' => null,
        ]);
    }

    public function test_delegate_can_manually_verify_pending_payment_status(): void
    {
        Mail::fake();

        config()->set('services.ntt_atom.mid', '882485');
        config()->set('services.ntt_atom.password', 'TestPassword123');
        config()->set('services.ntt_atom.request_key', '11111111111111111111111111111111');
        config()->set('services.ntt_atom.response_key', '22222222222222222222222222222222');
        config()->set('services.ntt_atom.auth_url', 'https://payment1.atomtech.in/ots/aipay/auth');

        $this->fakeAtomStatusResponse('OTS0000', 'SUCCESS');

        $user = User::factory()->create();
        $registration = Registration::create([
            'user_id' => $user->id,
            'registration_code' => 'RC-2028-0100',
            'call_name' => 'Manual Verify User',
            'payment_status' => 'pending',
            'status' => 'submitted',
            'total_amount' => 12000,
        ]);

        Payment::create([
            'registration_id' => $registration->id,
            'merchant_txn_id' => 'C9MANUAL001',
            'method' => 'ntt_atom',
            'amount' => 12000,
            'currency' => 'INR',
            'status' => 'pending',
        ]);

        $this->actingAs($user)
            ->postJson(route('ntt-atom.verify'))
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('changed', true);

        $this->assertSame('paid', $registration->refresh()->payment_status);
    }
}
