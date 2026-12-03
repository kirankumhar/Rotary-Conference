import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

function StatusBadge({ status }) {
    const styles = {
        confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
        submitted: 'bg-amber-50 text-amber-700 ring-amber-600/20',
        draft: 'bg-slate-100 text-slate-600 ring-slate-500/20',
    };

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ${
                styles[status] || styles.draft
            }`}
        >
            {status}
        </span>
    );
}

function PaymentBadge({ status }) {
    const styles = {
        paid: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
        pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
        unpaid: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    };

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ${
                styles[status] || styles.unpaid
            }`}
        >
            {status}
        </span>
    );
}

export default function Index({ registrations, summary, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');

    const applyFilters = (nextSearch, nextStatus) => {
        router.get(
            route('admin.registrations.index'),
            {
                search: nextSearch,
                status: nextStatus,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        applyFilters(search, status);
    };

    const handleStatusChange = (nextStatus) => {
        setStatus(nextStatus);
        applyFilters(search, nextStatus);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#23cdb0] via-[#5d47c8] to-[#b867d4] p-3 sm:p-6 lg:p-10">
            <Head title="Admin — Registrations" />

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

                {/* Main Workspace */}
                <main className="flex-1 p-5 sm:p-8 lg:p-10">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#251c42]">
                                Conference Registrations
                            </h1>
                            <p className="mt-1 text-xs text-slate-500">
                                View and inspect all attendee registrations,
                                guests, sessions, and payments.
                            </p>
                        </div>

                        <Link
                            href={route('admin.dashboard')}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-[#49328a] transition hover:bg-slate-100"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>

                    {/* Summary Cards */}
                    <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                Total Registrations
                            </p>
                            <p className="mt-2 text-2xl font-bold text-[#251c42]">
                                {summary.total}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-4">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                                Confirmed (Paid)
                            </p>
                            <p className="mt-2 text-2xl font-bold text-emerald-800">
                                {summary.confirmed}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-amber-200/70 bg-amber-50/50 p-4">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                                Pay Later (Submitted)
                            </p>
                            <p className="mt-2 text-2xl font-bold text-amber-800">
                                {summary.submitted}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                In Progress (Draft)
                            </p>
                            <p className="mt-2 text-2xl font-bold text-slate-700">
                                {summary.draft}
                            </p>
                        </div>
                    </div>

                    {/* Search & Filter Bar */}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {['all', 'confirmed', 'submitted', 'draft'].map(
                                (item) => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => handleStatusChange(item)}
                                        className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
                                            status === item
                                                ? 'bg-[#49328a] text-white shadow-sm'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        {item}
                                    </button>
                                ),
                            )}
                        </div>

                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex w-full gap-2 sm:w-auto"
                        >
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search name, email, code, city..."
                                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-slate-800 focus:border-[#49328a] focus:bg-white focus:ring-2 focus:ring-[#49328a]/15 sm:w-64"
                            />
                            <button
                                type="submit"
                                className="h-10 rounded-xl bg-[#49328a] px-4 text-xs font-semibold text-white transition hover:bg-[#3a2575]"
                            >
                                Search
                            </button>
                        </form>
                    </div>

                    {/* Registrations Table */}
                    <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">
                                            Delegate
                                        </th>
                                        <th className="px-4 py-3 font-semibold">
                                            Code
                                        </th>
                                        <th className="px-4 py-3 font-semibold">
                                            Step
                                        </th>
                                        <th className="px-4 py-3 font-semibold">
                                            Guests / Sessions
                                        </th>
                                        <th className="px-4 py-3 font-semibold">
                                            Total
                                        </th>
                                        <th className="px-4 py-3 font-semibold">
                                            Status
                                        </th>
                                        <th className="px-4 py-3 font-semibold">
                                            Payment
                                        </th>
                                        <th className="px-4 py-3 text-right font-semibold">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {registrations.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className="px-4 py-8 text-center text-slate-500"
                                            >
                                                No registrations found.
                                            </td>
                                        </tr>
                                    ) : (
                                        registrations.data.map((reg) => (
                                            <tr
                                                key={reg.id}
                                                className="transition hover:bg-slate-50/70"
                                            >
                                                <td className="px-4 py-3.5">
                                                    <p className="font-semibold text-slate-900">
                                                        {reg.user?.name ||
                                                            reg.call_name}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {reg.user?.email} •{' '}
                                                        {reg.country || 'India'}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3.5 font-mono text-[11px] font-semibold text-[#49328a]">
                                                    {reg.registration_code ||
                                                        '—'}
                                                </td>
                                                <td className="px-4 py-3.5 text-slate-600">
                                                    {reg.current_step} / 6
                                                </td>
                                                <td className="px-4 py-3.5 text-slate-600">
                                                    {reg.guests_count} guests •{' '}
                                                    {reg.sessions_count}{' '}
                                                    sessions
                                                </td>
                                                <td className="px-4 py-3.5 font-semibold text-slate-900">
                                                    {Number(
                                                        reg.total_amount || 0,
                                                    ).toFixed(2)}{' '}
                                                    {reg.currency}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <StatusBadge
                                                        status={reg.status}
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <PaymentBadge
                                                        status={
                                                            reg.payment_status
                                                        }
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5 text-right">
                                                    <Link
                                                        href={route(
                                                            'admin.registrations.show',
                                                            reg.id,
                                                        )}
                                                        className="inline-flex items-center rounded-lg bg-[#49328a]/10 px-3 py-1.5 text-[11px] font-semibold text-[#49328a] transition hover:bg-[#49328a] hover:text-white"
                                                    >
                                                        View →
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pagination */}
                    {registrations.links?.length > 3 && (
                        <div className="mt-5 flex flex-wrap items-center justify-end gap-1.5">
                            {registrations.links.map((link, i) => (
                                <Link
                                    key={i}
                                    href={link.url || '#'}
                                    preserveState
                                    className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                                        link.active
                                            ? 'bg-[#49328a] text-white'
                                            : link.url
                                              ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                              : 'cursor-not-allowed bg-slate-50 text-slate-300'
                                    }`}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
