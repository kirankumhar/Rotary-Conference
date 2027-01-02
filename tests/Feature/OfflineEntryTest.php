<?php

namespace Tests\Feature;

use App\Models\AdminUser;
use App\Models\Payment;
use App\Models\Registration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class OfflineEntryTest extends TestCase
{
    use RefreshDatabase;

    public function test_delegate_cannot_access_offline_entry_panel(): void
    {
        $delegate = User::factory()->create([
            'role' => User::ROLE_DELEGATE,
            'password_changed_at' => now(),
        ]);

        $this->actingAs($delegate)
            ->get(route('offline-entry.index'))
            ->assertForbidden();
    }

    public function test_operator_cannot_access_admin_panel(): void
    {
        $operator = User::factory()->create([
            'role' => User::ROLE_OFFLINE_ENTRY,
            'password_changed_at' => now(),
        ]);

        $this->actingAs($operator, 'web')
            ->get(route('admin.dashboard'))
            ->assertRedirect(route('admin.login'));
    }

    public function test_operator_is_redirected_to_offline_entry_from_dashboard(): void
    {
        $operator = User::factory()->create([
            'role' => User::ROLE_OFFLINE_ENTRY,
            'password_changed_at' => now(),
        ]);

        $this->actingAs($operator)
            ->get(route('dashboard'))
            ->assertRedirect(route('offline-entry.index'));
    }

    public function test_operator_can_submit_paid_and_pending_offline_entries(): void
    {
        $this->withoutExceptionHandling();
        $operator = User::factory()->create([
            'role' => User::ROLE_OFFLINE_ENTRY,
            'password_changed_at' => now(),
        ]);

        // Paid (UPI) -> pending admin verification
        $responsePaid = $this->actingAs($operator)->post(route('offline-entry.store'), [
            'name' => 'Offline Paid Delegate',
            'email' => 'offline.paid@example.com',
            'phone' => '9876543210',
            'country' => 'India',
            'participant_type' => 'rotarian',
            'club' => 'Rotary Club Ranchi',
            'pricing_phase' => 'goa_launch',
            'registration_type' => 'rotarian',
            'offline_payment_choice' => 'paid',
            'payment_mode' => 'upi',
            'payment_reference' => 'UTR123456789',
            'offline_remarks' => 'Slip verified at desk',
        ]);
        $responsePaid->assertSessionHasNoErrors();

        $paidReg = Registration::whereHas('user', fn ($q) => $q->where('email', 'offline.paid@example.com'))->firstOrFail();
        $responsePaid->assertRedirect(route('offline-entry.show', $paidReg->id));

        $this->assertSame('offline', $paidReg->entry_source);
        $this->assertSame('pending_approval', $paidReg->status);
        $this->assertSame('pending_verification', $paidReg->payment_status);
        $this->assertNull($paidReg->registration_code);
        $this->assertSame($operator->id, $paidReg->created_by_user_id);

        $this->assertDatabaseHas('payments', [
            'registration_id' => $paidReg->id,
            'gateway_name' => 'OFFLINE',
            'payment_mode' => 'upi',
            'gateway_reference' => 'UTR123456789',
            'status' => 'pending',
        ]);

        // Pending payment -> no payment record yet
        $this->actingAs($operator)->post(route('offline-entry.store'), [
            'name' => 'Offline Pending Delegate',
            'email' => 'offline.pending@example.com',
            'phone' => '9876543211',
            'country' => 'India',
            'participant_type' => 'rotarian',
            'pricing_phase' => 'goa_launch',
            'registration_type' => 'rotarian',
            'offline_payment_choice' => 'pending',
        ])->assertRedirect();

        $pendingReg = Registration::whereHas('user', fn ($q) => $q->where('email', 'offline.pending@example.com'))->firstOrFail();
        $this->assertSame('pending_approval', $pendingReg->status);
        $this->assertSame('unpaid', $pendingReg->payment_status);
        $this->assertNull($pendingReg->registration_code);
        $this->assertSame(0, Payment::where('registration_id', $pendingReg->id)->count());
    }

    public function test_operator_cannot_view_another_operators_entry(): void
    {
        $operatorA = User::factory()->create([
            'role' => User::ROLE_OFFLINE_ENTRY,
            'password_changed_at' => now(),
        ]);
        $operatorB = User::factory()->create([
            'role' => User::ROLE_OFFLINE_ENTRY,
            'password_changed_at' => now(),
        ]);
        $delegate = User::factory()->create(['role' => User::ROLE_DELEGATE]);

        $entryA = Registration::create([
            'user_id' => $delegate->id,
            'participant_type' => 'rotarian',
            'entry_source' => 'offline',
            'created_by_user_id' => $operatorA->id,
            'status' => 'pending_approval',
            'payment_status' => 'unpaid',
            'total_amount' => 12000,
            'currency' => 'INR',
        ]);

        $this->withoutVite();

        $this->actingAs($operatorA)
            ->get(route('offline-entry.show', $entryA->id))
            ->assertOk();

        $this->actingAs($operatorB)
            ->get(route('offline-entry.show', $entryA->id))
            ->assertForbidden();
    }

    public function test_admin_can_approve_and_reject_offline_entries(): void
    {
        Mail::fake();

        $admin = AdminUser::create([
            'name' => 'Super Admin',
            'email' => 'admin.test@example.com',
            'role' => AdminUser::ROLE_ADMIN,
            'password' => bcrypt('password'),
        ]);
        $operator = User::factory()->create(['role' => User::ROLE_OFFLINE_ENTRY]);
        $delegate1 = User::factory()->create(['role' => User::ROLE_DELEGATE]);
        $delegate2 = User::factory()->create(['role' => User::ROLE_DELEGATE]);

        $regToApprove = Registration::create([
            'user_id' => $delegate1->id,
            'participant_type' => 'rotarian',
            'entry_source' => 'offline',
            'created_by_user_id' => $operator->id,
            'status' => 'pending_approval',
            'payment_status' => 'pending_verification',
            'total_amount' => 12000,
            'currency' => 'INR',
        ]);

        Payment::create([
            'registration_id' => $regToApprove->id,
            'merchant_txn_id' => 'OFF-TEST-1',
            'gateway_name' => 'OFFLINE',
            'method' => 'offline',
            'payment_mode' => 'cash',
            'amount' => 12000,
            'currency' => 'INR',
            'status' => 'pending',
        ]);

        $this->actingAs($admin, 'admin')
            ->post(route('admin.registrations.approve', $regToApprove->id))
            ->assertRedirect();

        $regToApprove->refresh();
        $this->assertSame('confirmed', $regToApprove->status);
        $this->assertSame('paid', $regToApprove->payment_status);
        $this->assertStringStartsWith('RC-2028-', (string) $regToApprove->registration_code);
        $this->assertSame($admin->id, $regToApprove->approved_by_admin_id);
        $this->assertDatabaseHas('payments', [
            'registration_id' => $regToApprove->id,
            'status' => 'success',
        ]);

        $regToReject = Registration::create([
            'user_id' => $delegate2->id,
            'participant_type' => 'rotarian',
            'entry_source' => 'offline',
            'created_by_user_id' => $operator->id,
            'status' => 'pending_approval',
            'payment_status' => 'pending_verification',
            'total_amount' => 12000,
            'currency' => 'INR',
        ]);

        Payment::create([
            'registration_id' => $regToReject->id,
            'merchant_txn_id' => 'OFF-TEST-2',
            'gateway_name' => 'OFFLINE',
            'method' => 'offline',
            'payment_mode' => 'cheque',
            'amount' => 12000,
            'currency' => 'INR',
            'status' => 'pending',
        ]);

        $this->actingAs($admin, 'admin')
            ->post(route('admin.registrations.reject', $regToReject->id), [
                'rejection_reason' => 'Cheque number missing',
            ])
            ->assertRedirect();

        $regToReject->refresh();
        $this->assertSame('rejected', $regToReject->status);
        $this->assertSame('Cheque number missing', $regToReject->rejection_reason);
        $this->assertDatabaseHas('payments', [
            'registration_id' => $regToReject->id,
            'status' => 'failed',
        ]);
    }
}
