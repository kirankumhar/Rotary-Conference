<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DiscountCode;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DiscountCodeController extends Controller
{
    public function index(): Response
    {
        $codes = DiscountCode::latest()
            ->get()
            ->map(fn (DiscountCode $code) => [
                'id' => $code->id,
                'code' => $code->code,
                'description' => $code->description,
                'discount_type' => $code->discount_type,
                'target_phase' => $code->target_phase,
                'target_phase_label' => $code->phaseLabel(),
                'discount_value' => $code->discount_value !== null ? (float) $code->discount_value : null,
                'max_uses' => $code->max_uses,
                'used_count' => $code->used_count,
                'valid_from' => $code->valid_from?->format('Y-m-d'),
                'valid_until' => $code->valid_until?->format('Y-m-d'),
                'is_active' => $code->is_active,
            ]);

        return Inertia::render('Admin/DiscountCodes/Index', [
            'codes' => $codes,
            'phases' => config('cloud9.phases', []),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->merge([
            'code' => DiscountCode::normalize((string) $request->input('code')),
        ]);

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:50', 'alpha_dash', 'unique:discount_codes,code'],
            'description' => ['nullable', 'string', 'max:255'],
            'discount_type' => ['required', 'string', 'in:phase_override,flat,percent'],
            'target_phase' => ['required_if:discount_type,phase_override', 'nullable', 'string', 'max:40'],
            'discount_value' => ['required_if:discount_type,flat,percent', 'nullable', 'numeric', 'min:0'],
            'max_uses' => ['nullable', 'integer', 'min:1'],
            'valid_from' => ['nullable', 'date'],
            'valid_until' => ['nullable', 'date', 'after_or_equal:valid_from'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        DiscountCode::create([
            'code' => $validated['code'],
            'description' => $validated['description'] ?? null,
            'discount_type' => $validated['discount_type'],
            'target_phase' => $validated['discount_type'] === DiscountCode::TYPE_PHASE_OVERRIDE
                ? ($validated['target_phase'] ?? null)
                : null,
            'discount_value' => $validated['discount_type'] !== DiscountCode::TYPE_PHASE_OVERRIDE
                ? ($validated['discount_value'] ?? null)
                : null,
            'max_uses' => $validated['max_uses'] ?? null,
            'valid_from' => $validated['valid_from'] ?? null,
            'valid_until' => $validated['valid_until'] ?? null,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return back()->with('success', "Discount code {$validated['code']} created.");
    }

    public function update(Request $request, DiscountCode $discountCode): RedirectResponse
    {
        $validated = $request->validate([
            'description' => ['nullable', 'string', 'max:255'],
            'max_uses' => ['nullable', 'integer', 'min:1'],
            'valid_from' => ['nullable', 'date'],
            'valid_until' => ['nullable', 'date', 'after_or_equal:valid_from'],
            'is_active' => ['required', 'boolean'],
        ]);

        $discountCode->update($validated);

        return back()->with('success', "Discount code {$discountCode->code} updated.");
    }

    public function destroy(DiscountCode $discountCode): RedirectResponse
    {
        $code = $discountCode->code;
        $discountCode->delete();

        return back()->with('success', "Discount code {$code} deleted.");
    }
}
