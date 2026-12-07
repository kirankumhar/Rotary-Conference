<?php

namespace App\Http\Controllers;

use App\Mail\RegistrationFinalSubmittedMail;
use App\Models\ConferenceSession;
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
                'current_step' => 1,
                'base_fee' => $settings->base_fee,
                'total_amount' => $settings->base_fee,
                'currency' => $settings->currency,
                'payment_status' => 'unpaid',
                'status' => 'draft',
            ]
        );

        if (
            $registration->status === 'draft' &&
            $registration->payment_status === 'unpaid' &&
            ((float) $registration->base_fee !== (float) $settings->base_fee ||
                $registration->currency !== $settings->currency)
        ) {
            $registration->update([
                'base_fee' => $settings->base_fee,
                'currency' => $settings->currency,
            ]);
            $registration->recalculateTotal();
        }

        $registration->load(['guests', 'sessions', 'payments']);

        $requestedStep = (int) $request->query('step', $registration->current_step);
        $maxStep = $registration->current_step;
        $activeStep = $registration->final_submitted_at !== null
            ? 6
            : max(1, min($requestedStep, $maxStep));

        $conferenceSessions = ConferenceSession::where('is_active', true)
            ->orderBy('starts_at')
            ->get();

        return Inertia::render('Registration/Index', [
            'registration' => $registration,
            'conferenceSessions' => $conferenceSessions,
            'pricing' => [
                'base_fee' => (float) $settings->base_fee,
                'guest_fee' => (float) $settings->guest_fee,
                'currency' => $settings->currency,
            ],
            'activeStep' => $activeStep,
            'status' => session('status'),
        ]);
    }

    /**
     * Step 1: Save Personal Info.
     */
    public function savePersonalInfo(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'address_line' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:100'],
            'state' => ['required', 'string', 'max:100'],
            'postal_code' => ['required', 'string', 'max:30'],
            'country' => ['required', 'string', 'max:100'],
            'call_name' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:30'],
            'emergency_contact_name' => ['required', 'string', 'max:150'],
            'emergency_contact_phone' => ['required', 'string', 'max:30'],
            'classification' => ['required', 'string', 'max:150'],
            'dietary_restriction' => ['required', 'string', 'in:Vegetarian,Non-Vegetarian'],
            'special_needs' => ['nullable', 'string', 'max:1000'],
            'volunteer_sergeant_at_arms' => ['boolean'],
            'opt_out_personal_info_sharing' => ['boolean'],
        ]);

        $registration = $this->getUserRegistration($request);
        $this->ensureNotFinalSubmitted($registration);

        $registration->update([
            ...$validated,
            'volunteer_sergeant_at_arms' => (bool) ($validated['volunteer_sergeant_at_arms'] ?? false),
            'opt_out_personal_info_sharing' => (bool) ($validated['opt_out_personal_info_sharing'] ?? false),
            'current_step' => max($registration->current_step, 2),
        ]);

        return redirect()
            ->route('registration.index', ['step' => 2])
            ->with('status', 'Personal information saved.');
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
