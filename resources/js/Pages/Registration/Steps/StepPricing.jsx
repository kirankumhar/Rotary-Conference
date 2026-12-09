import InputError from '@/Components/InputError';
import { ageOnCutoff, formatInr, formatInrAmount } from '@/Utils/cloud9Validation';
import { useForm } from '@inertiajs/react';
import { useMemo } from 'react';

export default function StepPricing({ registration, cloud9, isLight = true, onGoToStep }) {
    const phases = cloud9?.phases || [];
    const types = cloud9?.registration_types || [];
    const guests = registration.guests || [];
    const hasSpouse = guests.some((g) => g.guest_type === 'spouse' || g.relationship === 'Spouse');
    const children = guests.filter((g) => g.guest_type === 'child' || g.relationship === 'Child');

    const { data, setData, post, processing, errors } = useForm({
        pricing_phase: registration.pricing_phase || 'goa_launch',
        registration_type:
            registration.registration_type || (hasSpouse ? 'rotarian_spouse' : 'rotarian'),
    });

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

    const childrenTotal = childrenBreakdown.reduce((sum, item) => sum + item.fee, 0);
    const totalRegistrationCharge = primaryFee + childrenTotal;

    const submit = (e) => {
        e.preventDefault();
        post(route('registration.pricing'));
    };

    return (
        <form onSubmit={submit} className="space-y-5">
            <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#e8a817]">
                    Step 3 of 4
                </div>
                <h2 className="mt-1.5 text-[22px] font-bold tracking-tight">
                    Pricing summary
                </h2>
                <p className={`mt-1 text-sm ${isLight ? 'text-[#6b6f93]' : 'text-[#a4abd0]'}`}>
                    Select your registration phase and category below.
                </p>
            </div>

            {/* Phase Selector Pills */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {phases.map((phase) => {
                    const active = data.pricing_phase === phase.key;
                    return (
                        <button
                            key={phase.key}
                            type="button"
                            onClick={() => setData('pricing_phase', phase.key)}
                            className={`rounded-xl border p-3 text-left transition ${
                                active
                                    ? 'border-[#d97706] bg-amber-50 ring-2 ring-[#d97706]/25'
                                    : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                        >
                            <p
                                className={`text-xs font-extrabold uppercase ${
                                    active ? 'text-[#b45309]' : 'text-[#1c1548]'
                                }`}
                            >
                                {phase.label}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">{phase.subtitle}</p>
                        </button>
                    );
                })}
            </div>
            <InputError message={errors.pricing_phase} />

            {/* Pricing Matrix Table matching PDF Page 1 */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                    <thead>
                        <tr className="bg-[#0e2a5c] text-white">
                            <th className="px-4 py-3 font-bold uppercase tracking-wider">
                                Registration Type
                            </th>
                            {phases.map((phase) => {
                                const isSelectedPhase = data.pricing_phase === phase.key;
                                return (
                                    <th
                                        key={phase.key}
                                        onClick={() => setData('pricing_phase', phase.key)}
                                        className={`cursor-pointer px-3 py-3 text-center transition ${
                                            isSelectedPhase
                                                ? 'bg-[#e3a72f] text-[#0e2a5c]'
                                                : 'hover:bg-white/10'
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
                    <tbody className="divide-y divide-slate-200 bg-white">
                        {types.map((type) => {
                            const selected = data.registration_type === type.key;
                            return (
                                <tr
                                    key={type.key}
                                    onClick={() => setData('registration_type', type.key)}
                                    className={`cursor-pointer transition ${
                                        selected ? 'bg-amber-50/70' : 'hover:bg-slate-50'
                                    }`}
                                >
                                    <td className="px-4 py-3 font-semibold text-slate-900">
                                        <label className="flex cursor-pointer items-center gap-2.5">
                                            <input
                                                type="radio"
                                                name="registration_type"
                                                checked={selected}
                                                onChange={() =>
                                                    setData('registration_type', type.key)
                                                }
                                                className="h-4 w-4 border-slate-300 text-[#5b2d86] focus:ring-[#5b2d86]"
                                            />
                                            <span>{type.label}</span>
                                        </label>
                                    </td>
                                    {phases.map((phase) => {
                                        const isSelectedCell =
                                            selected && data.pricing_phase === phase.key;
                                        return (
                                            <td
                                                key={phase.key}
                                                className={`px-3 py-3 text-center font-semibold ${
                                                    isSelectedCell
                                                        ? 'bg-amber-100/90 font-extrabold text-[#1c1548]'
                                                        : data.pricing_phase === phase.key
                                                          ? 'bg-amber-50/40 text-slate-900'
                                                          : 'text-slate-700'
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

            <p className="text-xs text-slate-600">
                <span className="font-bold text-amber-600">◆</span> Rotarian + Spouse applies to a
                Rotarian with a non-Rotarian spouse, or a couple who are both Rotarians.
            </p>

            {/* Charge Breakdown */}
            <div className="rounded-2xl border border-[#1c1548]/15 bg-[#1c1548]/[0.03] p-4">
                <div className="flex items-center justify-between text-xs text-slate-700">
                    <span>
                        Selected Category:{' '}
                        <strong className="text-[#1c1548]">{selectedTypeObj?.label}</strong>
                    </span>
                    <span className="font-bold text-[#1c1548]">{formatInr(primaryFee)}</span>
                </div>

                {childrenBreakdown.length > 0 && (
                    <div className="mt-2 space-y-1 border-t border-slate-200/80 pt-2">
                        {childrenBreakdown.map((c, idx) => (
                            <div
                                key={idx}
                                className="flex items-center justify-between text-xs text-slate-600"
                            >
                                <span>
                                    Child: {c.name} ({c.category})
                                </span>
                                <span className="font-semibold text-slate-800">
                                    {formatInr(c.fee)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-2.5 flex items-center justify-between border-t border-slate-200 pt-2.5 text-sm font-extrabold text-[#1c1548]">
                    <span>Total Registration Charges</span>
                    <span>{formatInrAmount(totalRegistrationCharge)}</span>
                </div>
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
                            : 'bg-gradient-to-br from-[#f2bd48] to-[#2dd4bf] text-[#081230] shadow-[0_8px_22px_rgba(242,189,72,0.3)]'
                    }`}
                >
                    {processing ? 'Saving...' : 'Confirm & choose hotel →'}
                </button>
            </div>
        </form>
    );
}