import InputError from '@/Components/InputError';
import AdminHubLayout from '@/Layouts/AdminHubLayout';
import { Head, router, useForm } from '@inertiajs/react';

export default function DiscountCodesIndex({ codes = [], phases = [] }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        code: '',
        description: '',
        discount_type: 'phase_override',
        target_phase: phases[0]?.key || 'goa_launch',
        discount_value: '',
        max_uses: '',
        valid_from: '',
        valid_until: '',
        is_active: true,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.discount-codes.store'), {
            preserveScroll: true,
            onSuccess: () => reset('code', 'description', 'discount_value', 'max_uses', 'valid_from', 'valid_until'),
        });
    };

    const toggleActive = (code) => {
        router.put(
            route('admin.discount-codes.update', code.id),
            {
                description: code.description,
                max_uses: code.max_uses,
                valid_from: code.valid_from,
                valid_until: code.valid_until,
                is_active: !code.is_active,
            },
            { preserveScroll: true },
        );
    };

    const deleteCode = (code) => {
        if (!window.confirm(`Delete discount code "${code.code}"?`)) return;
        router.delete(route('admin.discount-codes.destroy', code.id), {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Discount Codes · Admin" />

            <AdminHubLayout
                active="discount-codes"
                title="Discount Codes"
                subtitle="Create promo codes to unlock Goa Launch, Early Bird, or flat/percentage discounts."
            >
                {({ isLight }) => {
                    const cardClass = isLight
                        ? 'rounded-[20px] border border-slate-200/90 bg-white/90 p-5 shadow-sm sm:p-6'
                        : 'rounded-[20px] border border-white/15 bg-white/[0.06] p-5 shadow-lg sm:p-6';
                    const inputClass = isLight
                        ? 'h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none'
                        : 'h-10 w-full rounded-xl border border-white/15 bg-white/[0.08] px-3 text-xs text-white focus:border-[#f2bd48] focus:outline-none';
                    const labelClass = isLight
                        ? 'mb-1 block text-[11px] font-bold text-slate-600'
                        : 'mb-1 block text-[11px] font-bold text-white/75';

                    return (
                        <div className="space-y-5">
                            {/* Create Form */}
                            <section className={cardClass}>
                                <h2 className="mb-4 text-sm font-bold">
                                    Create Discount / Unlock Code
                                </h2>
                                <form onSubmit={submit} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                                    <div>
                                        <label className={labelClass}>Code *</label>
                                        <input
                                            type="text"
                                            value={data.code}
                                            onChange={(e) => setData('code', e.target.value.toUpperCase())}
                                            placeholder="GOA2028"
                                            required
                                            className={`${inputClass} font-mono font-bold uppercase`}
                                        />
                                        <InputError message={errors.code} className="mt-1" />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Type *</label>
                                        <select
                                            value={data.discount_type}
                                            onChange={(e) => setData('discount_type', e.target.value)}
                                            className={inputClass}
                                        >
                                            <option value="phase_override">Activate Pricing Phase</option>
                                            <option value="flat">Flat Amount Off (₹)</option>
                                            <option value="percent">Percentage Off (%)</option>
                                        </select>
                                    </div>

                                    {data.discount_type === 'phase_override' ? (
                                        <div>
                                            <label className={labelClass}>Target Phase *</label>
                                            <select
                                                value={data.target_phase}
                                                onChange={(e) => setData('target_phase', e.target.value)}
                                                className={inputClass}
                                            >
                                                {phases.map((p) => (
                                                    <option key={p.key} value={p.key}>
                                                        {p.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    ) : (
                                        <div>
                                            <label className={labelClass}>
                                                {data.discount_type === 'flat' ? 'Amount (₹) *' : 'Percent (%) *'}
                                            </label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={data.discount_value}
                                                onChange={(e) => setData('discount_value', e.target.value)}
                                                required
                                                className={inputClass}
                                            />
                                        </div>
                                    )}

                                    <div>
                                        <label className={labelClass}>Max Uses (optional)</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={data.max_uses}
                                            onChange={(e) => setData('max_uses', e.target.value)}
                                            placeholder="Unlimited"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Valid From (optional)</label>
                                        <input
                                            type="date"
                                            value={data.valid_from}
                                            onChange={(e) => setData('valid_from', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Valid Until (optional)</label>
                                        <input
                                            type="date"
                                            value={data.valid_until}
                                            onChange={(e) => setData('valid_until', e.target.value)}
                                            className={inputClass}
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className={labelClass}>Description (optional)</label>
                                        <input
                                            type="text"
                                            value={data.description}
                                            onChange={(e) => setData('description', e.target.value)}
                                            placeholder="Special Goa Launch rate unlock for invited delegates"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div className="flex items-end sm:col-span-2 lg:col-span-4">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="rounded-xl bg-gradient-to-r from-[#6d28d9] to-[#c026d3] px-6 py-2.5 text-xs font-bold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                                        >
                                            {processing ? 'Creating...' : '+ Create Code'}
                                        </button>
                                    </div>
                                </form>
                            </section>

                            {/* Codes Table */}
                            <section className={cardClass}>
                                <h2 className="mb-3 text-sm font-bold">
                                    Active &amp; Saved Codes ({codes.length})
                                </h2>
                                {codes.length === 0 ? (
                                    <p className="text-xs opacity-65">No discount codes created yet.</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[680px] text-left text-xs">
                                            <thead>
                                                <tr className="border-b border-slate-200/30 text-[11px] uppercase opacity-65">
                                                    <th className="py-2 pr-3">Code</th>
                                                    <th className="py-2 pr-3">Effect</th>
                                                    <th className="py-2 pr-3">Usage</th>
                                                    <th className="py-2 pr-3">Validity</th>
                                                    <th className="py-2 pr-3">Status</th>
                                                    <th className="py-2 text-right">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {codes.map((code) => (
                                                    <tr key={code.id} className="border-b border-slate-200/20 last:border-b-0">
                                                        <td className="py-3 pr-3">
                                                            <p className="font-mono font-bold">{code.code}</p>
                                                            {code.description && (
                                                                <p className="text-[11px] opacity-65">{code.description}</p>
                                                            )}
                                                        </td>
                                                        <td className="py-3 pr-3 font-semibold">
                                                            {code.discount_type === 'phase_override'
                                                                ? `Unlocks: ${code.target_phase_label || code.target_phase}`
                                                                : code.discount_type === 'flat'
                                                                  ? `₹${code.discount_value} off`
                                                                  : `${code.discount_value}% off`}
                                                        </td>
                                                        <td className="py-3 pr-3 font-mono">
                                                            {code.used_count} / {code.max_uses ?? '∞'}
                                                        </td>
                                                        <td className="py-3 pr-3 text-[11px]">
                                                            {code.valid_from || code.valid_until
                                                                ? `${code.valid_from || 'Any'} → ${code.valid_until || 'Any'}`
                                                                : 'No expiry'}
                                                        </td>
                                                        <td className="py-3 pr-3">
                                                            <span
                                                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                                    code.is_active
                                                                        ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                                                                        : 'bg-slate-500/20 text-slate-500'
                                                                }`}
                                                            >
                                                                {code.is_active ? 'Active' : 'Inactive'}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 text-right">
                                                            <div className="inline-flex gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => toggleActive(code)}
                                                                    className="rounded-lg border border-indigo-300/60 px-2.5 py-1 text-[11px] font-semibold hover:bg-indigo-500/10"
                                                                >
                                                                    {code.is_active ? 'Disable' : 'Enable'}
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => deleteCode(code)}
                                                                    className="rounded-lg border border-rose-300/60 px-2.5 py-1 text-[11px] font-semibold text-rose-500 hover:bg-rose-500/10"
                                                                >
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </section>
                        </div>
                    );
                }}
            </AdminHubLayout>
        </>
    );
}
