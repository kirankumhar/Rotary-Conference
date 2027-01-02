<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Hotel;
use App\Models\Payment;
use App\Models\Registration;
use App\Services\NttAtomService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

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

        $query = Registration::with(['user'])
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

        $registrations = $query->paginate(12)->withQueryString();

        $summary = [
            'total' => Registration::count(),
            'confirmed' => Registration::where('status', 'confirmed')->count(),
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
            ],
        ]);
    }

    /**
     * Display full details for a single conference registration.
     */
    public function show(Registration $registration): Response
    {
        $registration->load(['user', 'guests', 'sessions', 'payments', 'downloadLogs.user']);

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
    public function verifyPayment(Registration $registration, NttAtomService $atomService): \Illuminate\Http\RedirectResponse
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
}
