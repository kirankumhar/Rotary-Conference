<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ConferenceSession;
use App\Models\RegistrationPricingTier;
use App\Models\RegistrationSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PricingController extends Controller
{
    /**
     * Display the registration pricing and conference sessions management page.
     */
    public function index(): Response
    {
        return Inertia::render('Admin/Pricing/Index', [
            'settings' => RegistrationSetting::current(),
            'sessions' => ConferenceSession::orderBy('starts_at')->orderBy('id')->get(),
            'pricingTiers' => RegistrationPricingTier::orderBy('sort_order')->orderBy('id')->get(),
            'phases' => config('cloud9.phases', []),
            'status' => session('status'),
        ]);
    }

    /**
     * Store a new Cloud 9 registration pricing tier.
     */
    public function storeTier(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'label' => ['required', 'string', 'max:120'],
            'goa_launch_price' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'early_bird_price' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'regular_price' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'last_call_price' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'is_active' => ['boolean'],
        ]);

        $baseKey = Str::slug($validated['label'], '_');
        $baseKey = substr($baseKey ?: 'tier', 0, 50);
        $key = $baseKey;
        $counter = 1;
        while (RegistrationPricingTier::where('key', $key)->exists()) {
            $key = substr($baseKey, 0, 45).'_'.$counter;
            $counter++;
        }

        RegistrationPricingTier::create([
            'key' => $key,
            'label' => $validated['label'],
            'goa_launch_price' => round((float) $validated['goa_launch_price'], 2),
            'early_bird_price' => round((float) $validated['early_bird_price'], 2),
            'regular_price' => round((float) $validated['regular_price'], 2),
            'last_call_price' => round((float) $validated['last_call_price'], 2),
            'sort_order' => (int) RegistrationPricingTier::max('sort_order') + 1,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return redirect()
            ->route('admin.pricing.index')
            ->with('status', 'Cloud 9 pricing category added.');
    }

    /**
     * Update an existing Cloud 9 registration pricing tier.
     */
    public function updateTier(Request $request, RegistrationPricingTier $tier): RedirectResponse
    {
        $validated = $request->validate([
            'label' => ['required', 'string', 'max:120'],
            'goa_launch_price' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'early_bird_price' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'regular_price' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'last_call_price' => ['required', 'numeric', 'min:0', 'max:9999999.99'],
            'is_active' => ['boolean'],
        ]);

        $tier->update([
            'label' => $validated['label'],
            'goa_launch_price' => round((float) $validated['goa_launch_price'], 2),
            'early_bird_price' => round((float) $validated['early_bird_price'], 2),
            'regular_price' => round((float) $validated['regular_price'], 2),
            'last_call_price' => round((float) $validated['last_call_price'], 2),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return redirect()
            ->route('admin.pricing.index')
            ->with('status', "\"{$tier->label}\" pricing updated.");
    }

    /**
     * Update global delegate base fee, guest fee, and default currency.
     */
    public function updateSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'base_fee' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'guest_fee' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'currency' => ['required', 'string', 'in:USD,INR,EUR,GBP,AUD,CAD,SGD'],
        ]);

        $settings = RegistrationSetting::current();
        $settings->update([
            'base_fee' => round((float) $validated['base_fee'], 2),
            'guest_fee' => round((float) $validated['guest_fee'], 2),
            'currency' => strtoupper($validated['currency']),
        ]);

        return redirect()
            ->route('admin.pricing.index')
            ->with('status', 'Registration pricing updated successfully.');
    }

    /**
     * Create a new optional conference session.
     */
    public function storeSession(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after_or_equal:starts_at'],
            'price' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'capacity' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'is_sold_out' => ['boolean'],
            'is_active' => ['boolean'],
        ]);

        $settings = RegistrationSetting::current();

        ConferenceSession::create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'starts_at' => $validated['starts_at'],
            'ends_at' => $validated['ends_at'],
            'price' => round((float) $validated['price'], 2),
            'currency' => $settings->currency,
            'capacity' => $validated['capacity'] ?? null,
            'is_sold_out' => (bool) ($validated['is_sold_out'] ?? false),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return redirect()
            ->route('admin.pricing.index')
            ->with('status', 'Conference session created.');
    }

    /**
     * Update an existing conference session's price, capacity, or status.
     */
    public function updateSession(Request $request, ConferenceSession $session): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after_or_equal:starts_at'],
            'price' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'capacity' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'is_sold_out' => ['boolean'],
            'is_active' => ['boolean'],
        ]);

        $session->update([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'starts_at' => $validated['starts_at'],
            'ends_at' => $validated['ends_at'],
            'price' => round((float) $validated['price'], 2),
            'capacity' => $validated['capacity'] ?? null,
            'is_sold_out' => (bool) ($validated['is_sold_out'] ?? false),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return redirect()
            ->route('admin.pricing.index')
            ->with('status', 'Session pricing updated.');
    }
}
