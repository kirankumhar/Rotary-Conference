<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\RegistrationFinalSubmittedMail;
use App\Models\Hotel;
use App\Models\Payment;
use App\Models\Registration;
use App\Services\NttAtomService;
use App\Services\PassService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class RegistrationController extends Controller
{
    /**
     * Display a searchable, filterable list of conference registrations.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $status = (string) $request->query('status', 'all');
        $paymentStatus = (string) $request->query('payment_status', 'all');
        $entrySource = (string) $request->query('entry_source', 'all');

        $query = Registration::with(['user', 'createdBy:id,name'])
            ->withCount(['guests', 'sessions'])
            ->latest();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('registration_code', 'like', "%{$search}%")
                    ->orWhere('call_name', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('country', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($userQuery) use ($search) {
                        $userQuery->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        if ($status !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        if ($paymentStatus !== '' && $paymentStatus !== 'all') {
            $query->where('payment_status', $paymentStatus);
        }

        if ($entrySource !== '' && $entrySource !== 'all') {
            $query->where('entry_source', $entrySource);
        }

        $registrations = $query->paginate(12)->withQueryString();

        $summary = [
            'total' => Registration::count(),
            'confirmed' => Registration::where('status', 'confirmed')->count(),
            'pending_approval' => Registration::where('status', 'pending_approval')->count(),
            'submitted' => Registration::where('status', 'submitted')->count(),
            'draft' => Registration::where('status', 'draft')->count(),
            'paidRevenue' => (float) Registration::where('payment_status', 'paid')->sum('total_amount'),
        ];

        return Inertia::render('Admin/Registrations/Index', [
            'registrations' => $registrations,
            'summary' => $summary,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'payment_status' => $paymentStatus,
                'entry_source' => $entrySource,
            ],
        ]);
    }

    /**
     * Display full details for a single conference registration.
     */
    public function show(Registration $registration): Response
    {
        $registration->load(['user', 'guests', 'sessions', 'payments', 'downloadLogs.user', 'createdBy:id,name,email', 'approvedBy:id,name']);

        $hotel = null;
        if ($registration->hotel_option) {
            $hotelRecord = Hotel::where('key', $registration->hotel_option)->first();
            $hotel = $hotelRecord ? [
                'name' => $hotelRecord->name,
                'distance' => $hotelRecord->distance,
                'per_night_label' => $hotelRecord->per_night_label,
                'total_per_room' => (float) $hotelRecord->total_per_room,
                'image_url' => $hotelRecord->image_url,
            ] : [
                'name' => str_replace('_', ' ', ucwords($registration->hotel_option, '_')),
                'distance' => null,
                'per_night_label' => null,
                'total_per_room' => null,
                'image_url' => null,
            ];
        }

        return Inertia::render('Admin/Registrations/Show', [
            'registration' => $registration,
            'hotel' => $hotel,
        ]);
    }

    /**
     * Re-check the latest pending NTT ATOM payment status for a registration.
     */
    public function verifyPayment(Registration $registration, NttAtomService $atomService): RedirectResponse
    {
        $payment = Payment::where('registration_id', $registration->id)
            ->whereNotNull('merchant_txn_id')
            ->latest('id')
            ->first();

        if (! $payment) {
            return back()->with('warning', 'No NTT ATOM payment attempt found for this registration.');
        }

        $result = $atomService->verifyTransactionStatus($payment);
        $flashType = $result['status'] === 'success' ? 'success' : 'info';

        return back()->with($flashType, $result['message']);
    }

    /**
     * Approve a pending offline registration (marks paid, generates code, issues pass & sends email).
     */
    public function approve(Request $request, Registration $registration): RedirectResponse
    {
        $admin = $request->user('admin');

        DB::transaction(function () use ($registration, $admin) {
            $locked = Registration::with(['user', 'payments'])
                ->lockForUpdate()
                ->findOrFail($registration->id);

            $now = now();
            $regCode = $locked->registration_code
                ?: 'RC-2028-'.str_pad((string) $locked->id, 4, '0', STR_PAD_LEFT);

            $offlinePayment = $locked->payments()
                ->where('gateway_name', 'OFFLINE')
                ->latest('id')
                ->first();

            if ($offlinePayment && $offlinePayment->status !== 'success') {
                $offlinePayment->update([
                    'status' => 'success',
                    'paid_at' => $now,
                    'verified_at' => $now,
                    'gateway_response_message' => 'Approved by admin: '.($admin?->name ?? 'Admin'),
                ]);
            }

            $locked->update([
                'registration_code' => $regCode,
                'payment_status' => 'paid',
                'status' => 'confirmed',
                'approved_by_admin_id' => $admin?->id,
                'approved_at' => $now,
                'rejection_reason' => null,
                'confirmed_at' => $locked->confirmed_at ?? $now,
                'final_submitted_at' => $locked->final_submitted_at ?? $now,
            ]);
        });

        $registrationId = $registration->id;
        try {
            $reg = Registration::with(['user', 'guests', 'sessions'])->find($registrationId);
            if ($reg) {
                try {
                    app(PassService::class)->issueForRegistration($reg);
                } catch (Throwable $e) {
                    Log::warning('Failed to auto-issue passes on offline approval: '.$e->getMessage(), [
                        'registration_id' => $registrationId,
                    ]);
                }

                if ($reg->user?->email) {
                    Mail::to($reg->user->email)->send(new RegistrationFinalSubmittedMail($reg));
                }
            }
        } catch (Throwable $e) {
            Log::warning('Failed to send confirmation email on offline approval: '.$e->getMessage(), [
                'registration_id' => $registrationId,
            ]);
        }

        return back()->with('success', 'Offline registration approved and confirmed.');
    }

    /**
     * Reject a pending offline registration with an optional reason for the operator.
     */
    public function reject(Request $request, Registration $registration): RedirectResponse
    {
        $validated = $request->validate([
            'rejection_reason' => ['required', 'string', 'max:1000'],
        ]);

        $admin = $request->user('admin');

        DB::transaction(function () use ($registration, $validated, $admin) {
            $locked = Registration::lockForUpdate()->findOrFail($registration->id);

            $locked->payments()
                ->where('gateway_name', 'OFFLINE')
                ->where('status', 'pending')
                ->update([
                    'status' => 'failed',
                    'gateway_response_message' => 'Rejected by admin: '.$validated['rejection_reason'],
                ]);

            $locked->update([
                'status' => 'rejected',
                'approved_by_admin_id' => $admin?->id,
                'approved_at' => now(),
                'rejection_reason' => $validated['rejection_reason'],
            ]);
        });

        return back()->with('info', 'Offline registration rejected.');
    }
}
