import AdminHubLayout from '@/Layouts/AdminHubLayout';
import InputError from '@/Components/InputError';
import { toast } from '@/Components/Toaster';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

const CURRENCIES = ['USD', 'INR', 'EUR', 'GBP', 'AUD', 'CAD', 'SGD'];

function SessionRow({ session, currency }) {
    const { data, setData, put, processing, errors } = useForm({
        title: session.title || '',
        description: session.description || '',
        starts_at: session.starts_at ? String(session.starts_at).slice(0, 10) : '',
        ends_at: session.ends_at ? String(session.ends_at).slice(0, 10) : '',
        price: session.price ?? 0,
        capacity: session.capacity ?? '',
        is_sold_out: Boolean(session.is_sold_out),
        is_active: Boolean(session.is_active),
    });

    const save = (e) => {
        e.preventDefault();
        put(route('admin.pricing.sessions.update', session.id), {
            preserveScroll: true,
            onSuccess: () => toast.success(`"${data.title}" updated.`),
        });
    };

    return (
        <form
            onSubmit={save}
            className="rounded-2xl border border-[#ebe6f7] bg-white p-4 shadow-sm transition hover:border-[#d7cef0]"
        >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
                <div className="md:col-span-4">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                        Session Title
                    </label>
                    <input
                        type="text"
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-medium text-[#251c42] focus:border-[#5d47c8] focus:bg-white focus:outline-none"
                    />
                    <InputError message={errors.title} className="mt-1" />
                </div>

                <div className="md:col-span-2">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                        Price ({session.currency || currency})
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={data.price}
                        onChange={(e) => setData('price', e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-semibold text-[#251c42] focus:border-[#5d47c8] focus:bg-white focus:outline-none"
                    />
                    <InputError message={errors.price} className="mt-1" />
                </div>

                <div className="md:col-span-2">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                        Capacity
                    </label>
                    <input
                        type="number"
                        min="1"
                        value={data.capacity}
                        onChange={(e) => setData('capacity', e.target.value)}
                        placeholder="Unlimited"
                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-medium text-[#251c42] focus:border-[#5d47c8] focus:bg-white focus:outline-none"
                    />
                    <InputError message={errors.capacity} className="mt-1" />
                </div>

                <div className="flex flex-wrap items-center gap-3 md:col-span-2 md:pb-2">
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#3b305c]">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-[#49328a] focus:ring-[#5d47c8]"
                        />
                        Active
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#3b305c]">
                        <input
                            type="checkbox"
                            checked={data.is_sold_out}
                            onChange={(e) => setData('is_sold_out', e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                        />
                        Sold Out
                    </label>
                </div>

                <div className="md:col-span-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="h-10 w-full rounded-xl bg-[#49328a] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3a2575] disabled:opacity-60"
                    >
                        {processing ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>
        </form>
    );
}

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
    settings,
    sessions = [],
    pricingTiers = [],
    phases = [],
    status,
}) {
    const [showNewSession, setShowNewSession] = useState(false);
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

    const {
        data: feeData,
        setData: setFeeData,
        put: putSettings,
        processing: savingSettings,
        errors: feeErrors,
    } = useForm({
        base_fee: settings?.base_fee ?? '795.00',
        guest_fee: settings?.guest_fee ?? '150.00',
        currency: settings?.currency ?? 'USD',
    });

    const {
        data: newSession,
        setData: setNewSession,
        post: postSession,
        processing: creatingSession,
        errors: newSessionErrors,
        reset: resetNewSession,
    } = useForm({
        title: '',
        description: '',
        starts_at: '2027-06-26',
        ends_at: '2027-06-26',
        price: '75.00',
        capacity: '150',
        is_sold_out: false,
        is_active: true,
    });

    const submitSettings = (e) => {
        e.preventDefault();
        putSettings(route('admin.pricing.settings.update'), {
            preserveScroll: true,
            onSuccess: () => toast.success('Registration pricing updated.'),
        });
    };

    const submitNewSession = (e) => {
        e.preventDefault();
        postSession(route('admin.pricing.sessions.store'), {
            preserveScroll: true,
            onSuccess: () => {
                resetNewSession();
                setShowNewSession(false);
                toast.success('Conference session added.');
            },
        });
    };

    return (
        <AdminHubLayout
            active="pricing"
            title="Registration Pricing"
            subtitle="Configure registration fees, currency, and conference sessions."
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
                                Registration Pricing &amp; Sessions
                            </h1>
                            <p className="mt-0.5 text-xs text-[#8f88a8]">
                                Manage delegate registration fee, adult guest fee, default currency, and optional session pricing.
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

                    {/* Global Delegate & Guest Pricing Card */}
                    <section className="mt-6 rounded-2xl border border-[#ebe6f7] bg-[#faf8fe] p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-sm font-bold text-[#251c42]">
                                    Delegate &amp; Guest Pricing
                                </h2>
                                <p className="mt-0.5 text-xs text-[#8f88a8]">
                                    Applied automatically to new registrations and unpaid draft registrations.
                                </p>
                            </div>
                            <span className="rounded-full bg-[#49328a]/10 px-3 py-1 text-[11px] font-semibold text-[#49328a]">
                                Active Currency: {feeData.currency}
                            </span>
                        </div>

                        <form
                            onSubmit={submitSettings}
                            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-4 sm:items-end"
                        >
                            <div>
                                <label
                                    htmlFor="base_fee"
                                    className="mb-1.5 block text-xs font-semibold text-[#3b305c]"
                                >
                                    Base Delegate Fee
                                </label>
                                <input
                                    id="base_fee"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={feeData.base_fee}
                                    onChange={(e) => setFeeData('base_fee', e.target.value)}
                                    className="h-11 w-full rounded-xl border border-[#dfd7f4] bg-white px-3.5 text-sm font-semibold text-[#251c42] focus:border-[#5d47c8] focus:outline-none focus:ring-4 focus:ring-[#5d47c8]/15"
                                />
                                <InputError message={feeErrors.base_fee} className="mt-1" />
                            </div>

                            <div>
                                <label
                                    htmlFor="guest_fee"
                                    className="mb-1.5 block text-xs font-semibold text-[#3b305c]"
                                >
                                    Adult Guest Fee
                                </label>
                                <input
                                    id="guest_fee"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={feeData.guest_fee}
                                    onChange={(e) => setFeeData('guest_fee', e.target.value)}
                                    className="h-11 w-full rounded-xl border border-[#dfd7f4] bg-white px-3.5 text-sm font-semibold text-[#251c42] focus:border-[#5d47c8] focus:outline-none focus:ring-4 focus:ring-[#5d47c8]/15"
                                />
                                <InputError message={feeErrors.guest_fee} className="mt-1" />
                            </div>

                            <div>
                                <label
                                    htmlFor="currency"
                                    className="mb-1.5 block text-xs font-semibold text-[#3b305c]"
                                >
                                    Default Currency
                                </label>
                                <select
                                    id="currency"
                                    value={feeData.currency}
                                    onChange={(e) => setFeeData('currency', e.target.value)}
                                    className="h-11 w-full rounded-xl border border-[#dfd7f4] bg-white px-3.5 text-sm font-semibold text-[#251c42] focus:border-[#5d47c8] focus:outline-none focus:ring-4 focus:ring-[#5d47c8]/15"
                                >
                                    {CURRENCIES.map((cur) => (
                                        <option key={cur} value={cur}>
                                            {cur}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={feeErrors.currency} className="mt-1" />
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    disabled={savingSettings}
                                    className="h-11 w-full rounded-xl bg-gradient-to-r from-[#49328a] to-[#6c4ed9] px-5 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60"
                                >
                                    {savingSettings ? 'Saving...' : 'Update Pricing'}
                                </button>
                            </div>
                        </form>
                    </section>

                    {/* Optional Conference Sessions */}
                    <section className="mt-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-sm font-bold text-[#251c42]">
                                    Conference Sessions ({sessions.length})
                                </h2>
                                <p className="mt-0.5 text-xs text-[#8f88a8]">
                                    Update ticket price, capacity, or sold-out / active status for each session.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowNewSession((prev) => !prev)}
                                className="rounded-xl bg-[#2a1650] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3d2370]"
                            >
                                {showNewSession ? 'Cancel' : '+ Add Session'}
                            </button>
                        </div>

                        {showNewSession && (
                            <form
                                onSubmit={submitNewSession}
                                className="mt-4 space-y-3 rounded-2xl border border-[#dcd3f5] bg-[#faf8fe] p-4"
                            >
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-semibold text-[#3b305c]">
                                            Title *
                                        </label>
                                        <input
                                            type="text"
                                            value={newSession.title}
                                            onChange={(e) => setNewSession('title', e.target.value)}
                                            placeholder="e.g. Cultural Gala Night"
                                            className="h-10 w-full rounded-xl border border-[#dfd7f4] bg-white px-3 text-xs text-[#251c42]"
                                        />
                                        <InputError message={newSessionErrors.title} className="mt-1" />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-[#3b305c]">
                                            Price ({feeData.currency}) *
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={newSession.price}
                                            onChange={(e) => setNewSession('price', e.target.value)}
                                            className="h-10 w-full rounded-xl border border-[#dfd7f4] bg-white px-3 text-xs text-[#251c42]"
                                        />
                                        <InputError message={newSessionErrors.price} className="mt-1" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-[#3b305c]">
                                            Starts At
                                        </label>
                                        <input
                                            type="date"
                                            value={newSession.starts_at}
                                            onChange={(e) => setNewSession('starts_at', e.target.value)}
                                            className="h-10 w-full rounded-xl border border-[#dfd7f4] bg-white px-3 text-xs text-[#251c42]"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-[#3b305c]">
                                            Ends At
                                        </label>
                                        <input
                                            type="date"
                                            value={newSession.ends_at}
                                            onChange={(e) => setNewSession('ends_at', e.target.value)}
                                            className="h-10 w-full rounded-xl border border-[#dfd7f4] bg-white px-3 text-xs text-[#251c42]"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-[#3b305c]">
                                            Capacity
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={newSession.capacity}
                                            onChange={(e) => setNewSession('capacity', e.target.value)}
                                            className="h-10 w-full rounded-xl border border-[#dfd7f4] bg-white px-3 text-xs text-[#251c42]"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <input
                                        type="text"
                                        value={newSession.description}
                                        onChange={(e) => setNewSession('description', e.target.value)}
                                        placeholder="Short description (optional)"
                                        className="h-10 flex-1 rounded-xl border border-[#dfd7f4] bg-white px-3 text-xs text-[#251c42]"
                                    />
                                    <button
                                        type="submit"
                                        disabled={creatingSession}
                                        className="h-10 shrink-0 rounded-xl bg-[#49328a] px-5 text-xs font-semibold text-white transition hover:bg-[#3a2575] disabled:opacity-60"
                                    >
                                        {creatingSession ? 'Adding...' : 'Create Session'}
                                    </button>
                                </div>
                            </form>
                        )}

                        <div className="mt-4 space-y-3">
                            {sessions.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-[#dcd5f2] bg-[#faf8fe] px-5 py-8 text-center text-xs text-[#8f88a8]">
                                    No conference sessions found. Click &ldquo;+ Add Session&rdquo; to create one.
                                </div>
                            ) : (
                                sessions.map((session) => (
                                    <SessionRow
                                        key={session.id}
                                        session={session}
                                        currency={feeData.currency}
                                    />
                                ))
                            )}
                        </div>
                    </section>
                </div>
            )}
        </AdminHubLayout>
    );
}
