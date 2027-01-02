<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Registration;
use App\Models\RegistrationPricingTier;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OfflineEntryController extends Controller
{
    public const OFFLINE_PAYMENT_MODES = ['cash', 'upi', 'cheque', 'neft'];

    /**
     * Operator dashboard showing ONLY entries created by the logged-in operator.
     */
    public function index(Request $request): Response
    {
        $operator = $request->user('web');
        $search = trim((string) $request->query('search', ''));
        $status = (string) $request->query('status', 'all');

        $baseQuery = Registration::query()
            ->where('entry_source', 'offline')
            ->where('created_by_user_id', $operator->id);

        $query = (clone $baseQuery)
            ->with(['user:id,name,email,phone,country', 'payments'])
            ->withCount('guests')
            ->latest();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('registration_code', 'like', "%{$search}%")
                    ->orWhere('call_name', 'like', "%{$search}%")
                    ->orWhere('club', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%")
                            ->orWhere('phone', 'like', "%{$search}%");
                    });
            });
        }

        if ($status !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        $entries = $query->paginate(12)->withQueryString();

        $summary = [
            'total' => (clone $baseQuery)->count(),
            'pending_approval' => (clone $baseQuery)->where('status', 'pending_approval')->count(),
            'confirmed' => (clone $baseQuery)->where('status', 'confirmed')->count(),
            'rejected' => (clone $baseQuery)->where('status', 'rejected')->count(),
            'today' => (clone $baseQuery)->whereDate('created_at', today())->count(),
        ];

        return Inertia::render('OfflineEntry/Index', [
            'entries' => $entries,
            'summary' => $summary,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    /**
     * Render the single-page offline delegate data-entry form.
     */
    public function create(): Response
    {
        $cloud9 = config('cloud9');
        $dbTiers = RegistrationPricingTier::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        if ($dbTiers->isNotEmpty()) {
            $cloud9['registration_types'] = $dbTiers
                ->map(fn (RegistrationPricingTier $tier) => $tier->toCloud9Array())
                ->values()
                ->all();
        }

        return Inertia::render('OfflineEntry/Create', [
            'cloud9' => $cloud9,
            'paymentModes' => [
                ['value' => 'cash', 'label' => 'Cash'],
                ['value' => 'upi', 'label' => 'UPI'],
                ['value' => 'cheque', 'label' => 'Cheque'],
                ['value' => 'neft', 'label' => 'NEFT / Bank Transfer'],
            ],
        ]);
    }

    /**
     * Store a new offline delegate registration (pending admin approval).
     */
    public function store(Request $request): RedirectResponse
    {
        $cloud9 = config('cloud9');
        $phaseKeys = collect($cloud9['phases'] ?? [])->pluck('key')->filter()->values()->all();

        $dbTiers = RegistrationPricingTier::where('is_active', true)->get();
        $tierMap = $dbTiers->isNotEmpty()
            ? $dbTiers->mapWithKeys(fn (RegistrationPricingTier $t) => [$t->key => $t->toCloud9Array()])
            : collect($cloud9['registration_types'] ?? [])->keyBy('key');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:190', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:30'],
            'whatsapp' => ['nullable', 'string', 'max:30'],
            'country' => ['required', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'postal_code' => ['nullable', 'string', 'max:30'],
            'address_line' => ['nullable', 'string', 'max:255'],
            'participant_type' => ['required', Rule::in(['rotarian', 'non_rotarian'])],
            'call_name' => ['nullable', 'string', 'max:120'],
            'club' => ['nullable', 'string', 'max:150'],
            'designation_2027_28' => ['nullable', 'string', 'max:150'],
            'dietary_restriction' => ['nullable', 'string', 'max:80'],
            'emergency_contact_name' => ['nullable', 'string', 'max:120'],
            'emergency_contact_phone' => ['nullable', 'string', 'max:30'],
            'pricing_phase' => ['required', Rule::in($phaseKeys)],
            'registration_type' => ['required', Rule::in($tierMap->keys()->all())],
            'hotel_booking_requested' => ['boolean'],
            'hotel_booking_notes' => ['nullable', 'string', 'max:500'],
            'guests' => ['nullable', 'array', 'max:10'],
            'guests.*.full_name' => ['required_with:guests', 'string', 'max:150'],
            'guests.*.relationship' => ['nullable', 'string', 'max:80'],
            'guests.*.guest_type' => ['nullable', 'string', 'max:60'],
            'guests.*.dietary_restriction' => ['nullable', 'string', 'max:80'],
            'guests.*.date_of_birth' => ['nullable', 'date'],
            'offline_payment_choice' => ['required', Rule::in(['paid', 'pending'])],
            'payment_mode' => ['nullable', 'required_if:offline_payment_choice,paid', Rule::in(self::OFFLINE_PAYMENT_MODES)],
            'payment_reference' => ['nullable', 'string', 'max:120'],
            'offline_remarks' => ['nullable', 'string', 'max:1000'],
        ]);

        $operator = $request->user('web');
        $tier = $tierMap->get($validated['registration_type']);
        $phasePrice = (float) ($tier['prices'][$validated['pricing_phase']] ?? 0);
        $isPaidChoice = $validated['offline_payment_choice'] === 'paid';

        $registration = DB::transaction(function () use ($validated, $operator, $phasePrice, $isPaidChoice) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'],
                'country' => $validated['country'],
                'role' => User::ROLE_DELEGATE,
                'club_name' => $validated['participant_type'] === 'rotarian' ? ($validated['club'] ?? null) : null,
                'password' => Hash::make(Str::random(24)),
                'password_changed_at' => now(),
                'status' => 'active',
            ]);
            $user->forceFill(['email_verified_at' => now()])->save();

            $registration = Registration::create([
                'user_id' => $user->id,
                'participant_type' => $validated['participant_type'],
                'registration_code' => null, // Generated ONLY after admin approves.
                'current_step' => 5,
                'address_line' => $validated['address_line'] ?? null,
                'city' => $validated['city'] ?? null,
                'state' => $validated['state'] ?? null,
                'postal_code' => $validated['postal_code'] ?? null,
                'country' => $validated['country'],
                'call_name' => ($validated['call_name'] ?? null) ?: $validated['name'],
                'club' => $validated['participant_type'] === 'rotarian' ? ($validated['club'] ?? null) : null,
                'designation_2027_28' => $validated['participant_type'] === 'rotarian' ? ($validated['designation_2027_28'] ?? null) : null,
                'phone' => $validated['phone'],
                'whatsapp' => ($validated['whatsapp'] ?? null) ?: $validated['phone'],
                'dietary_restriction' => $validated['dietary_restriction'] ?? null,
                'emergency_contact_name' => $validated['emergency_contact_name'] ?? null,
                'emergency_contact_phone' => $validated['emergency_contact_phone'] ?? null,
                'currency' => 'INR',
                'base_fee' => $phasePrice,
                'pricing_phase' => $validated['pricing_phase'],
                'registration_type' => $validated['registration_type'],
                'registration_charge' => $phasePrice,
                'hotel_amount' => 0,
                'hotel_booking_requested' => (bool) ($validated['hotel_booking_requested'] ?? false),
                'hotel_booking_notes' => $validated['hotel_booking_notes'] ?? null,
                'total_amount' => $phasePrice,
                'payment_option' => $isPaidChoice ? 'offline_paid' : 'pay_later',
                'payment_status' => $isPaidChoice ? 'pending_verification' : 'unpaid',
                'status' => 'pending_approval',
                'entry_source' => 'offline',
                'created_by_user_id' => $operator->id,
                'offline_remarks' => $validated['offline_remarks'] ?? null,
                'final_submitted_at' => now(),
            ]);

            foreach ($validated['guests'] ?? [] as $guest) {
                $registration->guests()->create([
                    'full_name' => $guest['full_name'],
                    'relationship' => $guest['relationship'] ?? ($guest['guest_type'] ?? 'Guest'),
                    'guest_type' => $guest['guest_type'] ?? 'guest',
                    'dietary_restriction' => $guest['dietary_restriction'] ?? null,
                    'date_of_birth' => $guest['date_of_birth'] ?? null,
                    'fee' => 0,
                ]);
            }

            if ($isPaidChoice) {
                Payment::create([
                    'registration_id' => $registration->id,
                    'merchant_txn_id' => 'OFF-'.$registration->id.'-'.now()->format('YmdHis').'-'.strtoupper(Str::random(4)),
                    'gateway_name' => 'OFFLINE',
                    'gateway_reference' => $validated['payment_reference'] ?? null,
                    'currency' => 'INR',
                    'amount' => $phasePrice,
                    'method' => 'offline',
                    'payment_mode' => $validated['payment_mode'],
                    'gateway_response_message' => 'Offline payment recorded by '.$operator->name.' (pending admin approval)',
                    'status' => 'pending',
                    'initiated_at' => now(),
                ]);
            }

            return $registration;
        });

        return redirect()
            ->route('offline-entry.show', $registration->id)
            ->with('status', 'Offline registration submitted and sent for Admin approval.');
    }

    /**
     * Show a single offline entry (strictly scoped to the owning operator).
     */
    public function show(Request $request, Registration $registration): Response
    {
        $operator = $request->user('web');

        abort_unless(
            $registration->entry_source === 'offline'
            && (int) $registration->created_by_user_id === (int) $operator->id,
            403,
            'You can only view offline entries created by you.'
        );

        $registration->load(['user', 'guests', 'payments', 'approvedBy:id,name']);

        return Inertia::render('OfflineEntry/Show', [
            'registration' => $registration,
            'status' => session('status'),
        ]);
    }
}
