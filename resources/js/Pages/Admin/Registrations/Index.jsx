import AdminHubLayout from '@/Layouts/AdminHubLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

function StatusBadge({ status, isLight }) {
    const styles = isLight
        ? {
              confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
              pending_approval: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
              submitted: 'bg-amber-50 text-amber-700 ring-amber-600/20',
              rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',
              draft: 'bg-slate-100 text-slate-600 ring-slate-500/20',
          }
        : {
              confirmed: 'bg-emerald-500/20 text-emerald-300 ring-emerald-400/30',
              pending_approval: 'bg-indigo-500/20 text-indigo-300 ring-indigo-400/30',
              submitted: 'bg-amber-500/20 text-amber-300 ring-amber-400/30',
              rejected: 'bg-rose-500/20 text-rose-300 ring-rose-400/30',
              draft: 'bg-white/10 text-[#c4c0d8] ring-white/15',
          };

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ${
                styles[status] || styles.draft
            }`}
        >
            {String(status || '').replace(/_/g, ' ')}
        </span>
    );
}

function PaymentBadge({ status, isLight }) {
    const styles = isLight
        ? {
              paid: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
              pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
              pending_verification: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
              unpaid: 'bg-rose-50 text-rose-700 ring-rose-600/20',
          }
        : {
              paid: 'bg-emerald-500/20 text-emerald-300 ring-emerald-400/30',
              pending: 'bg-amber-500/20 text-amber-300 ring-amber-400/30',
              pending_verification: 'bg-indigo-500/20 text-indigo-300 ring-indigo-400/30',
              unpaid: 'bg-rose-500/20 text-rose-300 ring-rose-400/30',
          };

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ${
                styles[status] || styles.unpaid
            }`}
        >
            {String(status || '').replace(/_/g, ' ')}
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
                    className={`w-full min-w-0 overflow-hidden rounded-[20px] border p-4 sm:p-7 ${
                        isLight
                            ? 'border-slate-200/90 bg-white text-slate-900 shadow-[0_8px_32px_rgba(15,23,42,0.06)]'
                            : 'border-white/[0.08] bg-[#0c0c12]/90 text-[#f5f3fa] shadow-[0_16px_44px_rgba(0,0,0,0.65)] backdrop-blur-xl'
                    }`}
                >
                    <Head title="Admin — Registrations" />

                    <div
                        className={`flex flex-wrap items-center justify-between gap-4 border-b pb-6 ${
                            isLight ? 'border-slate-100' : 'border-white/10'
                        }`}
                    >
                        <div>
                            <h1
                                className={`text-2xl font-bold tracking-tight ${
                                    isLight ? 'text-[#251c42]' : 'text-white'
                                }`}
                            >
                                Conference Registrations
                            </h1>
                            <p
                                className={`mt-1 text-xs ${
                                    isLight ? 'text-slate-500' : 'text-[#c4c0d8]/65'
                                }`}
                            >
                                View and inspect all attendee registrations,
                                guests, sessions, and payments.
                            </p>
                        </div>

                        <Link
                            href={route('admin.dashboard')}
                            className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                                isLight
                                    ? 'border-slate-200 bg-slate-50 text-[#49328a] hover:bg-slate-100'
                                    : 'border-white/10 bg-white/[0.06] text-[#e5e2f0] hover:bg-white/10'
                            }`}
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>

                    {/* Summary Cards */}
                    <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <div
                            className={`rounded-2xl border p-4 ${
                                isLight
                                    ? 'border-slate-200/80 bg-slate-50/50'
                                    : 'border-white/[0.08] bg-[#13131b]'
                            }`}
                        >
                            <p
                                className={`text-[11px] font-semibold uppercase tracking-wider ${
                                    isLight ? 'text-slate-400' : 'text-[#c4c0d8]/60'
                                }`}
                            >
                                Total Registrations
                            </p>
                            <p
                                className={`mt-2 text-2xl font-bold ${
                                    isLight ? 'text-[#251c42]' : 'text-white'
                                }`}
                            >
                                {summary.total}
                            </p>
                        </div>
                        <div
                            className={`rounded-2xl border p-4 ${
                                isLight
                                    ? 'border-emerald-200/70 bg-emerald-50/50'
                                    : 'border-emerald-500/25 bg-emerald-500/10'
                            }`}
                        >
                            <p
                                className={`text-[11px] font-semibold uppercase tracking-wider ${
                                    isLight ? 'text-emerald-700' : 'text-emerald-300'
                                }`}
                            >
                                Confirmed (Paid)
                            </p>
                            <p
                                className={`mt-2 text-2xl font-bold ${
                                    isLight ? 'text-emerald-800' : 'text-emerald-200'
                                }`}
                            >
                                {summary.confirmed}
                            </p>
                        </div>
                        <div
                            className={`rounded-2xl border p-4 ${
                                isLight
                                    ? 'border-amber-200/70 bg-amber-50/50'
                                    : 'border-amber-500/25 bg-amber-500/10'
                            }`}
                        >
                            <p
                                className={`text-[11px] font-semibold uppercase tracking-wider ${
                                    isLight ? 'text-amber-700' : 'text-amber-300'
                                }`}
                            >
                                Pay Later (Submitted)
                            </p>
                            <p
                                className={`mt-2 text-2xl font-bold ${
                                    isLight ? 'text-amber-800' : 'text-amber-200'
                                }`}
                            >
                                {summary.submitted}
                            </p>
                        </div>
                        <div
                            className={`rounded-2xl border p-4 ${
                                isLight
                                    ? 'border-slate-200/80 bg-slate-50/50'
                                    : 'border-white/[0.08] bg-[#13131b]'
                            }`}
                        >
                            <p
                                className={`text-[11px] font-semibold uppercase tracking-wider ${
                                    isLight ? 'text-slate-400' : 'text-[#c4c0d8]/60'
                                }`}
                            >
                                In Progress (Draft)
                            </p>
                            <p
                                className={`mt-2 text-2xl font-bold ${
                                    isLight ? 'text-slate-700' : 'text-white'
                                }`}
                            >
                                {summary.draft}
                            </p>
                        </div>
                    </div>

                    {/* Search & Filter Bar */}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {['all', 'pending_approval', 'confirmed', 'submitted', 'rejected', 'draft'].map(
                                (item) => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => handleStatusChange(item)}
                                        className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
                                            status === item
                                                ? isLight
                                                    ? 'bg-[#49328a] text-white shadow-sm'
                                                    : 'bg-[#7c3aed] text-white shadow-sm'
                                                : isLight
                                                  ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                  : 'bg-white/[0.06] text-[#c4c0d8] hover:bg-white/10 hover:text-white'
                                        }`}
                                    >
                                        {item.replace(/_/g, ' ')}
                                        {item === 'pending_approval' && summary.pending_approval > 0
                                            ? ` (${summary.pending_approval})`
                                            : ''}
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
                                className={`h-10 w-full rounded-xl border px-3.5 text-xs focus:outline-none focus:ring-2 sm:w-64 ${
                                    isLight
                                        ? 'border-slate-200 bg-slate-50 text-slate-800 focus:border-[#49328a] focus:bg-white focus:ring-[#49328a]/15'
                                        : 'border-white/10 bg-white/[0.06] text-white placeholder-white/45 focus:border-[#a855f7] focus:ring-[#a855f7]/20'
                                }`}
                            />
                            <button
                                type="submit"
                                className={`h-10 rounded-xl px-4 text-xs font-semibold text-white transition ${
                                    isLight
                                        ? 'bg-[#49328a] hover:bg-[#3a2575]'
                                        : 'bg-[#7c3aed] hover:bg-[#6d28d9]'
                                }`}
                            >
                                Search
                            </button>
                        </form>
                    </div>

                    {/* Registrations Table */}
                    <div
                        className={`mt-5 w-full min-w-0 overflow-hidden rounded-2xl border ${
                            isLight ? 'border-slate-200' : 'border-white/[0.08]'
                        }`}
                    >
                        <div className="w-full overflow-x-auto">
                            <table className="w-full min-w-[720px] text-left text-xs">
                                <thead
                                    className={`border-b ${
                                        isLight
                                            ? 'border-slate-200 bg-slate-50 text-slate-500'
                                            : 'border-white/[0.08] bg-[#13131b] text-[#c4c0d8]/75'
                                    }`}
                                >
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
                                <tbody
                                    className={`divide-y ${
                                        isLight
                                            ? 'divide-slate-100 bg-white'
                                            : 'divide-white/[0.06] bg-transparent'
                                    }`}
                                >
                                    {registrations.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className={`px-4 py-8 text-center ${
                                                    isLight ? 'text-slate-500' : 'text-[#c4c0d8]/65'
                                                }`}
                                            >
                                                No registrations found.
                                            </td>
                                        </tr>
                                    ) : (
                                        registrations.data.map((reg) => (
                                            <tr
                                                key={reg.id}
                                                className={`transition ${
                                                    isLight
                                                        ? 'hover:bg-slate-50/70'
                                                        : 'hover:bg-white/[0.04]'
                                                }`}
                                            >
                                                <td className="px-4 py-3.5">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <p
                                                            className={`font-semibold ${
                                                                isLight ? 'text-slate-900' : 'text-white'
                                                            }`}
                                                        >
                                                            {reg.user?.name ||
                                                                reg.call_name}
                                                        </p>
                                                        {reg.entry_source === 'offline' && (
                                                            <span
                                                                title={
                                                                    reg.created_by?.name
                                                                        ? `Entered by ${reg.created_by.name}`
                                                                        : 'Offline Entry'
                                                                }
                                                                className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800"
                                                            >
                                                                Offline
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p
                                                        className={`text-[11px] ${
                                                            isLight ? 'text-slate-500' : 'text-[#c4c0d8]/65'
                                                        }`}
                                                    >
                                                        {reg.user?.email} •{' '}
                                                        {reg.country || 'India'}
                                                    </p>
                                                </td>
                                                <td
                                                    className={`px-4 py-3.5 font-mono text-[11px] font-semibold ${
                                                        isLight ? 'text-[#49328a]' : 'text-[#d8b4fe]'
                                                    }`}
                                                >
                                                    {reg.registration_code ||
                                                        '—'}
                                                </td>
                                                <td
                                                    className={`px-4 py-3.5 ${
                                                        isLight ? 'text-slate-600' : 'text-[#c4c0d8]'
                                                    }`}
                                                >
                                                    {reg.current_step} / 6
                                                </td>
                                                <td
                                                    className={`px-4 py-3.5 ${
                                                        isLight ? 'text-slate-600' : 'text-[#c4c0d8]'
                                                    }`}
                                                >
                                                    {reg.guests_count} guests •{' '}
                                                    {reg.sessions_count}{' '}
                                                    sessions
                                                </td>
                                                <td
                                                    className={`px-4 py-3.5 font-semibold ${
                                                        isLight ? 'text-slate-900' : 'text-white'
                                                    }`}
                                                >
                                                    {Number(
                                                        reg.total_amount || 0,
                                                    ).toFixed(2)}{' '}
                                                    {reg.currency}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <StatusBadge
                                                        status={reg.status}
                                                        isLight={isLight}
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <PaymentBadge
                                                        status={
                                                            reg.payment_status
                                                        }
                                                        isLight={isLight}
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5 text-right">
                                                    <Link
                                                        href={route(
                                                            'admin.registrations.show',
                                                            reg.id,
                                                        )}
                                                        className={`inline-flex items-center rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
                                                            isLight
                                                                ? 'bg-[#49328a]/10 text-[#49328a] hover:bg-[#49328a] hover:text-white'
                                                                : 'bg-white/10 text-[#e5e2f0] hover:bg-[#7c3aed] hover:text-white'
                                                        }`}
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
                                            ? isLight
                                                ? 'bg-[#49328a] text-white'
                                                : 'bg-[#7c3aed] text-white'
                                            : link.url
                                              ? isLight
                                                  ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                                  : 'bg-white/[0.06] text-[#c4c0d8] hover:bg-white/10 hover:text-white'
                                              : isLight
                                                ? 'cursor-not-allowed bg-slate-50 text-slate-300'
                                                : 'cursor-not-allowed bg-white/[0.03] text-white/25'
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
