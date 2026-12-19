import DelegateHubLayout from '@/Layouts/DelegateHubLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useMemo } from 'react';

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
}

function getInitials(name = 'D') {
    return (
        name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join('') || 'D'
    );
}

function formatMoney(amount, currency = 'INR') {
    const num = Number(amount || 0);
    if (currency === 'INR') {
        return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
    }
    return `${num.toFixed(2)} ${currency}`;
}

export default function Dashboard({ registration = null }) {
    const { auth, features = {} } = usePage().props;
    const user = auth.user;
    const idCardEnabled = Boolean(features?.id_card_enabled);

    const currentStep = registration?.current_step ?? 1;
    const isPaid = registration?.payment_status === 'paid';
    const isFinalSubmitted = Boolean(registration?.final_submitted_at);
    const isConfirmed =
        registration?.status === 'confirmed' ||
        registration?.status === 'submitted';

    const progressPercent = useMemo(() => {
        if (isPaid || isConfirmed) return 100;
        if (registration && currentStep >= 4) return 66;
        return 33;
    }, [isPaid, isConfirmed, registration, currentStep]);

    const completedStepsCount =
        progressPercent === 100 ? 3 : progressPercent === 66 ? 2 : 1;

    const currency = registration?.currency || 'INR';
    const totalAmount = Number(registration?.total_amount ?? 0);
    const paidAmount = isPaid ? totalAmount : 0;
    const paidPercent =
        totalAmount > 0 ? Math.max(4, Math.round((paidAmount / totalAmount) * 100)) : 4;

    const guests = registration?.guests || [];
    const guestsCount = registration?.guests_count ?? guests.length;

    const regCode =
        registration?.registration_code ||
        `RC-2027-${String(user.id || 1).padStart(4, '0')}`;

    const hasHotelBooking = Boolean(
        registration?.hotel_id ||
            registration?.hotel_name ||
            registration?.hotel,
    );

    return (
        <>
            <Head title="Delegate Hub · Dashboard" />
            <DelegateHubLayout
                active="dashboard"
                title={getGreeting()}
                subtitle="Rotary District Conference 2028 · Delegate"
                showVerifiedBadge
                registrationStep={currentStep}
                isConfirmed={isConfirmed}
            >
                {({ isLight }) => {
                    const cardCls = isLight
                        ? 'rounded-[20px] border border-white/95 bg-white/90 p-5 shadow-[0_12px_36px_rgba(124,58,237,0.08)] backdrop-blur-xl'
                        : 'rounded-[20px] border border-white/[0.08] bg-[#0c0c12]/92 p-5 shadow-[0_10px_34px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl';
                    const passCardCls = isLight
                        ? 'relative col-span-12 grid grid-cols-1 gap-5 overflow-hidden rounded-[20px] border border-purple-300/40 bg-gradient-to-r from-[#2d1b69] via-[#6d28d9] to-[#c026d3] p-5 text-white shadow-[0_18px_42px_rgba(109,40,217,0.28)] lg:col-span-8 lg:grid-cols-[1fr_auto]'
                        : 'relative col-span-12 grid grid-cols-1 gap-5 overflow-hidden rounded-[20px] border border-fuchsia-400/20 bg-gradient-to-br from-[#2e1065]/80 via-[#581c87]/55 to-[#831843]/55 p-5 shadow-[0_12px_38px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl lg:col-span-8 lg:grid-cols-[1fr_auto]';
                    const titleTxt = isLight ? 'text-[#251e45]' : 'text-white';
                    const muteTxt = isLight
                        ? 'text-[#6c648f]'
                        : 'text-[#c4c0d8]/65';
                    const softBtnCls = isLight
                        ? 'border-purple-200/80 bg-purple-50/80 text-[#4c1d95] hover:bg-purple-100/80'
                        : 'border-white/15 bg-white/10 text-white hover:bg-white/20';
                    const divCls = isLight
                        ? 'divide-purple-100'
                        : 'divide-white/15';

                    return (
                        <section className="grid grid-cols-12 gap-4">
                            {/* 1. Delegate Pass Card (8 cols) */}
                            <article
                                aria-label="Delegate pass"
                                className={passCardCls}
                            >
                                <div>
                                    <span
                                        className={`inline-block rounded-full border px-3 py-1 text-xs font-bold ${
                                            isPaid
                                                ? isLight
                                                    ? 'border-emerald-300/60 bg-emerald-400/20 text-emerald-100'
                                                    : 'border-[#34d399]/40 bg-[#34d399]/15 text-[#34d399]'
                                                : isLight
                                                  ? 'border-white/30 bg-white/15 text-white'
                                                  : 'border-[#f472b6]/40 bg-[#ec4899]/15 text-[#f9a8d4]'
                                        }`}
                                    >
                                        {isPaid
                                            ? 'Registration confirmed'
                                            : isConfirmed
                                              ? 'Submitted · Payment pending'
                                              : 'Registration pending'}
                                    </span>

                                    <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-white">
                                        {user.name}
                                    </h2>
                                    <p
                                        className={`text-xs ${
                                            isLight ? 'text-white/80' : muteTxt
                                        }`}
                                    >
                                        Delegate · {user.country || 'India'}
                                    </p>

                                    <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2">
                                        <div>
                                            <small
                                                className={`block text-[11px] ${
                                                    isLight ? 'text-white/70' : muteTxt
                                                }`}
                                            >
                                                Registration no.
                                            </small>
                                            <b className="text-[13px] font-bold text-white">
                                                {regCode}
                                            </b>
                                        </div>
                                        <div>
                                            <small
                                                className={`block text-[11px] ${
                                                    isLight ? 'text-white/70' : muteTxt
                                                }`}
                                            >
                                                Pass status
                                            </small>
                                            <b
                                                className={`text-[13px] font-bold ${
                                                    isPaid
                                                        ? 'text-[#6ee7b7]'
                                                        : 'text-[#f9a8d4]'
                                                }`}
                                            >
                                                {isPaid
                                                    ? 'Active & Ready'
                                                    : 'Activates after payment'}
                                            </b>
                                        </div>
                                    </div>

                                    {!isPaid && (
                                        <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/95">
                                            <span className="h-2 w-2 shrink-0 rounded-full bg-[#f472b6] shadow-[0_0_8px_#ec4899]" />
                                            <span>
                                                Register early &amp; save up to ₹7,500 — Goa Launch Offer starts at ₹12,000 (with Gift)
                                            </span>
                                        </div>
                                    )}

                                    <div className="mt-4 flex flex-wrap gap-2.5">
                                        {!isPaid && (
                                            <Link
                                                href={route('registration.index')}
                                                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#a855f7] via-[#d946ef] to-[#ec4899] px-5 py-3 text-sm font-extrabold text-white shadow-[0_10px_28px_rgba(217,70,239,0.42)] ring-1 ring-white/35 transition hover:-translate-y-0.5 hover:brightness-105"
                                            >
                                                <span>Continue Registration</span>
                                                <span className="transition-transform group-hover:translate-x-0.5">→</span>
                                            </Link>
                                        )}
                                        
                                        {isFinalSubmitted && (
                                            <a
                                                href={route(
                                                    'registration.confirmation-pdf',
                                                )}
                                                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${softBtnCls}`}
                                            >
                                                <svg
                                                    className="h-4 w-4"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                >
                                                    <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 20h16" />
                                                </svg>
                                                <span>Download PDF</span>
                                            </a>
                                        )}
                                        {idCardEnabled && (
                                            <Link
                                                href={route('id-card')}
                                                className={`inline-flex items-center justify-center rounded-xl border px-4 py-2.5 text-xs font-bold transition ${softBtnCls}`}
                                            >
                                                View ID card
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </article>

                            {/* 2. Registration Progress Ring Card (4 cols) */}
                            <article
                                className={`col-span-12 ${cardCls} lg:col-span-4`}
                            >
                                <h3 className={`text-base font-bold ${titleTxt}`}>
                                    Registration progress
                                </h3>
                                <p className={`mt-0.5 text-xs ${muteTxt}`}>
                                    {completedStepsCount} of 3 steps done
                                </p>

                                <div
                                    className="mx-auto mt-4 grid h-[118px] w-[118px] place-items-center rounded-full"
                                    style={{
                                        background: `conic-gradient(${isLight ? '#9333ea' : '#e879f9'} ${progressPercent}%, ${isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.12)'} 0)`,
                                    }}
                                    role="img"
                                    aria-label={`${progressPercent} percent complete`}
                                >
                                    <div
                                        className={`grid h-[92px] w-[92px] place-items-center rounded-full ${
                                            isLight ? 'bg-white' : 'bg-[#0c0c12]'
                                        }`}
                                    >
                                        <b
                                            className={`text-2xl font-bold ${titleTxt}`}
                                        >
                                            {progressPercent}%
                                        </b>
                                    </div>
                                </div>

                                <ul className="mt-4 space-y-2">
                                    <li
                                        className={`flex items-center gap-2.5 text-[13px] ${titleTxt}`}
                                    >
                                        <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-[#34d399] text-[10px] font-bold text-[#042f22]">
                                            ✓
                                        </span>
                                        <span>Account &amp; email verified</span>
                                    </li>
                                    <li
                                        className={`flex items-center gap-2.5 text-[13px] ${
                                            completedStepsCount >= 2
                                                ? titleTxt
                                                : isLight
                                                  ? 'font-semibold text-[#9333ea]'
                                                  : 'text-[#f0abfc]'
                                        }`}
                                    >
                                        <span
                                            className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                                                completedStepsCount >= 2
                                                    ? 'bg-[#34d399] text-[#042f22]'
                                                    : isLight
                                                      ? 'bg-gradient-to-br from-[#9333ea] to-[#ec4899] text-white'
                                                      : 'bg-gradient-to-br from-[#a855f7] to-[#ec4899] text-white'
                                            }`}
                                        >
                                            {completedStepsCount >= 2 ? '✓' : '2'}
                                        </span>
                                        <span>
                                            Personal info, guests &amp; hotel
                                        </span>
                                    </li>
                                    <li
                                        className={`flex items-center gap-2.5 text-[13px] ${
                                            completedStepsCount === 3
                                                ? titleTxt
                                                : completedStepsCount === 2
                                                  ? isLight
                                                      ? 'font-semibold text-[#9333ea]'
                                                      : 'text-[#f0abfc]'
                                                  : muteTxt
                                        }`}
                                    >
                                        <span
                                            className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                                                completedStepsCount === 3
                                                    ? 'bg-[#34d399] text-[#042f22]'
                                                    : completedStepsCount === 2
                                                      ? isLight
                                                          ? 'bg-gradient-to-br from-[#9333ea] to-[#ec4899] text-white'
                                                          : 'bg-gradient-to-br from-[#a855f7] to-[#ec4899] text-white'
                                                      : isLight
                                                        ? 'bg-slate-200 text-slate-600'
                                                        : 'bg-white/10 text-white'
                                            }`}
                                        >
                                            {completedStepsCount === 3 ? '✓' : '3'}
                                        </span>
                                        <span>Fee summary &amp; payment</span>
                                    </li>
                                </ul>
                            </article>

                            {/* 3. Payment Card */}
                            <article
                                className={`col-span-12 ${cardCls} md:col-span-6 ${
                                    hasHotelBooking ? 'lg:col-span-4' : ''
                                }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <h3
                                            className={`text-base font-bold ${titleTxt}`}
                                        >
                                            Payment
                                        </h3>
                                        <p
                                            className={`mt-0.5 text-xs ${muteTxt}`}
                                        >
                                            {registration
                                                ? `Total due: ${formatMoney(totalAmount, currency)}`
                                                : 'Sample fee summary'}
                                        </p>
                                    </div>
                                    <span
                                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                            isPaid
                                                ? isLight
                                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                    : 'border-[#34d399]/35 bg-[#34d399]/15 text-[#34d399]'
                                                : isLight
                                                  ? 'border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700'
                                                  : 'border-[#f472b6]/40 bg-[#ec4899]/15 text-[#f9a8d4]'
                                        }`}
                                    >
                                        {isPaid ? 'Paid' : 'Due'}
                                    </span>
                                </div>

                                <div
                                    className={`mt-2 text-[28px] font-bold ${titleTxt}`}
                                >
                                    {formatMoney(paidAmount, currency)}{' '}
                                    <span
                                        className={`text-xs font-medium ${muteTxt}`}
                                    >
                                        paid
                                    </span>
                                </div>

                                <div
                                    className={`mt-2 h-2 overflow-hidden rounded-full ${
                                        isLight
                                            ? 'bg-slate-200'
                                            : 'bg-white/10'
                                    }`}
                                >
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-[#a855f7] via-[#d946ef] to-[#ec4899] transition-all"
                                        style={{ width: `${paidPercent}%` }}
                                    />
                                </div>

                                <div className="my-4 space-y-2 text-[13px]">
                                    <div
                                        className={`flex justify-between ${muteTxt}`}
                                    >
                                        <span>Delegate fee</span>
                                        <b className={titleTxt}>
                                            {registration
                                                ? formatMoney(
                                                      registration.base_fee,
                                                      currency,
                                                  )
                                                : 'Set in registration'}
                                        </b>
                                    </div>
                                    <div
                                        className={`flex justify-between ${muteTxt}`}
                                    >
                                        <span>Guests</span>
                                        <b className={titleTxt}>
                                            {guestsCount} added
                                        </b>
                                    </div>
                                </div>

                                <Link
                                    href={route('registration.index', {
                                        step: Math.min(currentStep, 5),
                                    })}
                                    className={`flex w-full items-center justify-center rounded-xl border px-4 py-2.5 text-xs font-bold transition ${softBtnCls}`}
                                >
                                    View fee breakdown
                                </Link>
                            </article>

                            {/* 4. Guests Card */}
                            <article
                                className={`col-span-12 ${cardCls} md:col-span-6 ${
                                    hasHotelBooking ? 'lg:col-span-4' : ''
                                }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <h3
                                        className={`text-base font-bold ${titleTxt}`}
                                    >
                                        Guests
                                    </h3>
                                    <span
                                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                            isLight
                                                ? 'border-teal-200 bg-teal-50 text-teal-700'
                                                : 'border-[#2dd4bf]/35 bg-[#2dd4bf]/15 text-[#2dd4bf]'
                                        }`}
                                    >
                                        {guestsCount} added
                                    </span>
                                </div>
                                <p className={`mt-0.5 mb-3 text-xs ${muteTxt}`}>
                                    Add family or companions to your pass.
                                </p>

                                {guests.length > 0 ? (
                                    <div>
                                        <div className={`divide-y ${divCls}`}>
                                            {guests.slice(0, 2).map((guest) => (
                                                <div
                                                    key={guest.id}
                                                    className="flex items-center gap-3 py-2.5"
                                                >
                                                    <div
                                                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-xs font-bold ${
                                                            isLight
                                                                ? 'bg-teal-50 text-teal-700'
                                                                : 'bg-white/10 text-[#2dd4bf]'
                                                        }`}
                                                    >
                                                        {getInitials(
                                                            guest.full_name,
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <b
                                                            className={`block truncate text-[13px] ${titleTxt}`}
                                                        >
                                                            {guest.full_name}
                                                        </b>
                                                        <small
                                                            className={`text-xs ${muteTxt}`}
                                                        >
                                                            {guest.relationship ||
                                                                'Guest'}
                                                        </small>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="mt-3 pt-2">
                                            <Link
                                                href={route('registration.index', {
                                                    step: 2,
                                                })}
                                                className={`inline-flex w-full items-center justify-center rounded-xl border px-3 py-2 text-xs font-bold transition ${softBtnCls}`}
                                            >
                                                + Add / Manage Spouse & Guests
                                            </Link>
                                        </div>
                                    </div>
                                ) : (
                                    <div className={`divide-y ${divCls}`}>
                                        <div className="flex items-center gap-3 py-2.5">
                                            <div
                                                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm ${
                                                    isLight
                                                        ? 'bg-slate-100 text-slate-700'
                                                        : 'bg-white/10 text-white'
                                                }`}
                                            >
                                                ＋
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <b
                                                    className={`block text-[13px] ${titleTxt}`}
                                                >
                                                    Add a guest
                                                </b>
                                                <small
                                                    className={`text-xs ${muteTxt}`}
                                                >
                                                    Name, relation, meal
                                                    preference
                                                </small>
                                            </div>
                                            <Link
                                                href={route(
                                                    'registration.index',
                                                    { step: 2 },
                                                )}
                                                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${softBtnCls}`}
                                            >
                                                Add
                                            </Link>
                                        </div>
                                    </div>
                                )}
                            </article>

                            {/* 6. Stay Information Card (4 cols - shown only when hotel booking is done) */}
                            {hasHotelBooking && (
                                <article
                                    className={`col-span-12 ${cardCls} md:col-span-6 lg:col-span-4`}
                                >
                                    <h3 className={`text-base font-bold ${titleTxt}`}>
                                        Stay information
                                    </h3>
                                    <p className={`mt-0.5 mb-3 text-xs ${muteTxt}`}>
                                        Your confirmed hotel booking details
                                    </p>

                                    <div className={`divide-y ${divCls}`}>
                                        <div className="flex items-center gap-3 py-2.5">
                                            <div
                                                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm ${
                                                    isLight
                                                        ? 'bg-slate-100'
                                                        : 'bg-white/10'
                                                }`}
                                            >
                                                🏨
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <b
                                                    className={`block text-[13px] ${titleTxt}`}
                                                >
                                                    {registration?.hotel_name ||
                                                        registration?.hotel?.name ||
                                                        'Hotel booked'}
                                                </b>
                                                <small
                                                    className={`text-xs ${muteTxt}`}
                                                >
                                                    Booking confirmed
                                                </small>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            )}

                        </section>
                    );
                }}
            </DelegateHubLayout>
        </>
    );
}
