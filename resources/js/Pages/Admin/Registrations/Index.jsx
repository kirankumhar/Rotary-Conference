import AdminHubLayout from '@/Layouts/AdminHubLayout';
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
        <AdminHubLayout
            active="registrations"
            title="Conference Registrations"
            subtitle="Manage delegate registrations, payment statuses, and Cloud 9 records."
        >
            {({ isLight }) => (
                <div
                    className={`rounded-[20px] border bg-white p-5 text-slate-900 sm:p-7 ${
                        isLight
                            ? 'border-slate-200/90 shadow-[0_8px_32px_rgba(15,23,42,0.06)]'
                            : 'border-white/15 shadow-[0_16px_44px_rgba(2,6,23,0.45)]'
                    }`}
                >
                    <Head title="Admin — Registrations" />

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
                </div>
            )}
        </AdminHubLayout>
    );
}
