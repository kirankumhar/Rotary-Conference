import AdminHubLayout from '@/Layouts/AdminHubLayout';
import InputError from '@/Components/InputError';
import { toast } from '@/Components/Toaster';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

function PricingTierRow({ tier }) {
    const { data, setData, put, processing, errors } = useForm({
        label: tier.label || '',
        goa_launch_price: tier.goa_launch_price ?? 0,
        early_bird_price: tier.early_bird_price ?? 0,
        regular_price: tier.regular_price ?? 0,
        last_call_price: tier.last_call_price ?? 0,
        is_active: Boolean(tier.is_active),
    });

    const save = (e) => {
        e.preventDefault();
        put(route('admin.pricing.tiers.update', tier.id), {
            preserveScroll: true,
            onSuccess: () => toast.success(`"${data.label}" pricing updated.`),
        });
    };

    return (
        <form
            onSubmit={save}
            className="rounded-2xl border border-[#ebe6f7] bg-white p-4 shadow-sm transition hover:border-[#d7cef0]"
        >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
                <div className="md:col-span-3">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                        Category ({tier.key})
                    </label>
                    <input
                        type="text"
                        value={data.label}
                        onChange={(e) => setData('label', e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-semibold text-[#251c42] focus:border-[#5d47c8] focus:bg-white focus:outline-none"
                    />
                    <InputError message={errors.label} className="mt-1" />
                </div>

                {[
                    { key: 'goa_launch_price', label: 'Goa Launch' },
                    { key: 'early_bird_price', label: 'Early Bird' },
                    { key: 'regular_price', label: 'Regular' },
                    { key: 'last_call_price', label: 'Last Call' },
                ].map((col) => (
                    <div key={col.key} className="md:col-span-2">
                        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                            {col.label} (INR)
                        </label>
                        <input
                            type="number"
                            step="1"
                            min="0"
                            value={data[col.key]}
                            onChange={(e) => setData(col.key, e.target.value)}
                            className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-bold text-[#251c42] focus:border-[#5d47c8] focus:bg-white focus:outline-none"
                        />
                        <InputError message={errors[col.key]} className="mt-1" />
                    </div>
                ))}

                <div className="flex items-center justify-between gap-2 md:col-span-1 md:flex-col md:items-end">
                    <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#3b305c]">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-[#49328a] focus:ring-[#5d47c8]"
                        />
                        Active
                    </label>
                    <button
                        type="submit"
                        disabled={processing}
                        className="h-9 rounded-xl bg-gradient-to-r from-[#49328a] to-[#5d47c8] px-3.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
                    >
                        {processing ? '...' : 'Save'}
                    </button>
                </div>
            </div>
        </form>
    );
}

export default function Index({
    pricingTiers = [],
    phases = [],
    status,
}) {
    const [showNewTier, setShowNewTier] = useState(false);

    const {
        data: newTier,
        setData: setNewTier,
        post: postTier,
        processing: creatingTier,
        errors: newTierErrors,
        reset: resetNewTier,
    } = useForm({
        label: '',
        goa_launch_price: '',
        early_bird_price: '',
        regular_price: '',
        last_call_price: '',
        is_active: true,
    });

    const submitNewTier = (e) => {
        e.preventDefault();
        postTier(route('admin.pricing.tiers.store'), {
            preserveScroll: true,
            onSuccess: () => {
                resetNewTier();
                setShowNewTier(false);
                toast.success('Pricing category added.');
            },
        });
    };

    return (
        <AdminHubLayout
            active="pricing"
            title="Registration Pricing"
            subtitle="Configure Cloud 9 registration category fees."
        >
            {({ isLight }) => (
                <div
                    className={`rounded-[20px] border bg-white p-5 text-slate-900 sm:p-7 ${
                        isLight
                            ? 'border-slate-200/90 shadow-[0_8px_32px_rgba(15,23,42,0.06)]'
                            : 'border-white/15 shadow-[0_16px_44px_rgba(2,6,23,0.45)]'
                    }`}
                >
                    <Head title="Registration Pricing" />

                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-[#251c42] sm:text-2xl">
                                Registration Pricing
                            </h1>
                            <p className="mt-0.5 text-xs text-[#8f88a8]">
                                Manage Cloud 9 registration category rates across pricing phases.
                            </p>
                        </div>

                        <Link
                            href={route('admin.dashboard')}
                            className="rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3.5 py-2 text-xs font-semibold text-[#49328a] transition hover:bg-[#efeaf9]"
                        >
                            ← Back to Overview
                        </Link>
                    </div>

                    {status && (
                        <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
                            {status}
                        </div>
                    )}

                    {/* Cloud 9 Registration Pricing Matrix */}
                    <section className="mt-6 rounded-2xl border border-[#ebe6f7] bg-[#faf8fe] p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-sm font-bold text-[#251c42]">
                                    Cloud 9 Registration Pricing Matrix
                                </h2>
                                <p className="mt-0.5 text-xs text-[#8f88a8]">
                                    Manage category rates across{' '}
                                    {phases.map((p) => p.label).join(', ')} (reflected live in Step 3 of Delegate Registration).
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowNewTier((v) => !v)}
                                className="rounded-xl bg-gradient-to-r from-[#49328a] to-[#5d47c8] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                            >
                                {showNewTier ? 'Close' : '+ Add Category'}
                            </button>
                        </div>

                        {showNewTier && (
                            <form
                                onSubmit={submitNewTier}
                                className="mt-4 rounded-2xl border border-[#dcd3f3] bg-white p-4 shadow-sm"
                            >
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
                                    <div className="md:col-span-3">
                                        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                                            Category Label *
                                        </label>
                                        <input
                                            type="text"
                                            value={newTier.label}
                                            onChange={(e) => setNewTier('label', e.target.value)}
                                            placeholder="e.g. Patron"
                                            className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-medium text-[#251c42]"
                                        />
                                        <InputError message={newTierErrors.label} className="mt-1" />
                                    </div>
                                    {[
                                        { key: 'goa_launch_price', label: 'Goa Launch' },
                                        { key: 'early_bird_price', label: 'Early Bird' },
                                        { key: 'regular_price', label: 'Regular' },
                                        { key: 'last_call_price', label: 'Last Call' },
                                    ].map((col) => (
                                        <div key={col.key} className="md:col-span-2">
                                            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                                                {col.label} (INR) *
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={newTier[col.key]}
                                                onChange={(e) => setNewTier(col.key, e.target.value)}
                                                className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-bold text-[#251c42]"
                                            />
                                            <InputError message={newTierErrors[col.key]} className="mt-1" />
                                        </div>
                                    ))}
                                    <div className="md:col-span-1">
                                        <button
                                            type="submit"
                                            disabled={creatingTier}
                                            className="h-10 w-full rounded-xl bg-[#49328a] px-3 text-xs font-semibold text-white shadow-sm disabled:opacity-60"
                                        >
                                            {creatingTier ? '...' : 'Add'}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        )}

                        <div className="mt-4 space-y-3">
                            {pricingTiers.map((tier) => (
                                <PricingTierRow key={tier.id} tier={tier} />
                            ))}
                        </div>
                    </section>
                </div>
            )}
        </AdminHubLayout>
    );
}
