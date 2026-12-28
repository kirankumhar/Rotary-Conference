import InputError from '@/Components/InputError';
import { ageOnCutoff, formatInr, formatInrAmount } from '@/Utils/cloud9Validation';
import { router, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';

export default function StepPricing({ registration, cloud9, isLight = true, onGoToStep }) {
    const phases = cloud9?.phases || [];
    const types = cloud9?.registration_types || [];
    const guests = registration.guests || [];
    const hasSpouse = guests.some((g) => g.guest_type === 'spouse' || g.relationship === 'Spouse');
    const children = guests.filter((g) => g.guest_type === 'child' || g.relationship === 'Child');
    const otherGuests = guests.filter(
        (g) => g.guest_type === 'rotaract' || g.guest_type === 'non_rotarian',
    );

    const defaultRegType =
        registration.participant_type === 'non_rotarian' && !hasSpouse
            ? 'non_rotarian_guest'
            : hasSpouse
              ? 'rotarian_spouse'
              : 'rotarian';

    const { data, post, processing, errors } = useForm({
        pricing_phase: registration.pricing_phase || 'goa_launch',
        registration_type: defaultRegType,
    });

    const discountForm = useForm({
        code: '',
        registration_type: defaultRegType,
    });
    const [removingDiscount, setRemovingDiscount] = useState(false);

    const appliedCode = registration.discount_code || null;
    const discountAmount = Number(registration.discount_amount || 0);

    const handleApplyDiscount = () => {
        if (!discountForm.data.code.trim()) return;
        discountForm.post(route('registration.discount.apply'), {
            preserveScroll: true,
            onSuccess: () => discountForm.setData('code', ''),
        });
    };

    const handleRemoveDiscount = () => {
        setRemovingDiscount(true);
        router.delete(route('registration.discount.remove'), {
            preserveScroll: true,
            onFinish: () => setRemovingDiscount(false),
        });
    };

    const selectedTypeObj = useMemo(
        () => types.find((t) => t.key === data.registration_type) || types[0],
        [types, data.registration_type],
    );

    const primaryFee = Number(selectedTypeObj?.prices?.[data.pricing_phase] ?? 0);

    const child5To12Fee = Number(
        types.find((t) => t.key === 'child_5_12')?.prices?.[data.pricing_phase] ?? 0,
    );
    const rotarianFee = Number(
        types.find((t) => t.key === 'rotarian')?.prices?.[data.pricing_phase] ?? 0,
    );
    const rotaractorFee = Number(
        types.find((t) => t.key === 'rotaractor')?.prices?.[data.pricing_phase] ?? 0,
    );
    const nonRotarianGuestFee = Number(
        types.find((t) => t.key === 'non_rotarian_guest')?.prices?.[data.pricing_phase] ?? 0,
    );

    const childrenBreakdown = useMemo(() => {
        return children.map((child) => {
            const age = ageOnCutoff(child.date_of_birth);
            let fee = 0;
            let category = 'Up to 5 (Free)';
            if (age !== null && age > 12) {
                fee = rotarianFee;
                category = 'Above 12 (Rotarian fee)';
            } else if (age !== null && age >= 5) {
                fee = child5To12Fee;
                category = '5 to 12 (Child fee)';
            }
            return {
                name: child.full_name,
                category,
                fee,
            };
        });
    }, [children, child5To12Fee, rotarianFee]);

    const otherGuestsBreakdown = useMemo(() => {
        return otherGuests.map((guest) => {
            const isRotaract = guest.guest_type === 'rotaract';
            return {
                name: guest.full_name,
                label: isRotaract ? 'Rotaractor' : 'Non-Rotarian Guest',
                fee: isRotaract ? rotaractorFee : nonRotarianGuestFee,
            };
        });
    }, [otherGuests, rotaractorFee, nonRotarianGuestFee]);

    const childrenTotal = childrenBreakdown.reduce((sum, item) => sum + item.fee, 0);
    const otherGuestsTotal = otherGuestsBreakdown.reduce((sum, item) => sum + item.fee, 0);
    const totalRegistrationCharge = primaryFee + childrenTotal + otherGuestsTotal;

    const activeTypeKeys = useMemo(() => {
        const keys = new Set([data.registration_type]);
        children.forEach((child) => {
            const age = ageOnCutoff(child.date_of_birth);
            if (age !== null && age > 12) {
                keys.add('rotarian');
            } else if (age !== null && age >= 5) {
                keys.add('child_5_12');
            } else {
                keys.add('child_up_to_5');
            }
        });
        guests.forEach((g) => {
            if (g.guest_type === 'rotaract') keys.add('rotaractor');
            if (g.guest_type === 'non_rotarian') keys.add('non_rotarian_guest');
        });
        return keys;
    }, [data.registration_type, children, guests]);

    const submit = (e) => {
        e.preventDefault();
        post(route('registration.pricing'));
    };

    return (
        <form onSubmit={submit} className="space-y-5">
            <div>
                <div className={`text-[11px] font-bold uppercase tracking-[0.12em] ${isLight ? 'text-[#9333ea]' : 'text-[#f472b6]'}`}>
                    Step 3 of 4
                </div>
                <h2 className="mt-1.5 text-[22px] font-bold tracking-tight">
                    Pricing summary
                </h2>
                <p className={`mt-1 text-sm ${isLight ? 'text-[#6b6f93]' : 'text-[#a4abd0]'}`}>
                    Your registration phase and category are automatically calculated from your
                    details.
                </p>
            </div>

            {/* Active Phase Indicator */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {phases.map((phase) => {
                    const active = data.pricing_phase === phase.key;
                    return (
                        <div
                            key={phase.key}
                            className={`relative rounded-xl border p-3.5 text-left transition ${
                                active
                                    ? isLight
                                        ? 'border-[#9333ea] bg-gradient-to-br from-fuchsia-50 to-purple-50 shadow-sm ring-2 ring-[#9333ea]/20'
                                        : 'border-[#ec4899]/75 bg-gradient-to-br from-[#2e1065]/75 via-[#581c87]/45 to-[#831843]/40 shadow-[0_8px_24px_rgba(192,38,211,0.22)] ring-1 ring-[#ec4899]/30'
                                    : isLight
                                      ? 'border-slate-200 bg-white opacity-70'
                                      : 'border-white/10 bg-[#14141c]'
                            }`}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <p
                                    className={`text-xs font-extrabold uppercase tracking-wide ${
                                        active
                                            ? isLight
                                                ? 'text-[#9333ea]'
                                                : 'text-[#f9a8d4]'
                                            : isLight
                                              ? 'text-[#1c1548]'
                                              : 'text-white/60'
                                    }`}
                                >
                                    {phase.label}
                                </p>
                                {active && (
                                    <span
                                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none ${
                                            isLight
                                                ? 'bg-gradient-to-r from-[#9333ea] to-[#ec4899] text-white'
                                                : 'bg-[#ec4899]/25 text-[#f9a8d4] ring-1 ring-[#f472b6]/40'
                                        }`}
                                    >
                                        Active
                                    </span>
                                )}
                            </div>
                            <p
                                className={`mt-1 text-[11px] ${
                                    active
                                        ? isLight
                                            ? 'text-slate-600'
                                            : 'text-white/80'
                                        : isLight
                                          ? 'text-slate-500'
                                          : 'text-white/40'
                                }`}
                            >
                                {phase.subtitle}
                            </p>
                        </div>
                    );
                })}
            </div>
            <InputError message={errors.pricing_phase} />

            {/* Pricing Matrix Table matching PDF Page 1 */}
            <div
                className={`overflow-x-auto rounded-2xl border shadow-sm ${
                    isLight
                        ? 'border-slate-200 bg-white'
                        : 'border-white/10 bg-[#12121a]'
                }`}
            >
                <table
                    className={`min-w-full divide-y text-left text-xs ${
                        isLight ? 'divide-slate-200' : 'divide-white/[0.07]'
                    }`}
                >
                    <thead>
                        <tr
                            className={
                                isLight
                                    ? 'bg-[#1e1640] text-white'
                                    : 'bg-[#181722] text-white/90'
                            }
                        >
                            <th className="px-4 py-3 font-bold uppercase tracking-wider">
                                Registration Type
                            </th>
                            {phases.map((phase) => {
                                const isSelectedPhase = data.pricing_phase === phase.key;
                                return (
                                    <th
                                        key={phase.key}
                                        className={`px-3 py-3 text-center transition ${
                                            isSelectedPhase
                                                ? 'bg-gradient-to-b from-[#9333ea] to-[#ec4899] text-white'
                                                : ''
                                        }`}
                                    >
                                        <div className="font-extrabold uppercase">
                                            {phase.label}
                                        </div>
                                        <div className="mt-0.5 text-[10px] font-medium opacity-90">
                                            {phase.subtitle}
                                        </div>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody
                        className={`divide-y ${
                            isLight
                                ? 'divide-slate-200 bg-white'
                                : 'divide-white/[0.07] bg-[#12121a]'
                        }`}
                    >
                        {types.map((type) => {
                            const selected = activeTypeKeys.has(type.key);
                            return (
                                <tr
                                    key={type.key}
                                    className={`transition ${
                                        selected
                                            ? isLight
                                                ? 'bg-fuchsia-50/70'
                                                : 'bg-fuchsia-500/10'
                                            : ''
                                    }`}
                                >
                                    <td
                                        className={`px-4 py-3 font-semibold ${
                                            isLight ? 'text-slate-900' : 'text-white/90'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <span
                                                className={`inline-flex h-4 w-4 items-center justify-center rounded-full border text-[10px] ${
                                                    selected
                                                        ? 'border-transparent bg-gradient-to-br from-[#9333ea] to-[#ec4899] text-white'
                                                        : isLight
                                                          ? 'border-slate-300 bg-white'
                                                          : 'border-white/25 bg-white/5'
                                                }`}
                                            >
                                                {selected ? '✓' : ''}
                                            </span>
                                            <span>{type.label}</span>
                                        </div>
                                    </td>
                                    {phases.map((phase) => {
                                        const isSelectedCell =
                                            selected && data.pricing_phase === phase.key;
                                        return (
                                            <td
                                                key={phase.key}
                                                className={`px-3 py-3 text-center font-semibold ${
                                                    isSelectedCell
                                                        ? isLight
                                                            ? 'bg-fuchsia-100/90 font-extrabold text-[#1c1548]'
                                                            : 'bg-fuchsia-500/20 font-extrabold text-[#f9a8d4]'
                                                        : data.pricing_phase === phase.key
                                                          ? isLight
                                                              ? 'bg-fuchsia-50/40 text-slate-900'
                                                              : 'bg-fuchsia-500/[0.08] text-white/90'
                                                          : isLight
                                                            ? 'text-slate-700'
                                                            : 'text-white/55'
                                                }`}
                                            >
                                                {formatInr(type.prices[phase.key])}
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <InputError message={errors.registration_type} />

            <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-[#a4abd0]'}`}>
                <span className="font-bold text-[#d946ef]">◆</span> Rotarian + Spouse applies to a
                Rotarian with a non-Rotarian spouse, or a couple who are both Rotarians.
            </p>

            {/* Charge Breakdown */}
            <div
                className={`rounded-2xl border p-4 ${
                    isLight
                        ? 'border-[#1c1548]/15 bg-[#1c1548]/[0.03]'
                        : 'border-white/15 bg-white/[0.05]'
                }`}
            >
                <div
                    className={`flex items-center justify-between text-xs ${
                        isLight ? 'text-slate-700' : 'text-[#cbd5f5]'
                    }`}
                >
                    <span>
                        Registration Category:{' '}
                        <strong className={isLight ? 'text-[#1c1548]' : 'text-white'}>
                            {selectedTypeObj?.label}
                        </strong>
                    </span>
                    <span className={`font-bold ${isLight ? 'text-[#1c1548]' : 'text-white'}`}>
                        {formatInr(primaryFee)}
                    </span>
                </div>

                {childrenBreakdown.length > 0 && (
                    <div
                        className={`mt-2 space-y-1 border-t pt-2 ${
                            isLight ? 'border-slate-200/80' : 'border-white/10'
                        }`}
                    >
                        {childrenBreakdown.map((c, idx) => (
                            <div
                                key={idx}
                                className={`flex items-center justify-between text-xs ${
                                    isLight ? 'text-slate-600' : 'text-[#a4abd0]'
                                }`}
                            >
                                <span>
                                    Child: {c.name} ({c.category})
                                </span>
                                <span
                                    className={`font-semibold ${
                                        isLight ? 'text-slate-800' : 'text-[#eef2ff]'
                                    }`}
                                >
                                    {formatInr(c.fee)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {otherGuestsBreakdown.length > 0 && (
                    <div
                        className={`mt-2 space-y-1 border-t pt-2 ${
                            isLight ? 'border-slate-200/80' : 'border-white/10'
                        }`}
                    >
                        {otherGuestsBreakdown.map((g, idx) => (
                            <div
                                key={idx}
                                className={`flex items-center justify-between text-xs ${
                                    isLight ? 'text-slate-600' : 'text-[#a4abd0]'
                                }`}
                            >
                                <span>
                                    {g.label}: {g.name}
                                </span>
                                <span
                                    className={`font-semibold ${
                                        isLight ? 'text-slate-800' : 'text-[#eef2ff]'
                                    }`}
                                >
                                    {formatInr(g.fee)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                <div
                    className={`mt-2.5 flex items-center justify-between border-t pt-2.5 text-sm font-extrabold ${
                        isLight
                            ? 'border-slate-200 text-[#1c1548]'
                            : 'border-white/15 text-white'
                    }`}
                >
                    <span>Total Registration Charges</span>
                    <span>
                        {formatInrAmount(
                            Math.max(0, totalRegistrationCharge - discountAmount),
                        )}
                    </span>
                </div>
            </div>

            {/* Discount / Promo Code Box */}
            <div
                className={`rounded-2xl border p-4 ${
                    isLight
                        ? 'border-indigo-200/80 bg-indigo-50/50'
                        : 'border-white/15 bg-white/[0.05]'
                }`}
            >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span
                        className={`text-xs font-bold uppercase tracking-wider ${
                            isLight ? 'text-[#4c1d95]' : 'text-[#f2bd48]'
                        }`}
                    >
                        Have a Discount / Promo Code?
                    </span>
                    {appliedCode && (
                        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                            Applied: {appliedCode}
                        </span>
                    )}
                </div>

                {appliedCode ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p
                            className={`text-xs font-medium ${
                                isLight ? 'text-emerald-800' : 'text-emerald-200'
                            }`}
                        >
                            Code <strong>{appliedCode}</strong> is active on your registration
                            {discountAmount > 0
                                ? ` (−${formatInr(discountAmount)} discount).`
                                : ' — special phase rates unlocked.'}
                        </p>
                        <button
                            type="button"
                            disabled={removingDiscount}
                            onClick={handleRemoveDiscount}
                            className="rounded-lg border border-rose-300/60 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-500/20 disabled:opacity-50"
                        >
                            {removingDiscount ? 'Removing...' : 'Remove'}
                        </button>
                    </div>
                ) : (
                    <div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={discountForm.data.code}
                                onChange={(e) => {
                                    discountForm.setData(
                                        'code',
                                        e.target.value.toUpperCase(),
                                    );
                                    discountForm.clearErrors('code');
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleApplyDiscount();
                                    }
                                }}
                                placeholder="Enter code (e.g. GOA2028)"
                                className={`h-10 flex-1 rounded-xl border px-3 text-xs font-semibold uppercase tracking-wider transition focus:outline-none focus:ring-4 ${
                                    isLight
                                        ? 'border-slate-200 bg-white text-slate-900 placeholder-slate-400 focus:border-[#4c46e5] focus:ring-[#4c46e5]/15'
                                        : 'border-white/15 bg-white/[0.08] text-white placeholder-white/45 focus:border-[#f2bd48] focus:ring-[#f2bd48]/15'
                                }`}
                            />
                            <button
                                type="button"
                                disabled={
                                    discountForm.processing ||
                                    !discountForm.data.code.trim()
                                }
                                onClick={handleApplyDiscount}
                                className="h-10 shrink-0 rounded-xl bg-gradient-to-r from-[#6d28d9] to-[#c026d3] px-4 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50"
                            >
                                {discountForm.processing ? 'Applying...' : 'Apply'}
                            </button>
                        </div>
                        <InputError
                            message={discountForm.errors.code}
                            className="mt-1.5"
                        />
                    </div>
                )}
            </div>

            <div
                className={`flex flex-wrap items-center justify-between gap-3 border-t pt-5 ${
                    isLight ? 'border-[#786ec8]/20' : 'border-white/15'
                }`}
            >
                <button
                    type="button"
                    onClick={() => onGoToStep(2)}
                    className={`inline-flex items-center justify-center rounded-xl border px-4 py-2.5 text-[13px] font-bold transition ${
                        isLight
                            ? 'border-[#786ec8]/20 bg-white/85 text-[#14163a] hover:bg-white'
                            : 'border-white/15 bg-white/[0.07] text-[#eef2ff] hover:bg-white/15'
                    }`}
                >
                    ← Back
                </button>
                <button
                    type="submit"
                    disabled={processing}
                    className={`inline-flex items-center justify-center rounded-xl px-6 py-3 text-[13px] font-bold shadow-lg transition hover:brightness-105 disabled:opacity-50 ${
                        isLight
                            ? 'bg-gradient-to-br from-[#4c46e5] to-[#7c3aed] text-white shadow-[0_8px_22px_rgba(76,70,229,0.3)]'
                            : 'bg-gradient-to-r from-[#a855f7] via-[#d946ef] to-[#ec4899] text-white shadow-[0_8px_22px_rgba(217,70,239,0.35)]'
                    }`}
                >
                    {processing ? 'Saving...' : 'Confirm & choose hotel →'}
                </button>
            </div>
        </form>
    );
}