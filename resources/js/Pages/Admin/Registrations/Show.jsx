import { Head, Link } from '@inertiajs/react';

export default function Show({ registration }) {
    const user = registration.user;
    const guests = registration.guests || [];
    const sessions = registration.sessions || [];
    const payments = registration.payments || [];

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#23cdb0] via-[#5d47c8] to-[#b867d4] p-3 sm:p-6 lg:p-10">
            <Head
                title={`Registration ${registration.registration_code || `#${registration.id}`}`}
            />

            <div className="relative mx-auto flex max-w-[1260px] flex-col overflow-visible rounded-[28px] bg-white shadow-[0_30px_80px_rgba(29,17,72,0.32)] lg:flex-row">
                {/* Floating Purple Pill Sidebar */}
                <aside className="z-20 flex shrink-0 items-center justify-between gap-2 rounded-t-[28px] bg-[#49328a] px-4 py-3 text-white lg:my-10 lg:-ml-7 lg:w-[68px] lg:flex-col lg:rounded-[34px] lg:px-0 lg:py-6 lg:shadow-[0_20px_45px_rgba(45,24,105,0.4)]">
                    <div className="flex items-center gap-2 lg:flex-col lg:gap-3">
                        <Link
                            href={route('admin.dashboard')}
                            title="Overview"
                            className="flex h-10 w-10 items-center justify-center rounded-full text-white/65 transition hover:bg-white/15 hover:text-white"
                        >
                            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                <rect x="3" y="3" width="7" height="7" rx="2" />
                                <rect x="14" y="3" width="7" height="7" rx="2" />
                                <rect x="3" y="14" width="7" height="7" rx="2" />
                                <rect x="14" y="14" width="7" height="7" rx="2" />
                            </svg>
                        </Link>

                        <Link
                            href={route('admin.registrations.index')}
                            title="Registrations"
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/25 text-white shadow-inner transition"
                        >
                            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="8" y1="13" x2="16" y2="13" />
                                <line x1="8" y1="17" x2="13" y2="17" />
                            </svg>
                        </Link>
                    </div>

                    <Link
                        href={route('admin.logout')}
                        method="post"
                        as="button"
                        title="Log out"
                        className="flex h-10 w-10 items-center justify-center rounded-full text-white/70 transition hover:bg-white/15 hover:text-white"
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                    </Link>
                </aside>

                {/* Main Content */}
                <main className="flex-1 p-5 sm:p-8 lg:p-10">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
                        <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="text-2xl font-bold text-[#251c42]">
                                    {user?.name || registration.call_name}
                                </h1>
                                <span className="rounded-full bg-[#49328a]/10 px-3 py-1 font-mono text-xs font-bold text-[#49328a]">
                                    {registration.registration_code ||
                                        `DRAFT #${registration.id}`}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                                {user?.email} • Step {registration.current_step}{' '}
                                of 6 • Status:{' '}
                                <strong className="uppercase">
                                    {registration.status}
                                </strong>
                            </p>
                        </div>

                        <Link
                            href={route('admin.registrations.index')}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-[#49328a] transition hover:bg-slate-100"
                        >
                            ← All Registrations
                        </Link>
                    </div>

                    {/* Details Grid */}
                    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {/* Personal & Contact Info */}
                        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 text-xs">
                            <h2 className="text-sm font-bold text-[#251c42]">
                                Personal &amp; Emergency Info
                            </h2>
                            <dl className="mt-4 space-y-2.5">
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">
                                        Call Name (Badge)
                                    </dt>
                                    <dd className="font-semibold text-slate-900">
                                        {registration.call_name || '—'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">Phone</dt>
                                    <dd className="font-semibold text-slate-900">
                                        {registration.phone || '—'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">Address</dt>
                                    <dd className="text-right font-medium text-slate-800">
                                        {registration.address_line
                                            ? `${registration.address_line}, ${registration.city}, ${registration.state} ${registration.postal_code}, ${registration.country}`
                                            : '—'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">
                                        Classification
                                    </dt>
                                    <dd className="font-medium text-slate-800">
                                        {registration.classification || '—'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">
                                        Emergency Contact
                                    </dt>
                                    <dd className="font-medium text-slate-800">
                                        {registration.emergency_contact_name
                                            ? `${registration.emergency_contact_name} (${registration.emergency_contact_phone})`
                                            : '—'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">Dietary</dt>
                                    <dd className="font-medium text-slate-800">
                                        {registration.dietary_restriction ||
                                            '—'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">
                                        Special Needs
                                    </dt>
                                    <dd className="font-medium text-slate-800">
                                        {registration.special_needs || 'None'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">
                                        Volunteer Sergeant-at-Arms
                                    </dt>
                                    <dd className="font-semibold text-slate-800">
                                        {registration.volunteer_sergeant_at_arms
                                            ? 'Yes'
                                            : 'No'}
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        {/* Payment & Summary */}
                        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 text-xs">
                            <h2 className="text-sm font-bold text-[#251c42]">
                                Financial &amp; Payment Summary
                            </h2>
                            <dl className="mt-4 space-y-2.5">
                                <div className="flex justify-between">
                                    <dt className="text-slate-500">
                                        Base Registration Fee
                                    </dt>
                                    <dd className="font-semibold text-slate-900">
                                        {Number(registration.base_fee).toFixed(
                                            2,
                                        )}{' '}
                                        {registration.currency}
                                    </dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-slate-500">
                                        Total Amount
                                    </dt>
                                    <dd className="text-sm font-bold text-[#49328a]">
                                        {Number(
                                            registration.total_amount,
                                        ).toFixed(2)}{' '}
                                        {registration.currency}
                                    </dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-slate-500">
                                        Payment Option
                                    </dt>
                                    <dd className="font-semibold uppercase text-slate-800">
                                        {registration.payment_option?.replace(
                                            '_',
                                            ' ',
                                        ) || '—'}
                                    </dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-slate-500">
                                        Payment Status
                                    </dt>
                                    <dd className="font-semibold uppercase text-slate-800">
                                        {registration.payment_status}
                                    </dd>
                                </div>
                            </dl>

                            {payments.length > 0 && (
                                <div className="mt-4 border-t border-slate-200 pt-3">
                                    <p className="font-bold text-slate-700">
                                        Payment Transactions
                                    </p>
                                    <div className="mt-2 space-y-2">
                                        {payments.map((p) => (
                                            <div
                                                key={p.id}
                                                className="flex items-center justify-between rounded-xl bg-white px-3 py-2 ring-1 ring-slate-200"
                                            >
                                                <span>
                                                    {p.method} •{' '}
                                                    {p.gateway_reference ||
                                                        'Pay Later'}
                                                </span>
                                                <span className="font-semibold">
                                                    {Number(p.amount).toFixed(
                                                        2,
                                                    )}{' '}
                                                    {p.currency} ({p.status})
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Guests & Sessions */}
                    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs">
                            <h2 className="text-sm font-bold text-[#251c42]">
                                Guests ({guests.length})
                            </h2>
                            {guests.length === 0 ? (
                                <p className="mt-3 text-slate-500">
                                    No guests added.
                                </p>
                            ) : (
                                <div className="mt-3 space-y-2">
                                    {guests.map((g) => (
                                        <div
                                            key={g.id}
                                            className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5"
                                        >
                                            <div>
                                                <p className="font-semibold text-slate-900">
                                                    {g.full_name}
                                                </p>
                                                <p className="text-[11px] text-slate-500">
                                                    {g.relationship || 'Guest'}{' '}
                                                    • Dietary:{' '}
                                                    {g.dietary_restriction ||
                                                        'None'}
                                                </p>
                                            </div>
                                            <span className="font-bold text-[#49328a]">
                                                {Number(g.fee).toFixed(2)}{' '}
                                                {registration.currency}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs">
                            <h2 className="text-sm font-bold text-[#251c42]">
                                Selected Sessions ({sessions.length})
                            </h2>
                            {sessions.length === 0 ? (
                                <p className="mt-3 text-slate-500">
                                    No optional sessions selected.
                                </p>
                            ) : (
                                <div className="mt-3 space-y-2">
                                    {sessions.map((s) => (
                                        <div
                                            key={s.id}
                                            className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5"
                                        >
                                            <span className="font-semibold text-slate-900">
                                                {s.title}
                                            </span>
                                            <span className="font-bold text-[#49328a]">
                                                {Number(
                                                    s.pivot?.price_at_booking ??
                                                        s.price,
                                                ).toFixed(2)}{' '}
                                                {s.currency}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
