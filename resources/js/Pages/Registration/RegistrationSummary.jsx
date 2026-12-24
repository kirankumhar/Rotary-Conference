import { toast } from '@/Components/Toaster';
import { Link, usePage } from '@inertiajs/react';

function formatMoney(amount, currency = 'INR') {
    const value = Number(amount || 0);
    return `${value.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })} ${currency}`;
}

function formatDateTime(value) {
    if (!value) return 'N/A';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return 'N/A';
    return d.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function InfoRow({ label, value, isLight }) {
    return (
        <div
            className={`flex flex-col justify-between gap-0.5 border-b py-2.5 last:border-b-0 sm:flex-row sm:items-center sm:gap-4 ${
                isLight ? 'border-slate-200/70' : 'border-white/10'
            }`}
        >
            <span
                className={`text-xs font-medium ${
                    isLight ? 'text-slate-500' : 'text-[#dee6ff]/65'
                }`}
            >
                {label}
            </span>
            <span
                className={`text-xs font-semibold sm:text-right ${
                    isLight ? 'text-slate-900' : 'text-white'
                }`}
            >
                {value || 'N/A'}
            </span>
        </div>
    );
}

export default function RegistrationSummary({
    registration,
    user,
    cloud9,
    isLight,
}) {
    const { features = {} } = usePage().props;
    const isPaid = registration.payment_status === 'paid';
    const currency = registration.currency || 'INR';
    const guests = registration.guests || [];
    const sessions = registration.sessions || [];
    const payments = registration.payments || [];
    const latestPaidPayment =
        payments.find((p) => p.status === 'paid' || p.status === 'success') ||
        payments[0] ||
        null;

    const selectedHotel = (cloud9?.hotels || []).find(
        (h) => h.key === registration.hotel_option,
    );
    const selectedType = (cloud9?.registration_types || []).find(
        (t) => t.key === registration.registration_type,
    );

    const guestsTotal = guests.reduce(
        (sum, g) => sum + Number(g.fee || 0),
        0,
    );
    const sessionsTotal = sessions.reduce(
        (sum, s) => sum + Number(s.pivot?.price_at_booking ?? s.price ?? 0),
        0,
    );
    const hotelAmount = Number(registration.hotel_amount || 0);
    const baseFee = Number(registration.base_fee || 0);

    const cardClass = isLight
        ? 'rounded-[20px] border border-white/90 bg-white/85 p-5 shadow-[0_10px_32px_rgba(80,60,160,0.08)] backdrop-blur-xl sm:p-6'
        : 'rounded-[20px] border border-white/10 bg-[#0c0c12]/90 p-5 shadow-[0_10px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-6';

    const copyCode = async () => {
        if (!registration.registration_code) return;
        try {
            await navigator.clipboard.writeText(registration.registration_code);
            toast.success('Registration code copied!');
        } catch {
            toast.info(`Code: ${registration.registration_code}`);
        }
    };

    const address = [
        registration.address_line,
        registration.city,
        registration.state,
        registration.postal_code,
        registration.country,
    ]
        .filter(Boolean)
        .join(', ');

    return (
        <div className="w-full min-w-0 space-y-4">
            {/* Hero Status Banner */}
            <section
                className={`rounded-[20px] border p-5 backdrop-blur-xl sm:p-6 ${
                    isPaid
                        ? isLight
                            ? 'border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50/70 text-emerald-950'
                            : 'border-emerald-400/35 bg-gradient-to-br from-emerald-500/15 to-teal-500/10 text-emerald-50'
                        : isLight
                          ? 'border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50/70 text-amber-950'
                          : 'border-amber-400/35 bg-gradient-to-br from-amber-500/15 to-orange-500/10 text-amber-50'
                }`}
            >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${
                                isPaid
                                    ? isLight
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-400/40'
                                    : isLight
                                      ? 'bg-amber-500 text-white'
                                      : 'bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40'
                            }`}
                        >
                            <span>{isPaid ? '✓' : '•'}</span>
                            {isPaid
                                ? 'Registration Confirmed & Paid'
                                : 'Final Submitted — Payment Pending'}
                        </span>

                        <h2 className="mt-2.5 text-lg font-bold tracking-tight sm:text-xl">
                            {user?.name || 'Delegate'}
                        </h2>

                        <p
                            className={`mt-1 text-xs ${
                                isLight ? 'text-slate-600' : 'text-white/75'
                            }`}
                        >
                            Submitted on{' '}
                            <strong>
                                {formatDateTime(registration.final_submitted_at)}
                            </strong>
                        </p>
                    </div>

                    {registration.registration_code && (
                        <div
                            className={`flex shrink-0 items-center gap-3 rounded-2xl border px-4 py-3 ${
                                isLight
                                    ? 'border-white bg-white/80'
                                    : 'border-white/15 bg-black/25'
                            }`}
                        >
                            <div>
                                <p
                                    className={`text-[10px] font-bold uppercase tracking-wider ${
                                        isLight
                                            ? 'text-slate-500'
                                            : 'text-white/60'
                                    }`}
                                >
                                    Registration Code
                                </p>
                                <p
                                    className={`mt-0.5 font-mono text-base font-extrabold tracking-wide ${
                                        isLight
                                            ? 'text-[#3b2d86]'
                                            : 'text-[#f2bd48]'
                                    }`}
                                >
                                    {registration.registration_code}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={copyCode}
                                className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
                                    isLight
                                        ? 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                        : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                                }`}
                            >
                                Copy
                            </button>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <a
                        href={route('registration.confirmation-pdf')}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-4 py-2.5 text-xs font-bold text-[#081230] shadow-[0_6px_20px_rgba(242,189,72,0.28)] transition hover:brightness-105"
                    >
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"
                            />
                        </svg>
                        Download Confirmation PDF
                    </a>

                    {isPaid && (
                        <Link
                            href={route('passes.index')}
                            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                                isLight
                                    ? 'border-emerald-300 bg-white text-emerald-700 hover:bg-emerald-50'
                                    : 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                            }`}
                        >
                            View My Passes
                        </Link>
                    )}

                    {features?.id_card_enabled && (
                        <Link
                            href={route('id-card')}
                            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                                isLight
                                    ? 'border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50'
                                    : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                            }`}
                        >
                            View Digital ID Card
                        </Link>
                    )}

                    <Link
                        href={route('dashboard')}
                        className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                            isLight
                                ? 'border-slate-200 bg-white/80 text-slate-700 hover:bg-white'
                                : 'border-white/15 bg-white/[0.06] text-white/90 hover:bg-white/15'
                        }`}
                    >
                        ← Back to Dashboard
                    </Link>
                </div>
            </section>

            {/* Details Grid */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Personal Details */}
                <section className={cardClass}>
                    <h3
                        className={`mb-3 text-sm font-bold ${
                            isLight ? 'text-slate-900' : 'text-white'
                        }`}
                    >
                        Personal Details
                    </h3>
                    <div>
                        <InfoRow
                            label="Full Name"
                            value={user?.name}
                            isLight={isLight}
                        />
                        <InfoRow
                            label="Badge / Call Name"
                            value={registration.call_name || user?.name}
                            isLight={isLight}
                        />
                        <InfoRow
                            label="Participant Type"
                            value={
                                registration.participant_type === 'rotaractor'
                                    ? 'Rotaractor'
                                    : registration.participant_type === 'non_rotarian'
                                      ? 'Non-Rotarian'
                                      : 'Rotarian'
                            }
                            isLight={isLight}
                        />
                        {registration.club && (
                            <InfoRow
                                label="Club"
                                value={registration.club}
                                isLight={isLight}
                            />
                        )}
                        {registration.designation_2027_28 && (
                            <InfoRow
                                label="Designation"
                                value={registration.designation_2027_28}
                                isLight={isLight}
                            />
                        )}
                        <InfoRow
                            label="Email"
                            value={user?.email}
                            isLight={isLight}
                        />
                        <InfoRow
                            label="Phone / WhatsApp"
                            value={
                                [registration.phone, registration.whatsapp]
                                    .filter(Boolean)
                                    .filter((v, i, a) => a.indexOf(v) === i)
                                    .join(' / ') || 'N/A'
                            }
                            isLight={isLight}
                        />
                        <InfoRow
                            label="Address"
                            value={address || 'N/A'}
                            isLight={isLight}
                        />
                        <InfoRow
                            label="Dietary Preference"
                            value={registration.dietary_restriction || 'None'}
                            isLight={isLight}
                        />
                        <InfoRow
                            label="Emergency Contact"
                            value={
                                registration.emergency_contact_name
                                    ? `${registration.emergency_contact_name}${
                                          registration.emergency_contact_phone
                                              ? ` (${registration.emergency_contact_phone})`
                                              : ''
                                      }`
                                    : 'N/A'
                            }
                            isLight={isLight}
                        />
                    </div>
                </section>

                {/* Payment & Fee Breakdown */}
                <section className={cardClass}>
                    <h3
                        className={`mb-3 text-sm font-bold ${
                            isLight ? 'text-slate-900' : 'text-white'
                        }`}
                    >
                        Payment &amp; Fee Summary
                    </h3>
                    <div>
                        <InfoRow
                            label="Registration Category"
                            value={
                                selectedType?.label ||
                                (registration.registration_type
                                    ? registration.registration_type.replaceAll('_', ' ')
                                    : 'Standard Delegate')
                            }
                            isLight={isLight}
                        />
                        <InfoRow
                            label="Base Fee"
                            value={formatMoney(baseFee, currency)}
                            isLight={isLight}
                        />
                        <InfoRow
                            label={`Accompanying Guests (${guests.length})`}
                            value={formatMoney(guestsTotal, currency)}
                            isLight={isLight}
                        />
                        {hotelAmount > 0 && (
                            <InfoRow
                                label={`Hotel Charges${
                                    registration.hotel_rooms
                                        ? ` (${registration.hotel_rooms} room${
                                              registration.hotel_rooms > 1
                                                  ? 's'
                                                  : ''
                                          })`
                                        : ''
                                }`}
                                value={formatMoney(hotelAmount, currency)}
                                isLight={isLight}
                            />
                        )}
                        {sessions.length > 0 && (
                            <InfoRow
                                label={`Sessions (${sessions.length})`}
                                value={formatMoney(sessionsTotal, currency)}
                                isLight={isLight}
                            />
                        )}
                        <InfoRow
                            label="Payment Status"
                            value={`${(registration.payment_option || 'N/A')
                                .replaceAll('_', ' ')
                                .toUpperCase()} · ${String(
                                registration.payment_status || 'unpaid',
                            ).toUpperCase()}`}
                            isLight={isLight}
                        />
                        {latestPaidPayment?.transaction_id && (
                            <InfoRow
                                label="Transaction ID"
                                value={latestPaidPayment.transaction_id}
                                isLight={isLight}
                            />
                        )}
                        {latestPaidPayment?.paid_at && (
                            <InfoRow
                                label="Payment Date"
                                value={formatDateTime(latestPaidPayment.paid_at)}
                                isLight={isLight}
                            />
                        )}
                    </div>

                    <div
                        className={`mt-3 flex items-center justify-between rounded-xl border px-4 py-3 ${
                            isLight
                                ? 'border-indigo-200 bg-indigo-50/70 text-[#1c1548]'
                                : 'border-[#f2bd48]/30 bg-[#f2bd48]/10 text-[#f2bd48]'
                        }`}
                    >
                        <span className="text-xs font-bold uppercase tracking-wide">
                            Total Amount
                        </span>
                        <span className="text-base font-extrabold">
                            {formatMoney(registration.total_amount, currency)}
                        </span>
                    </div>
                </section>
            </div>

            {/* Accompanying Guests */}
            {guests.length > 0 && (
                <section className={cardClass}>
                    <h3
                        className={`mb-3 text-sm font-bold ${
                            isLight ? 'text-slate-900' : 'text-white'
                        }`}
                    >
                        Accompanying Guests ({guests.length})
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[460px] text-left text-xs">
                            <thead>
                                <tr
                                    className={`border-b text-[11px] uppercase tracking-wider ${
                                        isLight
                                            ? 'border-slate-200 text-slate-500'
                                            : 'border-white/10 text-[#dee6ff]/60'
                                    }`}
                                >
                                    <th className="py-2 pr-3 font-semibold">
                                        Guest Name
                                    </th>
                                    <th className="py-2 pr-3 font-semibold">
                                        Relationship
                                    </th>
                                    <th className="py-2 pr-3 font-semibold">
                                        Dietary
                                    </th>
                                    <th className="py-2 text-right font-semibold">
                                        Fee
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {guests.map((guest) => {
                                    const isSpouseIncluded =
                                        Number(guest.fee || 0) === 0 &&
                                        String(guest.relationship || '')
                                            .toLowerCase()
                                            .includes('spouse');

                                    return (
                                        <tr
                                            key={guest.id}
                                            className={`border-b last:border-b-0 ${
                                                isLight
                                                    ? 'border-slate-100 text-slate-800'
                                                    : 'border-white/5 text-white/90'
                                            }`}
                                        >
                                            <td className="py-2.5 pr-3 font-semibold">
                                                {guest.full_name}
                                            </td>
                                            <td className="py-2.5 pr-3">
                                                {guest.relationship ||
                                                    guest.guest_type ||
                                                    'Guest'}
                                            </td>
                                            <td className="py-2.5 pr-3">
                                                {guest.dietary_restriction ||
                                                    'None'}
                                            </td>
                                            <td className="py-2.5 text-right font-semibold">
                                                {isSpouseIncluded ? (
                                                    <span
                                                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                            isLight
                                                                ? 'bg-emerald-100 text-emerald-700'
                                                                : 'bg-emerald-500/20 text-emerald-300'
                                                        }`}
                                                    >
                                                        Included
                                                    </span>
                                                ) : (
                                                    formatMoney(
                                                        guest.fee,
                                                        currency,
                                                    )
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {/* Hotel Selection */}
            {(selectedHotel || registration.hotel_option) && (
                <section className={cardClass}>
                    <h3
                        className={`mb-2 text-sm font-bold ${
                            isLight ? 'text-slate-900' : 'text-white'
                        }`}
                    >
                        Hotel &amp; Accommodation
                    </h3>
                    <InfoRow
                        label="Selected Hotel"
                        value={
                            selectedHotel?.name ||
                            String(registration.hotel_option).replaceAll(
                                '_',
                                ' ',
                            )
                        }
                        isLight={isLight}
                    />
                    {registration.hotel_rooms > 0 && (
                        <InfoRow
                            label="Number of Rooms"
                            value={registration.hotel_rooms}
                            isLight={isLight}
                        />
                    )}
                    <InfoRow
                        label="Hotel Amount"
                        value={formatMoney(hotelAmount, currency)}
                        isLight={isLight}
                    />
                </section>
            )}

            {/* Locked Info Banner */}
            <div
                className={`rounded-2xl border px-4 py-3 text-xs ${
                    isLight
                        ? 'border-slate-200 bg-slate-50/90 text-slate-600'
                        : 'border-white/10 bg-white/[0.04] text-[#dee6ff]/75'
                }`}
            >
                <strong className={isLight ? 'text-slate-800' : 'text-white'}>
                    Registration Locked:
                </strong>{' '}
                Your registration cannot be edited after final submission. If
                you need to request a change, please contact the conference
                helpdesk at{' '}
                <a
                    href="mailto:support@rotaryconference.com"
                    className={`font-semibold underline ${
                        isLight ? 'text-indigo-700' : 'text-[#f2bd48]'
                    }`}
                >
                    support@rotaryconference.com
                </a>
                .
            </div>
        </div>
    );
}
