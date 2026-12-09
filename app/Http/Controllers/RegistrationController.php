<?php

namespace App\Http\Controllers;

use App\Mail\RegistrationFinalSubmittedMail;
use App\Models\ConferenceSession;
use App\Models\Hotel;
use App\Models\Payment;
use App\Models\Registration;
use App\Models\RegistrationDownloadLog;
use App\Models\RegistrationGuest;
use App\Models\RegistrationSetting;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegistrationController extends Controller
{
    /**
     * Display the 6-step post-login conference registration wizard.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $settings = RegistrationSetting::current();

        $registration = Registration::firstOrCreate(
            ['user_id' => $user->id],
            [
                'country' => $user->country ?? 'India',
                'call_name' => $user->name,
                'phone' => $user->phone,
                'whatsapp' => $user->phone,
                'current_step' => 1,
                'base_fee' => $settings->base_fee,
                'total_amount' => 0,
                'currency' => 'INR',
                'payment_status' => 'unpaid',
                'status' => 'draft',
            ]
        );

        $registration->load(['guests', 'sessions', 'payments']);

        $requestedStep = (int) $request->query('step', $registration->current_step);
        $maxStep = min(4, max(1, (int) $registration->current_step));
        $activeStep = $registration->final_submitted_at !== null
            ? 4
            : max(1, min($requestedStep, $maxStep));

        $conferenceSessions = ConferenceSession::where('is_active', true)
            ->orderBy('starts_at')
            ->get();

        $cloud9 = config('cloud9');
        $cloud9['hotels'] = Hotel::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Hotel $hotel) => [
                'key' => $hotel->key,
                'name' => $hotel->name,
                'distance' => $hotel->distance,
                'per_night_label' => $hotel->per_night_label,
                'total_per_room' => (float) $hotel->total_per_room,
            ])
            ->values()
            ->all();

        return Inertia::render('Registration/Index', [
            'registration' => $registration,
            'conferenceSessions' => $conferenceSessions,
            'cloud9' => $cloud9,
            'pricing' => [
                'base_fee' => (float) $settings->base_fee,
                'guest_fee' => (float) $settings->guest_fee,
                'currency' => 'INR',
            ],
            'activeStep' => $activeStep,
            'status' => session('status'),
        ]);
    }

    /**
     * Step 1: Save Personal Details (Cloud 9 Form).
     */
    public function savePersonalInfo(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255', 'regex:/^[^0-9]+$/'],
            'call_name' => ['required', 'string', 'max:120', 'regex:/^[^0-9]+$/'],
            'club' => ['required', 'string', 'max:150'],
            'designation_2027_28' => ['nullable', 'string', 'max:150'],
            'whatsapp' => ['required', 'string', 'max:30'],
            'alternate_contact' => ['nullable', 'string', 'max:30'],
            'dietary_restriction' => ['required', 'string', 'in:Veg,Non-veg,Jain'],
            'first_district_conference' => ['required', 'boolean'],
            'emergency_contact_name' => ['required', 'string', 'max:150', 'regex:/^[^0-9]+$/'],
            'emergency_contact_phone' => ['required', 'string', 'max:30'],
        ], [
            'full_name.regex' => 'Numbers are not allowed in Full Name.',
            'call_name.regex' => 'Numbers are not allowed in Call Name.',
            'emergency_contact_name.regex' => 'Numbers are not allowed in Emergency Contact Name.',
        ]);

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);

        if ($request->user()->name !== $validated['full_name']) {
            $request->user()->update([
                'name' => $validated['full_name'],
            ]);
        }

        $registration->update([
            'call_name' => $validated['call_name'],
            'club' => $validated['club'],
            'designation_2027_28' => $validated['designation_2027_28'] ?? null,
            'phone' => $validated['whatsapp'],
            'whatsapp' => $validated['whatsapp'],
            'alternate_contact' => $validated['alternate_contact'] ?? null,
            'dietary_restriction' => $validated['dietary_restriction'],
            'first_district_conference' => (bool) $validated['first_district_conference'],
            'emergency_contact_name' => $validated['emergency_contact_name'],
            'emergency_contact_phone' => $validated['emergency_contact_phone'],
            'current_step' => max($registration->current_step, 2),
        ]);

        return redirect()
            ->route('registration.index', ['step' => 2])
            ->with('status', 'Personal details saved.');
    }

    /**
     * Step 2: Save Accompanying Spouse and Children details.
     */
    public function saveAccompanying(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'has_spouse' => ['required', 'boolean'],
            'spouse.full_name' => ['required_if:has_spouse,true', 'nullable', 'string', 'max:255', 'regex:/^[^0-9]+$/'],
            'spouse.call_name' => ['nullable', 'string', 'max:120', 'regex:/^[^0-9]+$/'],
            'spouse.club' => ['nullable', 'string', 'max:150'],
            'spouse.designation_2027_28' => ['nullable', 'string', 'max:150'],
            'spouse.whatsapp' => ['nullable', 'string', 'max:30'],
            'spouse.alternate_contact' => ['nullable', 'string', 'max:30'],
            'spouse.is_rotarian' => ['nullable', 'boolean'],
            'spouse.dietary_restriction' => ['required_if:has_spouse,true', 'nullable', 'string', 'in:Veg,Non-veg,Jain'],
            'children' => ['nullable', 'array', 'max:10'],
            'children.*.full_name' => ['required', 'string', 'max:255', 'regex:/^[^0-9]+$/'],
            'children.*.date_of_birth' => ['required', 'date', 'before:today'],
            'children.*.dietary_restriction' => ['required', 'string', 'in:Veg,Non-veg,Jain'],
        ], [
            'spouse.full_name.required_if' => 'Please enter your spouse name or uncheck spouse accompanying.',
            'spouse.full_name.regex' => 'Numbers are not allowed in Spouse Name.',
            'spouse.call_name.regex' => 'Numbers are not allowed in Spouse Call Name.',
            'children.*.full_name.required' => 'Please enter each child’s full name.',
            'children.*.full_name.regex' => 'Numbers are not allowed in Child Name.',
            'children.*.date_of_birth.required' => 'Please enter each child’s date of birth.',
        ]);

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);

        $registration->guests()->delete();

        if (! empty($validated['has_spouse']) && ! empty($validated['spouse']['full_name'])) {
            $spouse = $validated['spouse'];
            $isRotarian = (bool) ($spouse['is_rotarian'] ?? false);
            $registration->guests()->create([
                'guest_type' => 'spouse',
                'full_name' => $spouse['full_name'],
                'call_name' => $spouse['call_name'] ?? null,
                'club' => $isRotarian ? ($spouse['club'] ?? null) : null,
                'designation_2027_28' => $isRotarian ? ($spouse['designation_2027_28'] ?? null) : null,
                'whatsapp' => $spouse['whatsapp'] ?? null,
                'alternate_contact' => $spouse['alternate_contact'] ?? null,
                'is_rotarian' => $isRotarian,
                'relationship' => 'Spouse',
                'is_adult' => true,
                'dietary_restriction' => $spouse['dietary_restriction'] ?? 'Veg',
                'fee' => 0,
            ]);
        }

        foreach ($validated['children'] ?? [] as $child) {
            $registration->guests()->create([
                'guest_type' => 'child',
                'full_name' => $child['full_name'],
                'date_of_birth' => $child['date_of_birth'],
                'relationship' => 'Child',
                'is_adult' => false,
                'dietary_restriction' => $child['dietary_restriction'] ?? 'Veg',
                'fee' => 0,
            ]);
        }

        $registration->update([
            'current_step' => max($registration->current_step, 3),
        ]);

        return redirect()
            ->route('registration.index', ['step' => 3])
            ->with('status', 'Accompanying details saved.');
    }

    /**
     * Step 3: Save Registration Type & Pricing Phase.
     */
    public function savePricing(Request $request): RedirectResponse
    {
        $phases = collect(config('cloud9.phases'))->pluck('key')->all();
        $types = collect(config('cloud9.registration_types'))->keyBy('key');

        $validated = $request->validate([
            'pricing_phase' => ['required', 'string', 'in:'.implode(',', $phases)],
            'registration_type' => ['required', 'string', 'in:'.$types->keys()->implode(',')],
        ]);

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);

        $phase = $validated['pricing_phase'];
        $typeKey = $validated['registration_type'];
        $selectedType = $types->get($typeKey);
        $primaryFee = (float) ($selectedType['prices'][$phase] ?? 0);

        $child5To12Fee = (float) ($types->get('child_5_12')['prices'][$phase] ?? 0);
        $rotarianFee = (float) ($types->get('rotarian')['prices'][$phase] ?? 0);
        $childrenTotal = 0.0;

        foreach ($registration->guests()->where('guest_type', 'child')->get() as $child) {
            $childFee = 0.0;
            if ($child->date_of_birth) {
                $ageOnCutoff = \Carbon\Carbon::parse($child->date_of_birth)
                    ->diffInYears(\Carbon\Carbon::create(2027, 12, 31));

                if ($ageOnCutoff > 12) {
                    $childFee = $rotarianFee;
                } elseif ($ageOnCutoff >= 5) {
                    $childFee = $child5To12Fee;
                }
            }
            $child->update(['fee' => $childFee]);
            $childrenTotal += $childFee;
        }

        $registration->update([
            'currency' => 'INR',
            'pricing_phase' => $phase,
            'registration_type' => $typeKey,
            'base_fee' => $primaryFee,
            'registration_charge' => $primaryFee + $childrenTotal,
            'current_step' => max($registration->current_step, 4),
        ]);

        $registration->recalculateTotal();

        return redirect()
            ->route('registration.index', ['step' => 4])
            ->with('status', 'Registration pricing selected.');
    }

    /**
     * Step 4: Save Optional Hotel Selection.
     */
    public function saveHotel(Request $request): RedirectResponse
    {
        $hotels = Hotel::where('is_active', true)->get()->keyBy('key');

        $validated = $request->validate([
            'hotel_option' => ['nullable', 'string', 'in:'.$hotels->keys()->implode(',')],
            'hotel_rooms' => ['nullable', 'integer', 'min:0', 'max:20'],
        ]);

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);

        $hotelKey = $validated['hotel_option'] ?? null;
        $rooms = (int) ($validated['hotel_rooms'] ?? 0);

        if ($hotelKey) {
            $rooms = max(1, $rooms);
            $hotel = $hotels->get($hotelKey);
            $hotelAmount = (float) $hotel->total_per_room * $rooms;
        } else {
            $rooms = 0;
            $hotelAmount = 0.0;
        }

        $registration->update([
            'hotel_option' => $hotelKey,
            'hotel_rooms' => $rooms,
            'hotel_amount' => $hotelAmount,
            'current_step' => max($registration->current_step, 4),
        ]);

        $registration->recalculateTotal();

        return redirect()
            ->route('registration.index', ['step' => 4])
            ->with('status', 'Hotel selection saved. All 4 steps are complete!');
    }

    /**
     * Step 2: Add an adult guest.
     */
    public function storeGuest(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'call_name' => ['nullable', 'string', 'max:120'],
            'email' => ['nullable', 'string', 'email', 'max:255'],
            'relationship' => ['nullable', 'string', 'max:80'],
            'is_adult' => ['accepted'],
            'dietary_restriction' => ['nullable', 'string', 'max:100'],
            'special_needs' => ['nullable', 'string', 'max:1000'],
        ], [
            'is_adult.accepted' => 'Online registration is only available for guests aged 18 and above.',
        ]);

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);
        $settings = RegistrationSetting::current();

        $registration->guests()->create([
            'full_name' => $validated['full_name'],
            'call_name' => $validated['call_name'] ?? null,
            'email' => $validated['email'] ?? null,
            'relationship' => $validated['relationship'] ?? null,
            'is_adult' => true,
            'dietary_restriction' => $validated['dietary_restriction'] ?? null,
            'special_needs' => $validated['special_needs'] ?? null,
            'fee' => $settings->guest_fee,
        ]);

        $registration->recalculateTotal();

        return redirect()
            ->route('registration.index', ['step' => 2])
            ->with('status', 'Guest added to your registration.');
    }

    /**
     * Step 2: Remove a guest.
     */
    public function destroyGuest(Request $request, RegistrationGuest $guest): RedirectResponse
    {
        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);

        if ($guest->registration_id !== $registration->id) {
            abort(403);
        }

        $guest->delete();
        $registration->recalculateTotal();

        return redirect()
            ->route('registration.index', ['step' => 2])
            ->with('status', 'Guest removed.');
    }

    /**
     * Step 2 -> Step 3: Continue from Guests.
     */
    public function continueGuests(Request $request): RedirectResponse
    {
        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);
        $registration->update([
            'current_step' => max($registration->current_step, 3),
        ]);

        return redirect()->route('registration.index', ['step' => 3]);
    }

    /**
     * Step 3: Save selected optional sessions.
     *
     * @throws ValidationException
     */
    public function saveSessions(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'session_ids' => ['nullable', 'array'],
            'session_ids.*' => ['integer', 'exists:conference_sessions,id'],
        ]);

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);
        $sessionIds = $validated['session_ids'] ?? [];

        $sessions = ConferenceSession::whereIn('id', $sessionIds)
            ->where('is_active', true)
            ->get();

        foreach ($sessions as $session) {
            if ($session->is_sold_out) {
                throw ValidationException::withMessages([
                    'session_ids' => "\"{$session->title}\" is currently sold out.",
                ]);
            }
        }

        $syncPayload = [];
        foreach ($sessions as $session) {
            $syncPayload[$session->id] = [
                'price_at_booking' => $session->price,
            ];
        }

        $registration->sessions()->sync($syncPayload);
        $registration->recalculateTotal();
        $registration->update([
            'current_step' => max($registration->current_step, 4),
        ]);

        return redirect()
            ->route('registration.index', ['step' => 4])
            ->with('status', 'Sessions updated.');
    }

    /**
     * Step 4: Accept policies on Summary and proceed to Payment.
     */
    public function saveSummary(Request $request): RedirectResponse
    {
        $request->validate([
            'accept_policies' => ['accepted'],
        ], [
            'accept_policies.accepted' => 'You must read and agree to the notices and cancellation policy to continue.',
        ]);

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);
        $registration->update([
            'accepted_policies_at' => now(),
            'current_step' => max($registration->current_step, 5),
        ]);

        return redirect()->route('registration.index', ['step' => 5]);
    }

    /**
     * Step 5: Complete payment (Pay Now or Pay Later) and move to Confirmation.
     */
    public function makePayment(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'currency' => ['required', 'in:USD,INR'],
            'payment_option' => ['required', 'in:pay_now,pay_later'],
            'card_type' => ['required_if:payment_option,pay_now', 'nullable', 'string', 'max:50'],
        ]);

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);
        $registration->recalculateTotal();
        $registration->refresh();

        $isPayNow = $validated['payment_option'] === 'pay_now';
        $registrationCode = $registration->registration_code
            ?? 'RC-2027-'.str_pad((string) $registration->id, 4, '0', STR_PAD_LEFT);

        Payment::create([
            'registration_id' => $registration->id,
            'currency' => $validated['currency'],
            'amount' => $registration->total_amount,
            'method' => $isPayNow ? ($validated['card_type'] ?? 'card') : 'pay_later',
            'gateway_reference' => $isPayNow ? 'TXN-'.strtoupper(Str::random(10)) : null,
            'status' => $isPayNow ? 'paid' : 'pending',
            'paid_at' => $isPayNow ? now() : null,
        ]);

        $registration->update([
            'registration_code' => $registrationCode,
            'currency' => $validated['currency'],
            'payment_option' => $validated['payment_option'],
            'payment_status' => $isPayNow ? 'paid' : 'pending',
            'status' => $isPayNow ? 'confirmed' : 'submitted',
            'confirmed_at' => now(),
            'current_step' => 6,
        ]);

        return redirect()
            ->route('registration.index', ['step' => 6])
            ->with('status', $isPayNow ? 'Payment successful! Registration confirmed.' : 'Registration submitted with Pay Later.');
    }

    /**
     * Step 6: Final submit and lock the registration so no further edits are allowed.
     */
    public function finalSubmit(Request $request): RedirectResponse
    {
        $registration = $this->getUserRegistration($request);

        if ($registration->current_step < 6 || $registration->status === 'draft') {
            return redirect()
                ->route('registration.index', ['step' => $registration->current_step])
                ->with('status', 'Please complete payment step before final submission.');
        }

        if ($registration->final_submitted_at === null) {
            $registration->update([
                'final_submitted_at' => now(),
            ]);

            $registration->load(['user', 'guests', 'sessions']);

            Mail::to($request->user()->email)->send(
                new RegistrationFinalSubmittedMail($registration),
            );
        }

        return redirect()
            ->route('registration.index', ['step' => 6])
            ->with('status', 'Registration final submitted and confirmation PDF emailed.');
    }

    /**
     * Download the registration confirmation PDF after final submission.
     */
    public function downloadConfirmationPdf(Request $request): HttpResponse|RedirectResponse
    {
        $registration = $this->getUserRegistration($request);

        if ($registration->final_submitted_at === null) {
            return redirect()
                ->route('registration.index', ['step' => $registration->current_step])
                ->with('status', 'Please complete final submission to download your confirmation PDF.');
        }

        $registration->load(['user', 'guests', 'sessions']);
        $code = $registration->registration_code ?: 'RC-2027-'.$registration->id;

        RegistrationDownloadLog::create([
            'registration_id' => $registration->id,
            'user_id' => $request->user()->id,
            'document_type' => 'confirmation_pdf',
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'downloaded_at' => now(),
        ]);

        return Pdf::loadView('pdf.registration-confirmation', [
            'registration' => $registration,
        ])->download("rotary-registration-{$code}.pdf");
    }

    /**
     * Prevent any edits after final submission.
     */
    private function ensureNotFinalSubmitted(Registration $registration): void
    {
        if ($registration->final_submitted_at !== null) {
            abort(403, 'Registration has already been final submitted and locked.');
        }
    }

    /**
     * Fetch the authenticated user's registration record.
     */
    private function getUserRegistration(Request $request): Registration
    {
        return Registration::where('user_id', $request->user()->id)->firstOrFail();
    }
}
