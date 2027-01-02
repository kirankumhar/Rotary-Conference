<?php

namespace App\Http\Controllers;

use App\Mail\RegistrationFinalSubmittedMail;
use App\Models\ConferenceSession;
use App\Models\DiscountCode;
use App\Models\Hotel;
use App\Models\Payment;
use App\Models\Registration;
use App\Models\RegistrationDownloadLog;
use App\Models\RegistrationGuest;
use App\Models\RegistrationPricingTier;
use App\Models\RegistrationSetting;
use App\Support\Cloud9Validation;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Mail;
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
        $maxStep = min(5, max(1, (int) $registration->current_step));
        $activeStep = $registration->final_submitted_at !== null
            ? 5
            : max(1, min($requestedStep, $maxStep));

        $conferenceSessions = ConferenceSession::where('is_active', true)
            ->orderBy('starts_at')
            ->get();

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
        $participantType = $request->input('participant_type', 'rotarian');
        $isRotarian = $participantType === 'rotarian';

        $request->merge([
            'participant_type' => $participantType,
            'full_name' => Cloud9Validation::clean($request->input('full_name')),
            'call_name' => Cloud9Validation::clean($request->input('call_name')),
            'club' => $isRotarian ? Cloud9Validation::clean($request->input('club')) : null,
            'designation_2027_28' => $isRotarian ? Cloud9Validation::clean($request->input('designation_2027_28')) : null,
            'whatsapp' => Cloud9Validation::normalizePhone($request->input('whatsapp')),
            'alternate_contact' => $request->filled('alternate_contact')
                ? Cloud9Validation::normalizePhone($request->input('alternate_contact'))
                : null,
            'emergency_contact_name' => Cloud9Validation::clean($request->input('emergency_contact_name')),
            'emergency_contact_phone' => Cloud9Validation::normalizePhone($request->input('emergency_contact_phone')),
        ]);

        $noXss = ['not_regex:'.Cloud9Validation::UNSAFE_REGEX];
        $nameRule = ['regex:'.Cloud9Validation::NAME_REGEX];
        $orgRule = ['regex:'.Cloud9Validation::ORG_REGEX];
        $desgRule = ['regex:'.Cloud9Validation::DESIGNATION_REGEX];
        $phoneRule = ['regex:'.Cloud9Validation::PHONE_REGEX];

        $validated = $request->validate([
            'participant_type' => ['required', 'string', 'in:rotarian,non_rotarian'],
            'full_name' => array_merge(['required', 'string', 'min:2', 'max:80'], $nameRule, $noXss),
            'call_name' => array_merge(['required', 'string', 'min:2', 'max:40'], $nameRule, $noXss),
            'club' => $isRotarian
                ? array_merge(['required', 'string', 'min:3', 'max:100'], $orgRule, $noXss)
                : ['nullable'],
            'designation_2027_28' => $isRotarian
                ? array_merge(['required', 'string', 'min:2', 'max:60'], $desgRule, $noXss)
                : ['nullable'],
            'whatsapp' => array_merge(['required'], $phoneRule),
            'alternate_contact' => array_merge(['nullable', 'different:whatsapp'], $phoneRule),
            'dietary_restriction' => ['required', 'string', 'in:Veg,Non-veg,Jain'],
            'first_district_conference' => ['required', 'boolean'],
            'emergency_contact_name' => array_merge(['required', 'string', 'min:2', 'max:80'], $nameRule, $noXss),
            'emergency_contact_phone' => array_merge(['required', 'different:whatsapp', 'different:alternate_contact'], $phoneRule),
        ], [
            'full_name.required' => 'Full Name is required.',
            'full_name.min' => 'Full Name must be at least 2 characters.',
            'full_name.max' => 'Full Name must not exceed 80 characters.',
            'full_name.regex' => 'Full Name can contain only letters, spaces and dots.',
            'full_name.not_regex' => 'Invalid characters are not allowed.',
            'call_name.required' => 'Call Name is required.',
            'call_name.min' => 'Call Name must be at least 2 characters.',
            'call_name.max' => 'Call Name must not exceed 40 characters.',
            'call_name.regex' => 'Call Name can contain only letters, spaces and dots.',
            'call_name.not_regex' => 'Invalid characters are not allowed.',
            'club.required' => 'Club is required.',
            'club.min' => 'Club must be at least 3 characters.',
            'club.max' => 'Club must not exceed 100 characters.',
            'club.regex' => 'Club contains invalid symbols.',
            'club.not_regex' => 'Invalid characters are not allowed.',
            'designation_2027_28.required' => 'Designation 2027-28 is required.',
            'designation_2027_28.min' => 'Designation 2027-28 must be at least 2 characters.',
            'designation_2027_28.max' => 'Designation 2027-28 must not exceed 60 characters.',
            'designation_2027_28.regex' => 'Designation 2027-28 contains invalid symbols.',
            'designation_2027_28.not_regex' => 'Invalid characters are not allowed.',
            'whatsapp.required' => 'WhatsApp is required.',
            'whatsapp.regex' => 'Enter a valid 10-digit mobile number.',
            'alternate_contact.regex' => 'Enter a valid 10-digit mobile number.',
            'alternate_contact.different' => 'Alternate contact must be different from your WhatsApp number.',
            'dietary_restriction.required' => 'Please select one option.',
            'emergency_contact_name.required' => 'Emergency contact name is required.',
            'emergency_contact_name.min' => 'Emergency contact name must be at least 2 characters.',
            'emergency_contact_name.max' => 'Emergency contact name must not exceed 80 characters.',
            'emergency_contact_name.regex' => 'Emergency contact name can contain only letters, spaces and dots.',
            'emergency_contact_name.not_regex' => 'Invalid characters are not allowed.',
            'emergency_contact_phone.required' => 'Emergency Phone is required.',
            'emergency_contact_phone.regex' => 'Enter a valid 10-digit mobile number.',
            'emergency_contact_phone.different' => 'Emergency number must be different from your own number.',
        ]);

        $crossErrors = [];
        if (Cloud9Validation::isDegenerateName($validated['full_name'])) {
            $crossErrors['full_name'] = 'Full Name can contain only letters, spaces and dots.';
        }
        if (Cloud9Validation::isDegenerateName($validated['call_name'])) {
            $crossErrors['call_name'] = 'Call Name can contain only letters, spaces and dots.';
        }
        if (Cloud9Validation::isDegenerateName($validated['emergency_contact_name'])) {
            $crossErrors['emergency_contact_name'] = 'Emergency contact name can contain only letters, spaces and dots.';
        }
        if (mb_strtolower($validated['emergency_contact_name']) === mb_strtolower($validated['full_name'])) {
            $crossErrors['emergency_contact_name'] = 'Emergency contact name should not be the same as your Full Name.';
        }

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);

        $duplicateWhatsapp = Registration::where('whatsapp', $validated['whatsapp'])
            ->where('id', '!=', $registration->id)
            ->exists();

        if ($duplicateWhatsapp) {
            $crossErrors['whatsapp'] = 'This email or mobile number is already registered.';
        }

        if ($crossErrors !== []) {
            throw ValidationException::withMessages($crossErrors);
        }

        if ($request->user()->name !== $validated['full_name']) {
            $request->user()->update([
                'name' => $validated['full_name'],
            ]);
        }

        $registration->update([
            'participant_type' => $validated['participant_type'],
            'call_name' => $validated['call_name'],
            'club' => $isRotarian ? $validated['club'] : null,
            'designation_2027_28' => $isRotarian ? $validated['designation_2027_28'] : null,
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
        $hasSpouse = filter_var($request->input('has_spouse'), FILTER_VALIDATE_BOOLEAN);
        $spouseInput = (array) $request->input('spouse', []);
        $spouseIsRotarian = filter_var($spouseInput['is_rotarian'] ?? false, FILTER_VALIDATE_BOOLEAN);

        $cleanedSpouse = $hasSpouse ? [
            'full_name' => Cloud9Validation::clean($spouseInput['full_name'] ?? null),
            'call_name' => Cloud9Validation::clean($spouseInput['call_name'] ?? null),
            'is_rotarian' => $spouseIsRotarian,
            'club' => $spouseIsRotarian ? Cloud9Validation::clean($spouseInput['club'] ?? null) : null,
            'designation_2027_28' => $spouseIsRotarian ? Cloud9Validation::clean($spouseInput['designation_2027_28'] ?? null) : null,
            'whatsapp' => Cloud9Validation::normalizePhone($spouseInput['whatsapp'] ?? null),
            'alternate_contact' => ! empty($spouseInput['alternate_contact'])
                ? Cloud9Validation::normalizePhone($spouseInput['alternate_contact'])
                : null,
            'dietary_restriction' => $spouseInput['dietary_restriction'] ?? null,
        ] : [];

        $cleanedChildren = collect((array) $request->input('children', []))
            ->map(function ($child) {
                $child = (array) $child;

                return [
                    'full_name' => Cloud9Validation::clean($child['full_name'] ?? null),
                    'date_of_birth' => trim((string) ($child['date_of_birth'] ?? '')),
                    'dietary_restriction' => $child['dietary_restriction'] ?? null,
                ];
            })
            ->filter(fn (array $c) => $c['full_name'] !== '' || $c['date_of_birth'] !== '')
            ->values()
            ->all();

        $cleanedOtherGuests = collect((array) $request->input('other_guests', []))
            ->map(function ($guest) {
                $guest = (array) $guest;
                $type = ($guest['guest_type'] ?? 'non_rotarian') === 'rotaract' ? 'rotaract' : 'non_rotarian';

                return [
                    'guest_type' => $type,
                    'full_name' => Cloud9Validation::clean($guest['full_name'] ?? null),
                    'call_name' => Cloud9Validation::clean($guest['call_name'] ?? null),
                    'club' => $type === 'rotaract' ? Cloud9Validation::clean($guest['club'] ?? null) : null,
                    'whatsapp' => Cloud9Validation::normalizePhone($guest['whatsapp'] ?? null),
                    'dietary_restriction' => $guest['dietary_restriction'] ?? 'Veg',
                ];
            })
            ->filter(fn (array $g) => $g['full_name'] !== '' || $g['call_name'] !== '' || $g['whatsapp'] !== '')
            ->values()
            ->all();

        $request->merge([
            'has_spouse' => $hasSpouse,
            'spouse' => $cleanedSpouse,
            'children' => $cleanedChildren,
            'other_guests' => $cleanedOtherGuests,
        ]);

        $noXss = ['not_regex:'.Cloud9Validation::UNSAFE_REGEX];
        $nameRule = ['regex:'.Cloud9Validation::NAME_REGEX];
        $orgRule = ['regex:'.Cloud9Validation::ORG_REGEX];
        $desgRule = ['regex:'.Cloud9Validation::DESIGNATION_REGEX];
        $phoneRule = ['regex:'.Cloud9Validation::PHONE_REGEX];

        $validated = $request->validate([
            'has_spouse' => ['required', 'boolean'],
            'spouse.full_name' => array_merge(['required_if:has_spouse,true', 'nullable', 'string', 'min:2', 'max:80'], $nameRule, $noXss),
            'spouse.call_name' => array_merge(['required_if:has_spouse,true', 'nullable', 'string', 'min:2', 'max:40'], $nameRule, $noXss),
            'spouse.is_rotarian' => ['required_if:has_spouse,true', 'nullable', 'boolean'],
            'spouse.club' => $hasSpouse && $spouseIsRotarian
                ? array_merge(['required', 'string', 'min:3', 'max:100'], $orgRule, $noXss)
                : ['nullable', 'string', 'max:100'],
            'spouse.designation_2027_28' => $hasSpouse && $spouseIsRotarian
                ? array_merge(['required', 'string', 'min:2', 'max:60'], $desgRule, $noXss)
                : ['nullable', 'string', 'max:60'],
            'spouse.whatsapp' => array_merge(['required_if:has_spouse,true', 'nullable'], $phoneRule),
            'spouse.alternate_contact' => array_merge(['nullable', 'different:spouse.whatsapp'], $phoneRule),
            'spouse.dietary_restriction' => ['required_if:has_spouse,true', 'nullable', 'string', 'in:Veg,Non-veg,Jain'],
            'children' => ['nullable', 'array', 'max:2'],
            'children.*.full_name' => array_merge(['required', 'string', 'min:2', 'max:60'], $nameRule, $noXss),
            'children.*.date_of_birth' => ['required', 'date_format:Y-m-d', 'after_or_equal:2000-01-01', 'before_or_equal:today'],
            'children.*.dietary_restriction' => ['required', 'string', 'in:Veg,Non-veg,Jain'],
            'other_guests' => ['nullable', 'array', 'max:20'],
            'other_guests.*.guest_type' => ['required', 'string', 'in:rotaract,non_rotarian'],
            'other_guests.*.full_name' => array_merge(['required', 'string', 'min:2', 'max:80'], $nameRule, $noXss),
            'other_guests.*.call_name' => array_merge(['required', 'string', 'min:2', 'max:40'], $nameRule, $noXss),
            'other_guests.*.club' => array_merge(['required_if:other_guests.*.guest_type,rotaract', 'nullable', 'string', 'min:3', 'max:100'], $orgRule, $noXss),
            'other_guests.*.whatsapp' => array_merge(['required'], $phoneRule),
            'other_guests.*.dietary_restriction' => ['required', 'string', 'in:Veg,Non-veg,Jain'],
        ], [
            'spouse.full_name.required_if' => 'Spouse Name is required.',
            'spouse.full_name.min' => 'Spouse Name must be at least 2 characters.',
            'spouse.full_name.max' => 'Spouse Name must not exceed 80 characters.',
            'spouse.full_name.regex' => 'Spouse Name can contain only letters, spaces and dots.',
            'spouse.full_name.not_regex' => 'Invalid characters are not allowed.',
            'spouse.call_name.required_if' => 'Spouse Call Name is required.',
            'spouse.call_name.min' => 'Spouse Call Name must be at least 2 characters.',
            'spouse.call_name.max' => 'Spouse Call Name must not exceed 40 characters.',
            'spouse.call_name.regex' => 'Spouse Call Name can contain only letters, spaces and dots.',
            'spouse.call_name.not_regex' => 'Invalid characters are not allowed.',
            'spouse.club.required' => 'Spouse Club is required.',
            'spouse.club.min' => 'Spouse Club must be at least 3 characters.',
            'spouse.club.max' => 'Spouse Club must not exceed 100 characters.',
            'spouse.club.regex' => 'Spouse Club contains invalid symbols.',
            'spouse.club.not_regex' => 'Invalid characters are not allowed.',
            'spouse.designation_2027_28.required' => 'Spouse Designation is required.',
            'spouse.designation_2027_28.min' => 'Spouse Designation must be at least 2 characters.',
            'spouse.designation_2027_28.max' => 'Spouse Designation must not exceed 60 characters.',
            'spouse.designation_2027_28.regex' => 'Spouse Designation contains invalid symbols.',
            'spouse.designation_2027_28.not_regex' => 'Invalid characters are not allowed.',
            'spouse.whatsapp.required_if' => 'Spouse WhatsApp is required.',
            'spouse.whatsapp.regex' => 'Enter a valid 10-digit mobile number.',
            'spouse.alternate_contact.regex' => 'Enter a valid 10-digit mobile number.',
            'spouse.alternate_contact.different' => 'Alternate contact must be different from WhatsApp number.',
            'spouse.dietary_restriction.required_if' => 'Please select one option.',
            'children.max' => 'You can add up to 2 children.',
            'children.*.full_name.required' => 'Child Name is required.',
            'children.*.full_name.min' => 'Child Name must be at least 2 characters.',
            'children.*.full_name.max' => 'Child Name must not exceed 60 characters.',
            'children.*.full_name.regex' => 'Child Name can contain only letters, spaces and dots.',
            'children.*.full_name.not_regex' => 'Invalid characters are not allowed.',
            'children.*.date_of_birth.required' => 'Date of birth is required.',
            'children.*.date_of_birth.date_format' => 'Enter a valid date of birth (DD/MM/YYYY).',
            'children.*.date_of_birth.after_or_equal' => 'Enter a valid date of birth (DD/MM/YYYY).',
            'children.*.date_of_birth.before_or_equal' => 'Date of birth cannot be in the future.',
            'children.*.dietary_restriction.required' => 'Please select one option.',
        ]);

        $crossErrors = [];
        if ($hasSpouse) {
            if (Cloud9Validation::isDegenerateName($validated['spouse']['full_name'])) {
                $crossErrors['spouse.full_name'] = 'Spouse Name can contain only letters, spaces and dots.';
            }
            if (Cloud9Validation::isDegenerateName($validated['spouse']['call_name'])) {
                $crossErrors['spouse.call_name'] = 'Spouse Call Name can contain only letters, spaces and dots.';
            }
            if (mb_strtolower($validated['spouse']['full_name']) === mb_strtolower($request->user()->name)) {
                $crossErrors['spouse.full_name'] = 'Spouse Name must not be the same as your Full Name.';
            }
        }

        foreach ($validated['children'] ?? [] as $idx => $child) {
            if (Cloud9Validation::isDegenerateName($child['full_name'])) {
                $crossErrors["children.{$idx}.full_name"] = 'Child Name can contain only letters, spaces and dots.';
            }
            if (Cloud9Validation::ageOnCutoff($child['date_of_birth']) > 12) {
                $crossErrors["children.{$idx}.date_of_birth"] = 'Children above 12 must register as Rotarian.';
            }
        }

        if ($crossErrors !== []) {
            throw ValidationException::withMessages($crossErrors);
        }

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);
        $this->ensureNoActivePayment($registration);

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

        foreach ($validated['other_guests'] ?? [] as $guest) {
            $isRotaract = $guest['guest_type'] === 'rotaract';
            $registration->guests()->create([
                'guest_type' => $guest['guest_type'],
                'full_name' => $guest['full_name'],
                'call_name' => $guest['call_name'],
                'club' => $isRotaract ? ($guest['club'] ?? null) : null,
                'whatsapp' => $guest['whatsapp'],
                'is_rotarian' => $isRotaract,
                'relationship' => $isRotaract ? 'Rotaract Member' : 'Non-Rotarian Guest',
                'is_adult' => true,
                'dietary_restriction' => $guest['dietary_restriction'] ?? 'Veg',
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
        $dbTiers = RegistrationPricingTier::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();
        $types = $dbTiers->isNotEmpty()
            ? $dbTiers->map(fn (RegistrationPricingTier $tier) => $tier->toCloud9Array())->keyBy('key')
            : collect(config('cloud9.registration_types'))->keyBy('key');

        $validated = $request->validate([
            'pricing_phase' => ['required', 'string', 'in:'.implode(',', $phases)],
            'registration_type' => ['required', 'string', 'in:'.$types->keys()->implode(',')],
        ]);

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);
        $this->ensureNoActivePayment($registration);

        $phase = $validated['pricing_phase'];
        $typeKey = $validated['registration_type'];

        $appliedDiscount = $registration->discount_code_id
            ? DiscountCode::find($registration->discount_code_id)
            : null;
        if ($appliedDiscount && $appliedDiscount->discount_type === DiscountCode::TYPE_PHASE_OVERRIDE && $appliedDiscount->target_phase) {
            $phase = $appliedDiscount->target_phase;
        }

        $selectedType = $types->get($typeKey);
        $primaryFee = (float) ($selectedType['prices'][$phase] ?? 0);

        $child5To12Fee = (float) ($types->get('child_5_12')['prices'][$phase] ?? 0);
        $rotarianFee = (float) ($types->get('rotarian')['prices'][$phase] ?? 0);
        $rotaractorFee = (float) ($types->get('rotaractor')['prices'][$phase] ?? 0);
        $nonRotarianGuestFee = (float) ($types->get('non_rotarian_guest')['prices'][$phase] ?? 0);
        $childrenTotal = 0.0;
        $otherGuestsTotal = 0.0;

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

        foreach ($registration->guests()->whereIn('guest_type', ['rotaract', 'non_rotarian'])->get() as $guest) {
            $guestFee = $guest->guest_type === 'rotaract' ? $rotaractorFee : $nonRotarianGuestFee;
            $guest->update(['fee' => $guestFee]);
            $otherGuestsTotal += $guestFee;
        }

        $registration->update([
            'currency' => 'INR',
            'pricing_phase' => $phase,
            'registration_type' => $typeKey,
            'base_fee' => $primaryFee,
            'registration_charge' => $primaryFee + $childrenTotal + $otherGuestsTotal,
            'current_step' => max($registration->current_step, 4),
        ]);

        $this->refreshFlatOrPercentDiscount($registration->refresh());
        $registration->recalculateTotal();

        return redirect()
            ->route('registration.index', ['step' => 4])
            ->with('status', 'Registration pricing selected.');
    }

    /**
     * Step 3: Apply a promo / discount code (supports phase override like Goa Launch / Early Bird).
     */
    public function applyDiscount(Request $request): RedirectResponse
    {
        $request->merge([
            'code' => DiscountCode::normalize((string) $request->input('code')),
        ]);

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:50'],
            'registration_type' => ['nullable', 'string', 'max:60'],
        ], [
            'code.required' => 'Please enter a discount code.',
        ]);

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);
        $this->ensureNoActivePayment($registration);

        $discount = DiscountCode::where('code', $validated['code'])->first();

        if (! $discount) {
            throw ValidationException::withMessages([
                'code' => 'Invalid discount code. Please check and try again.',
            ]);
        }

        if (! $discount->isValidNow()) {
            throw ValidationException::withMessages([
                'code' => 'This discount code is inactive or expired.',
            ]);
        }

        $isSameCode = (int) $registration->discount_code_id === (int) $discount->id;

        if (! $isSameCode && ! $discount->hasUsesRemaining()) {
            throw ValidationException::withMessages([
                'code' => 'This discount code has reached its maximum usage limit.',
            ]);
        }

        // Release previously applied code count if switching codes
        if ($registration->discount_code_id && ! $isSameCode) {
            $oldDiscount = DiscountCode::find($registration->discount_code_id);
            if ($oldDiscount && $oldDiscount->used_count > 0) {
                $oldDiscount->decrement('used_count');
            }
        }

        if (! $isSameCode) {
            $discount->increment('used_count');
        }

        $updates = [
            'discount_code_id' => $discount->id,
            'discount_code' => $discount->code,
            'discount_amount' => 0.0,
        ];

        $message = "Discount code {$discount->code} applied successfully!";

        if ($discount->discount_type === DiscountCode::TYPE_PHASE_OVERRIDE && $discount->target_phase) {
            $phase = $discount->target_phase;
            $typeKey = $validated['registration_type'] ?: ($registration->registration_type ?: 'rotarian');

            $dbTiers = RegistrationPricingTier::where('is_active', true)->orderBy('sort_order')->get();
            $types = $dbTiers->isNotEmpty()
                ? $dbTiers->map(fn (RegistrationPricingTier $tier) => $tier->toCloud9Array())->keyBy('key')
                : collect(config('cloud9.registration_types'))->keyBy('key');

            $selectedType = $types->get($typeKey) ?: $types->first();
            $primaryFee = (float) ($selectedType['prices'][$phase] ?? 0);
            $child5To12Fee = (float) ($types->get('child_5_12')['prices'][$phase] ?? 0);
            $rotarianFee = (float) ($types->get('rotarian')['prices'][$phase] ?? 0);
            $rotaractorFee = (float) ($types->get('rotaractor')['prices'][$phase] ?? 0);
            $nonRotarianGuestFee = (float) ($types->get('non_rotarian_guest')['prices'][$phase] ?? 0);

            $childrenTotal = 0.0;
            $otherGuestsTotal = 0.0;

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

            foreach ($registration->guests()->whereIn('guest_type', ['rotaract', 'non_rotarian'])->get() as $guest) {
                $guestFee = $guest->guest_type === 'rotaract' ? $rotaractorFee : $nonRotarianGuestFee;
                $guest->update(['fee' => $guestFee]);
                $otherGuestsTotal += $guestFee;
            }

            $updates['pricing_phase'] = $phase;
            $updates['registration_type'] = $selectedType['key'] ?? $typeKey;
            $updates['base_fee'] = $primaryFee;
            $updates['registration_charge'] = $primaryFee + $childrenTotal + $otherGuestsTotal;

            $phaseLabel = $discount->phaseLabel();
            $message = "Code {$discount->code} applied! {$phaseLabel} rates are now active.";
        }

        $registration->update($updates);
        $this->refreshFlatOrPercentDiscount($registration->refresh());
        $registration->recalculateTotal();

        return redirect()
            ->route('registration.index', ['step' => 3])
            ->with('status', $message);
    }

    /**
     * Step 3: Remove any applied discount code from the registration.
     */
    public function removeDiscount(Request $request): RedirectResponse
    {
        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);
        $this->ensureNoActivePayment($registration);

        if ($registration->discount_code_id) {
            $oldDiscount = DiscountCode::find($registration->discount_code_id);
            if ($oldDiscount && $oldDiscount->used_count > 0) {
                $oldDiscount->decrement('used_count');
            }
        }

        $registration->update([
            'discount_code_id' => null,
            'discount_code' => null,
            'discount_amount' => 0.0,
        ]);

        $registration->recalculateTotal();

        return redirect()
            ->route('registration.index', ['step' => 3])
            ->with('status', 'Discount code removed.');
    }

    private function refreshFlatOrPercentDiscount(Registration $registration): void
    {
        if (! $registration->discount_code_id) {
            return;
        }

        $discount = DiscountCode::find($registration->discount_code_id);
        if (! $discount || $discount->discount_type === DiscountCode::TYPE_PHASE_OVERRIDE) {
            $registration->update(['discount_amount' => 0.0]);

            return;
        }

        $base = (float) $registration->registration_charge;
        $amount = 0.0;

        if ($discount->discount_type === DiscountCode::TYPE_FLAT) {
            $amount = min($base, max(0.0, (float) $discount->discount_value));
        } elseif ($discount->discount_type === DiscountCode::TYPE_PERCENT) {
            $pct = min(100.0, max(0.0, (float) $discount->discount_value));
            $amount = round($base * ($pct / 100), 2);
        }

        $registration->update(['discount_amount' => $amount]);
    }

    /**
     * Step 4: Save Optional Hotel Selection.
     */
    public function saveHotel(Request $request): RedirectResponse
    {
        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);
        $this->ensureNoActivePayment($registration);

        if (! config('conference.hotel_booking_enabled', false)) {
            $validated = $request->validate([
                'hotel_booking_requested' => ['nullable', 'boolean'],
                'hotel_booking_notes' => ['nullable', 'string', 'max:500'],
            ]);

            $requested = (bool) ($validated['hotel_booking_requested'] ?? false);

            $registration->update([
                'hotel_option' => null,
                'hotel_rooms' => 0,
                'hotel_amount' => 0.0,
                'hotel_booking_requested' => $requested,
                'hotel_booking_notes' => $requested
                    ? (trim((string) ($validated['hotel_booking_notes'] ?? '')) ?: null)
                    : null,
                'current_step' => max($registration->current_step, 5),
            ]);

            $registration->recalculateTotal();

            return redirect()
                ->route('registration.index', ['step' => 5])
                ->with(
                    'status',
                    $requested
                        ? 'Hotel booking request saved. Our team will contact you with options.'
                        : 'Accommodation preference saved. Proceed to complete your payment.'
                );
        }

        $hotels = Hotel::where('is_active', true)->get()->keyBy('key');
        $maxRooms = (int) config('cloud9.max_rooms', 5);

        $validated = $request->validate([
            'hotel_option' => ['nullable', 'string', 'in:'.$hotels->keys()->implode(',')],
            'hotel_rooms' => ['required_with:hotel_option', 'nullable', 'integer', 'min:0', 'max:'.$maxRooms],
        ], [
            'hotel_rooms.required_with' => "Enter a number of rooms between 1 and {$maxRooms}.",
            'hotel_rooms.min' => "Enter a number of rooms between 1 and {$maxRooms}.",
            'hotel_rooms.max' => "Enter a number of rooms between 1 and {$maxRooms}.",
            'hotel_rooms.integer' => "Enter a number of rooms between 1 and {$maxRooms}.",
        ]);

        $hotelKey = $validated['hotel_option'] ?? null;
        $rooms = (int) ($validated['hotel_rooms'] ?? 0);

        if ($hotelKey) {
            if (in_array($registration->registration_type, ['child_5_12', 'child_up_to_5'], true)) {
                throw ValidationException::withMessages([
                    'hotel_option' => 'Hotel booking is not allowed for a standalone child registration.',
                ]);
            }

            if ($rooms < 1 || $rooms > $maxRooms) {
                throw ValidationException::withMessages([
                    'hotel_rooms' => "Enter a number of rooms between 1 and {$maxRooms}.",
                ]);
            }

            $hotel = $hotels->get($hotelKey);
            $hotelAmount = (float) $hotel->total_per_room * $rooms;
        } else {
            if ($rooms > 0) {
                throw ValidationException::withMessages([
                    'hotel_option' => 'Please select a hotel or set rooms to 0.',
                ]);
            }
            $rooms = 0;
            $hotelAmount = 0.0;
        }

        $registration->update([
            'hotel_option' => $hotelKey,
            'hotel_rooms' => $rooms,
            'hotel_amount' => $hotelAmount,
            'current_step' => max($registration->current_step, 5),
        ]);

        $registration->recalculateTotal();

        return redirect()
            ->route('registration.index', ['step' => 5])
            ->with('status', 'Hotel selection saved. Proceed to complete your payment.');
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
        $this->ensureNoActivePayment($registration);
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
        $this->ensureNoActivePayment($registration);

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
        $this->ensureNoActivePayment($registration);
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

        if ($validated['payment_option'] === 'pay_now') {
            throw ValidationException::withMessages([
                'payment_option' => 'Online payment is not currently available. Please choose Pay Later.',
            ]);
        }

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);
        $registration->recalculateTotal();
        $registration->refresh();

        $isPayNow = $validated['payment_option'] === 'pay_now';
        $registrationCode = $isPayNow
            ? ($registration->registration_code ?? 'RC-2028-'.str_pad((string) $registration->id, 4, '0', STR_PAD_LEFT))
            : $registration->registration_code;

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

        if ($isPayNow) {
            app(\App\Services\PassService::class)->issueForRegistration($registration->refresh());
        }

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

        if ($registration->status === 'review_required') {
            return redirect()
                ->route('registration.index', ['step' => 5])
                ->with('status', 'Payment was received, but your registration is under review. The confirmation PDF will be available after review.');
        }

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
     * Prevent pricing/hotel/discount changes while a payment attempt is actively in progress.
     *
     * @throws ValidationException
     */
    private function ensureNoActivePayment(Registration $registration): void
    {
        $hasActivePayment = Payment::where('registration_id', $registration->id)
            ->whereIn('status', ['initiated', 'pending'])
            ->whereNotNull('merchant_txn_id')
            ->exists();

        if ($hasActivePayment) {
            throw ValidationException::withMessages([
                'payment' => 'A payment attempt is still in progress. Verify its status before changing registration details.',
            ]);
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
