import OfflineEntryLayout from '@/Layouts/OfflineEntryLayout';
import { formatInrAmount } from '@/Utils/cloud9Validation';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

function StatusBadge({ status }) {
    const map = {
        pending_approval: { label: 'Pending Approval', cls: 'bg-amber-50 text-amber-800 ring-amber-600/20' },
        confirmed: { label: 'Approved', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
        rejected: { label: 'Rejected', cls: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
    };
    const item = map[status] || { label: status || 'Pending', cls: 'bg-slate-100 text-slate-700 ring-slate-500/20' };
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${item.cls}`}>
            {item.label}
        </span>
    );
}

function PaymentBadge({ status }) {
    const map = {
        paid: { label: 'Paid', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
        pending_verification: { label: 'Verify Pending', cls: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20' },
        unpaid: { label: 'Pending Payment', cls: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
    };
    const item = map[status] || { label: status || 'Unpaid', cls: 'bg-slate-100 text-slate-600 ring-slate-500/20' };
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${item.cls}`}>
            {item.label}
        </span>
    );
}

export default function Index({ entries, summary, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');

    const applyFilters = (nextSearch, nextStatus) => {
        router.get(
            route('offline-entry.index'),
            { search: nextSearch, status: nextStatus },
            { preserveState: true, replace: true },
        );
    };

    return (
        <OfflineEntryLayout
            active="dashboard"
            title="Offline Delegate Entries"
            subtitle="Only registrations entered by your account are shown here."
            headerActions={
                <Link
                    href={route('offline-entry.create')}
                    className="inline-flex items-center rounded-xl bg-gradient-to-r from-[#49328a] to-[#6d4dd6] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
                >
                    + New Offline Entry
                </Link>
            }
        >
            <Head title="Offline Entry Desk" />

            <div className="space-y-5">
                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                        { label: 'Total Entries', value: summary.total, tone: 'text-[#251c42]' },
                        { label: 'Pending Approval', value: summary.pending_approval, tone: 'text-amber-700' },
                        { label: 'Approved', value: summary.confirmed, tone: 'text-emerald-700' },
                        { label: 'Rejected', value: summary.rejected, tone: 'text-rose-700' },
                    ].map((card) => (
                        <div
                            key={card.label}
                            className="rounded-2xl border border-[#ebe6f7] bg-white p-4 shadow-sm"
                        >
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7c7399]">
                                {card.label}
                            </p>
                            <p className={`mt-2 text-2xl font-extrabold ${card.tone}`}>
                                {card.value}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ebe6f7] bg-white p-4 shadow-sm">
                    <div className="flex flex-wrap gap-1.5">
                        {[
                            { key: 'all', label: 'All' },
                            { key: 'pending_approval', label: 'Pending Approval' },
                            { key: 'confirmed', label: 'Approved' },
                            { key: 'rejected', label: 'Rejected' },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => {
                                    setStatus(tab.key);
                                    applyFilters(search, tab.key);
                                }}
                                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                                    status === tab.key
                                        ? 'bg-[#49328a] text-white'
                                        : 'bg-[#f4f1fb] text-[#4c4270] hover:bg-[#e8e2f8]'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters(search, status);
                        }}
                        className="flex w-full gap-2 sm:w-auto"
                    >
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search name, email, phone, club..."
                            className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3.5 text-xs focus:border-[#49328a] focus:bg-white focus:outline-none sm:w-64"
                        />
                        <button
                            type="submit"
                            className="h-10 rounded-xl bg-[#49328a] px-4 text-xs font-bold text-white"
                        >
                            Search
                        </button>
                    </form>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border border-[#ebe6f7] bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-xs">
                            <thead className="border-b border-[#ebe6f7] bg-[#faf8fe] text-[#6d6488]">
                                <tr>
                                    <th className="px-4 py-3 font-bold">Delegate</th>
                                    <th className="px-4 py-3 font-bold">Reg. Code</th>
                                    <th className="px-4 py-3 font-bold">Category</th>
                                    <th className="px-4 py-3 font-bold">Amount</th>
                                    <th className="px-4 py-3 font-bold">Payment</th>
                                    <th className="px-4 py-3 font-bold">Approval</th>
                                    <th className="px-4 py-3 text-right font-bold">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#f1ecf9]">
                                {entries.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10 text-center text-[#7c7399]">
                                            No offline entries yet. Click{' '}
                                            <Link
                                                href={route('offline-entry.create')}
                                                className="font-bold text-[#49328a] underline"
                                            >
                                                + New Offline Entry
                                            </Link>{' '}
                                            to add one.
                                        </td>
                                    </tr>
                                ) : (
                                    entries.data.map((entry) => (
                                        <tr key={entry.id} className="hover:bg-[#faf8fe]">
                                            <td className="px-4 py-3.5">
                                                <p className="font-bold text-[#251c42]">
                                                    {entry.user?.name || entry.call_name}
                                                </p>
                                                <p className="text-[11px] text-[#7c7399]">
                                                    {entry.user?.email} · {entry.phone}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5 font-mono text-[11px] font-bold text-[#49328a]">
                                                {entry.registration_code || 'Pending'}
                                            </td>
                                            <td className="px-4 py-3.5 capitalize text-[#4c4270]">
                                                {String(entry.registration_type || '').replace(/_/g, ' ')}
                                                <span className="block text-[10px] text-[#8a80a8]">
                                                    {entry.guests_count} guest(s)
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 font-bold text-[#251c42]">
                                                {formatInrAmount(entry.total_amount)}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <PaymentBadge status={entry.payment_status} />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <StatusBadge status={entry.status} />
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <Link
                                                    href={route('offline-entry.show', entry.id)}
                                                    className="inline-flex rounded-lg bg-[#f4f1fb] px-3 py-1.5 text-[11px] font-bold text-[#49328a] hover:bg-[#49328a] hover:text-white"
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

                {entries.links?.length > 3 && (
                    <div className="flex flex-wrap justify-end gap-1.5">
                        {entries.links.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url || '#'}
                                preserveState
                                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                                    link.active
                                        ? 'bg-[#49328a] text-white'
                                        : link.url
                                          ? 'bg-white text-[#4c4270] ring-1 ring-[#e3dcf5] hover:bg-[#f4f1fb]'
                                          : 'cursor-not-allowed bg-slate-100 text-slate-400'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </OfflineEntryLayout>
    );
}
