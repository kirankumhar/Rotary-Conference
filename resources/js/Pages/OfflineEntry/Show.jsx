import OfflineEntryLayout from '@/Layouts/OfflineEntryLayout';
import { formatInrAmount } from '@/Utils/cloud9Validation';
import { Head, Link } from '@inertiajs/react';

export default function Show({ registration, status }) {
    const payment = registration.payments?.[0];
    const badge =
        registration.status === 'confirmed'
            ? { label: 'Approved by Admin', cls: 'bg-emerald-100 text-emerald-800' }
            : registration.status === 'rejected'
              ? { label: 'Rejected by Admin', cls: 'bg-rose-100 text-rose-800' }
              : { label: 'Pending Admin Approval', cls: 'bg-amber-100 text-amber-800' };

    return (
        <OfflineEntryLayout
            active="dashboard"
            title={registration.user?.name || registration.call_name}
            subtitle={`Offline Entry #${registration.id}`}
            headerActions={
                <Link
                    href={route('offline-entry.index')}
                    className="rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-4 py-2 text-xs font-bold text-[#49328a]"
                >
                    ← Back to My Entries
                </Link>
            }
        >
            <Head title="Offline Entry Details" />

            <div className="space-y-5">
                {status && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
                        {status}
                    </div>
                )}

                {registration.status === 'rejected' && registration.rejection_reason && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                        <p className="font-extrabold">Rejection Reason:</p>
                        <p className="mt-1">{registration.rejection_reason}</p>
                    </div>
                )}

                <section className="rounded-2xl border border-[#ebe6f7] bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-[#7c7399]">
                                Approval Status
                            </p>
                            <span className={`mt-1.5 inline-block rounded-full px-3 py-1 text-xs font-extrabold ${badge.cls}`}>
                                {badge.label}
                            </span>
                        </div>
                        <div className="text-right">
                            <p className="text-xs font-bold uppercase tracking-wider text-[#7c7399]">
                                Registration Code
                            </p>
                            <p className="mt-1 font-mono text-sm font-extrabold text-[#49328a]">
                                {registration.registration_code || 'Generated after approval'}
                            </p>
                        </div>
                    </div>
                </section>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <section className="rounded-2xl border border-[#ebe6f7] bg-white p-5 shadow-sm">
                        <h2 className="text-sm font-extrabold text-[#251c42]">Delegate Information</h2>
                        <dl className="mt-3 space-y-2 text-xs">
                            <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Name</dt><dd className="font-bold">{registration.user?.name}</dd></div>
                            <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Email</dt><dd className="font-bold">{registration.user?.email}</dd></div>
                            <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Phone</dt><dd className="font-bold">{registration.phone}</dd></div>
                            <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Type</dt><dd className="font-bold capitalize">{String(registration.participant_type).replace(/_/g, ' ')}</dd></div>
                            <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Category</dt><dd className="font-bold capitalize">{String(registration.registration_type || '').replace(/_/g, ' ')}</dd></div>
                            <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Phase</dt><dd className="font-bold capitalize">{String(registration.pricing_phase || '').replace(/_/g, ' ')}</dd></div>
                            {registration.club && (
                                <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Club</dt><dd className="font-bold">{registration.club}</dd></div>
                            )}
                            <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Location</dt><dd className="font-bold">{[registration.city, registration.state, registration.country].filter(Boolean).join(', ')}</dd></div>
                        </dl>
                    </section>

                    <section className="rounded-2xl border border-[#ebe6f7] bg-white p-5 shadow-sm">
                        <h2 className="text-sm font-extrabold text-[#251c42]">Payment Summary</h2>
                        <dl className="mt-3 space-y-2 text-xs">
                            <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Total Amount</dt><dd className="font-extrabold text-[#49328a]">{formatInrAmount(registration.total_amount)}</dd></div>
                            <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Payment Status</dt><dd className="font-bold capitalize">{String(registration.payment_status).replace(/_/g, ' ')}</dd></div>
                            {payment ? (
                                <>
                                    <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Mode</dt><dd className="font-bold uppercase">{payment.payment_mode}</dd></div>
                                    <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Reference</dt><dd className="font-mono font-bold">{payment.gateway_reference || '—'}</dd></div>
                                </>
                            ) : (
                                <div className="flex justify-between gap-2"><dt className="text-[#7c7399]">Payment Details</dt><dd className="font-bold text-rose-700">Pending Payment</dd></div>
                            )}
                            {registration.offline_remarks && (
                                <div className="border-t border-[#f1ecf9] pt-2">
                                    <dt className="text-[#7c7399]">Remarks</dt>
                                    <dd className="mt-1 font-medium text-[#251c42]">{registration.offline_remarks}</dd>
                                </div>
                            )}
                        </dl>
                    </section>
                </div>

                {registration.guests?.length > 0 && (
                    <section className="rounded-2xl border border-[#ebe6f7] bg-white p-5 shadow-sm">
                        <h2 className="text-sm font-extrabold text-[#251c42]">
                            Accompanying Guests ({registration.guests.length})
                        </h2>
                        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {registration.guests.map((g) => (
                                <div key={g.id} className="rounded-xl border border-[#ebe6f7] bg-[#faf8fe] px-3.5 py-2.5 text-xs">
                                    <p className="font-bold text-[#251c42]">{g.full_name}</p>
                                    <p className="text-[11px] text-[#7c7399]">
                                        {g.relationship} · {g.dietary_restriction || '—'}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </OfflineEntryLayout>
    );
}
