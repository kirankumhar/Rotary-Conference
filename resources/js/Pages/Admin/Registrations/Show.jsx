import AdminHubLayout from '@/Layouts/AdminHubLayout';
import { Head, Link } from '@inertiajs/react';

export default function Show({ registration }) {
    const user = registration.user;
    const guests = registration.guests || [];
    const sessions = registration.sessions || [];
    const downloadLogs = registration.download_logs || [];
    const payments = registration.payments || [];

    return (
        <AdminHubLayout
            active="registrations"
            title={user?.name || registration.call_name || 'Registration Detail'}
            subtitle={`Registration ${registration.registration_code || `#${registration.id}`}`}
        >
            {({ isLight }) => (
                <div
                    className={`rounded-[20px] border bg-white p-5 text-slate-900 sm:p-7 ${
                        isLight
                            ? 'border-slate-200/90 shadow-[0_8px_32px_rgba(15,23,42,0.06)]'
                            : 'border-white/15 shadow-[0_16px_44px_rgba(2,6,23,0.45)]'
                    }`}
                >
                    <Head
                        title={`Registration ${registration.registration_code || `#${registration.id}`}`}
                    />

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
                                <span
                                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                                        registration.participant_type === 'non_rotarian'
                                            ? 'bg-amber-100 text-amber-800'
                                            : 'bg-indigo-100 text-indigo-800'
                                    }`}
                                >
                                    {registration.participant_type === 'non_rotarian'
                                        ? 'Non-Rotarian Guest'
                                        : 'Rotarian'}
                                </span>
                                <span
                                    className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${
                                        registration.payment_status === 'paid'
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-rose-100 text-rose-700'
                                    }`}
                                >
                                    {registration.payment_status || 'UNPAID'}
                                </span>
                            </div>
                            <p className="mt-1.5 text-xs text-slate-500">
                                {user?.email} • Step{' '}
                                {Math.min(4, registration.current_step || 1)} of 4 • Status:{' '}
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
                                        Participant Type
                                    </dt>
                                    <dd className="font-semibold text-slate-900">
                                        {registration.participant_type === 'non_rotarian'
                                            ? 'Non-Rotarian Guest'
                                            : 'Rotarian'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">
                                        Call Name (Badge)
                                    </dt>
                                    <dd className="font-semibold text-slate-900">
                                        {registration.call_name || '—'}
                                    </dd>
                                </div>
                                {registration.participant_type !== 'non_rotarian' && (
                                    <>
                                        <div className="flex justify-between gap-4">
                                            <dt className="text-slate-500">Club</dt>
                                            <dd className="font-semibold text-slate-900">
                                                {registration.club || '—'}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <dt className="text-slate-500">
                                                Designation 2027-28
                                            </dt>
                                            <dd className="font-medium text-slate-800">
                                                {registration.designation_2027_28 || '—'}
                                            </dd>
                                        </div>
                                    </>
                                )}
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">WhatsApp</dt>
                                    <dd className="font-semibold text-slate-900">
                                        {registration.whatsapp || registration.phone || '—'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">
                                        Alternate Contact
                                    </dt>
                                    <dd className="font-medium text-slate-800">
                                        {registration.alternate_contact || '—'}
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
                                        {registration.dietary_restriction || '—'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-slate-500">
                                        First District Conference
                                    </dt>
                                    <dd className="font-medium text-slate-800">
                                        {registration.first_district_conference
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

                    {/* PDF Download Logs */}
                    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-sm font-bold text-[#251c42]">
                                PDF Download Logs ({downloadLogs.length})
                            </h2>
                            <span className="text-[11px] text-slate-500">
                                Date, time &amp; user history
                            </span>
                        </div>

                        {downloadLogs.length === 0 ? (
                            <p className="mt-3 text-slate-500">
                                No PDF downloads recorded yet.
                            </p>
                        ) : (
                            <div className="mt-3 overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
                                            <th className="py-2 pr-4">User</th>
                                            <th className="py-2 pr-4">
                                                Document
                                            </th>
                                            <th className="py-2 pr-4">
                                                Date &amp; Time
                                            </th>
                                            <th className="py-2">IP Address</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {downloadLogs.map((log) => (
                                            <tr key={log.id}>
                                                <td className="py-2.5 pr-4">
                                                    <p className="font-semibold text-slate-900">
                                                        {log.user?.name ||
                                                            registration.user
                                                                ?.name}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {log.user?.email ||
                                                            registration.user
                                                                ?.email}
                                                    </p>
                                                </td>
                                                <td className="py-2.5 pr-4 font-medium text-[#49328a]">
                                                    {log.document_type ===
                                                    'confirmation_pdf'
                                                        ? 'Confirmation PDF'
                                                        : log.document_type}
                                                </td>
                                                <td className="py-2.5 pr-4 text-slate-700">
                                                    {log.downloaded_at
                                                        ? new Date(
                                                              log.downloaded_at,
                                                          ).toLocaleString()
                                                        : '—'}
                                                </td>
                                                <td className="py-2.5 font-mono text-[11px] text-slate-500">
                                                    {log.ip_address || '—'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </AdminHubLayout>
    );
}
