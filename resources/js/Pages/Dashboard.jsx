import { toast } from '@/Components/Toaster';
import DelegateHubLayout from '@/Layouts/DelegateHubLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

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

function formatMoney(amount, currency = 'USD') {
    const num = Number(amount || 0);
    if (currency === 'INR') {
        return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
    }
    return `${num.toFixed(2)} ${currency}`;
}

function generateQrCells(seedText = 'RC-2027') {
    let seed = 7;
    for (let i = 0; i < seedText.length; i++) {
        seed = (seed * 31 + seedText.charCodeAt(i)) & 0x7fffffff;
    }

    const cells = [];
    for (let y = 0; y < 21; y++) {
        for (let x = 0; x < 21; x++) {
            const isFinder =
                (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
            if (isFinder) continue;
            seed = (seed * 1103515245 + 12345) & 0x7fffffff;
            if ((seed >> 8) % 2 === 1) {
                cells.push({ x, y });
            }
        }
    }
    return cells;
}

const INITIAL_AGENDA = {
    'Day 1': [
        { time: '09:00', title: 'Opening ceremony', venue: 'Main hall', added: true },
        { time: '11:00', title: 'Keynote: Service above self', venue: 'Hall A', added: false },
        { time: '14:30', title: 'Youth leadership forum', venue: 'Hall B', added: false },
    ],
    'Day 2': [
        { time: '10:00', title: 'Panel: Community health', venue: 'Hall A', added: false },
        { time: '13:00', title: 'Networking lunch', venue: 'Garden court', added: true },
        { time: '16:00', title: 'Project showcase', venue: 'Expo floor', added: false },
    ],
    'Day 3': [
        { time: '09:30', title: 'Workshop: Fundraising', venue: 'Hall B', added: false },
        { time: '12:00', title: 'Closing plenary', venue: 'Main hall', added: true },
    ],
};

export default function Dashboard({ registration = null }) {
    const { auth, features = {} } = usePage().props;
    const user = auth.user;
    const idCardEnabled = Boolean(features?.id_card_enabled);
    const firstName = user.name ? user.name.split(' ')[0] : 'Delegate';

    const [activeDay, setActiveDay] = useState('Day 1');
    const [agenda, setAgenda] = useState(INITIAL_AGENDA);
    const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0 });

    useEffect(() => {
        const target = new Date('2027-06-26T09:00:00+05:30').getTime();
        const update = () => {
            const diff = Math.max(0, target - Date.now());
            setCountdown({
                days: Math.floor(diff / 864e5),
                hours: Math.floor((diff % 864e5) / 36e5),
                mins: Math.floor((diff % 36e5) / 6e4),
            });
        };
        update();
        const timer = setInterval(update, 60000);
        return () => clearInterval(timer);
    }, []);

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

    const currency = registration?.currency || 'USD';
    const totalAmount = Number(registration?.total_amount ?? 0);
    const paidAmount = isPaid ? totalAmount : 0;
    const paidPercent =
        totalAmount > 0 ? Math.max(4, Math.round((paidAmount / totalAmount) * 100)) : 4;

    const guests = registration?.guests || [];
    const guestsCount = registration?.guests_count ?? guests.length;
    const sessionsCount =
        registration?.sessions_count ?? (registration?.sessions?.length || 0);

    const regCode =
        registration?.registration_code ||
        `RC-2027-${String(user.id || 1).padStart(4, '0')}`;

    const qrCells = useMemo(() => generateQrCells(regCode), [regCode]);

    const toggleAgendaItem = (idx) => {
        setAgenda((prev) => {
            const updatedDay = prev[activeDay].map((item, i) =>
                i === idx ? { ...item, added: !item.added } : item,
            );
            const toggled = updatedDay[idx];
            toast.info(
                toggled.added ? 'Session added to agenda' : 'Session removed from agenda',
            );
            return { ...prev, [activeDay]: updatedDay };
        });
    };

    const [expandedAnnouncement, setExpandedAnnouncement] = useState(0);
    const hasHotelBooking = Boolean(
        registration?.hotel_id ||
            registration?.hotel_name ||
            registration?.hotel,
    );

    const announcements = [
        {
            title: 'Early registration is open',
            summary: 'Fee slabs change as the conference gets closer.',
            detail: 'Complete your registration early to lock in the current fee slab before the next pricing phase begins.',
            dot: 'bg-[#f2bd48] shadow-[0_0_10px_#f2bd48]',
        },
        {
            title: 'Venue map published',
            summary: 'Find halls, food courts and help desks.',
            detail: 'The conference venue layout, session halls, dining zones, and help desk locations are now available.',
            dot: 'bg-[#2dd4bf] shadow-[0_0_10px_#2dd4bf]',
        },
        {
            title: 'Visa invitation letters',
            summary: 'Available after payment confirmation.',
            detail: 'International delegates can request official visa invitation letters from the organising committee once payment is confirmed.',
            dot: 'bg-[#6d83ff] shadow-[0_0_10px_#6d83ff]',
        },
    ];

    return (
        <>
            <Head title="Delegate Hub · Dashboard" />
            <DelegateHubLayout
                active="dashboard"
                title={`${getGreeting()}, ${firstName}`}
                subtitle="Rotary Conference 2027 · Delegate"
                showVerifiedBadge
                registrationStep={currentStep}
                isConfirmed={isConfirmed}
            >
                {({ isLight }) => {
                    const cardCls = isLight
                        ? 'rounded-[20px] border border-white/95 bg-white/90 p-5 shadow-[0_12px_36px_rgba(124,58,237,0.08)] backdrop-blur-xl'
                        : 'rounded-[20px] border border-white/15 bg-white/[0.075] p-5 shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl';
                    const passCardCls = isLight
                        ? 'relative col-span-12 grid grid-cols-1 gap-5 overflow-hidden rounded-[20px] border border-purple-300/40 bg-gradient-to-r from-[#2d1b69] via-[#6d28d9] to-[#c026d3] p-5 text-white shadow-[0_18px_42px_rgba(109,40,217,0.28)] lg:col-span-8 lg:grid-cols-[1fr_auto]'
                        : 'relative col-span-12 grid grid-cols-1 gap-5 overflow-hidden rounded-[20px] border border-white/15 bg-gradient-to-br from-[#3b5bff]/40 via-[#2dd4bf]/15 to-[#f2bd48]/20 p-5 shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl lg:col-span-8 lg:grid-cols-[1fr_auto]';
                    const titleTxt = isLight ? 'text-[#251e45]' : 'text-white';
                    const muteTxt = isLight
                        ? 'text-[#6c648f]'
                        : 'text-[#dee6ff]/65';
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
                                                  : 'border-[#f2bd48]/40 bg-[#f2bd48]/15 text-[#f2bd48]'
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

                                    <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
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
                                                Category
                                            </small>
                                            <b className="text-[13px] font-bold text-white">
                                                Delegate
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
                                                        : 'text-[#fde68a]'
                                                }`}
                                            >
                                                {isPaid
                                                    ? 'Active & Ready'
                                                    : 'Activates after payment'}
                                            </b>
                                        </div>
                                    </div>

                                    {/* Live Countdown */}
                                    <div className="mt-4 flex flex-wrap items-center gap-2">
                                        {[
                                            { v: countdown.days, l: 'days' },
                                            { v: countdown.hours, l: 'hours' },
                                            { v: countdown.mins, l: 'mins' },
                                        ].map((item) => (
                                            <div
                                                key={item.l}
                                                className={`min-w-[58px] rounded-xl border px-2 py-2 text-center ${
                                                    isLight
                                                        ? 'border-white/25 bg-white/15 backdrop-blur-md'
                                                        : 'border-white/15 bg-[#060e28]/45'
                                                }`}
                                            >
                                                <b className="block text-xl font-bold leading-none text-white">
                                                    {item.v}
                                                </b>
                                                <small className="mt-1 block text-[10px] text-white/75">
                                                    {item.l}
                                                </small>
                                            </div>
                                        ))}
                                        <span className="ml-1 text-xs leading-snug text-white/80">
                                            until the conference
                                            <br />
                                            (June 26, 2027)
                                        </span>
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2.5">
                                        {idCardEnabled && isPaid ? (
                                            <Link
                                                href={route('id-card')}
                                                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-4 py-2.5 text-xs font-bold text-[#081230] shadow-[0_6px_20px_rgba(242,189,72,0.3)] transition hover:brightness-105"
                                            >
                                                Download pass
                                            </Link>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toast.info(
                                                        idCardEnabled
                                                            ? 'Pass downloads unlock after payment'
                                                            : 'ID Card will be activated before the conference starts.',
                                                    )
                                                }
                                                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-4 py-2.5 text-xs font-bold text-[#081230] shadow-[0_6px_20px_rgba(242,189,72,0.3)] transition hover:brightness-105"
                                            >
                                                Download pass
                                            </button>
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

                                {/* Check-in QR Code */}
                                <div
                                    aria-label="Check-in QR code"
                                    className="h-32 w-32 self-center justify-self-start rounded-2xl bg-white p-2.5 shadow-lg lg:justify-self-center"
                                >
                                    <svg
                                        viewBox="0 0 21 21"
                                        shapeRendering="crispEdges"
                                        className="h-full w-full"
                                    >
                                        {qrCells.map((c, idx) => (
                                            <rect
                                                key={idx}
                                                x={c.x}
                                                y={c.y}
                                                width="1"
                                                height="1"
                                                fill="#081230"
                                            />
                                        ))}
                                        {[
                                            [0, 0],
                                            [14, 0],
                                            [0, 14],
                                        ].map(([fx, fy], idx) => (
                                            <g key={idx}>
                                                <rect
                                                    x={fx}
                                                    y={fy}
                                                    width="7"
                                                    height="7"
                                                    fill="#081230"
                                                />
                                                <rect
                                                    x={fx + 1}
                                                    y={fy + 1}
                                                    width="5"
                                                    height="5"
                                                    fill="#fff"
                                                />
                                                <rect
                                                    x={fx + 2}
                                                    y={fy + 2}
                                                    width="3"
                                                    height="3"
                                                    fill="#081230"
                                                />
                                            </g>
                                        ))}
                                    </svg>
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
                                        background: `conic-gradient(${isLight ? '#3b5bff' : '#f2bd48'} ${progressPercent}%, ${isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.12)'} 0)`,
                                    }}
                                    role="img"
                                    aria-label={`${progressPercent} percent complete`}
                                >
                                    <div
                                        className={`grid h-[92px] w-[92px] place-items-center rounded-full ${
                                            isLight ? 'bg-white' : 'bg-[#10204d]'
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
                                                  ? 'font-semibold text-amber-700'
                                                  : 'text-[#f2bd48]'
                                        }`}
                                    >
                                        <span
                                            className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                                                completedStepsCount >= 2
                                                    ? 'bg-[#34d399] text-[#042f22]'
                                                    : 'bg-[#f2bd48] text-[#081230]'
                                            }`}
                                        >
                                            {completedStepsCount >= 2 ? '✓' : '2'}
                                        </span>
                                        <span>
                                            Personal info, guests &amp; sessions
                                        </span>
                                    </li>
                                    <li
                                        className={`flex items-center gap-2.5 text-[13px] ${
                                            completedStepsCount === 3
                                                ? titleTxt
                                                : completedStepsCount === 2
                                                  ? isLight
                                                      ? 'font-semibold text-amber-700'
                                                      : 'text-[#f2bd48]'
                                                  : muteTxt
                                        }`}
                                    >
                                        <span
                                            className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                                                completedStepsCount === 3
                                                    ? 'bg-[#34d399] text-[#042f22]'
                                                    : completedStepsCount === 2
                                                      ? 'bg-[#f2bd48] text-[#081230]'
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

                            {/* 3. Next Step Action Banner (12 cols) */}
                            <article
                                className={`col-span-12 flex flex-wrap items-center gap-3.5 rounded-[20px] border p-5 backdrop-blur-xl ${
                                    isLight
                                        ? 'border-amber-300/80 bg-gradient-to-r from-amber-50/90 to-white/90 shadow-[0_8px_28px_rgba(15,23,42,0.05)]'
                                        : 'border-[#f2bd48]/40 bg-gradient-to-r from-[#f2bd48]/[0.14] to-white/[0.05] shadow-[0_8px_32px_rgba(2,6,23,0.32)]'
                                }`}
                            >
                                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#f2bd48] shadow-[0_0_10px_#f2bd48]" />
                                <div>
                                    <b
                                        className={`block text-sm font-bold ${titleTxt}`}
                                    >
                                        {isPaid
                                            ? 'Your Rotary Conference registration is complete!'
                                            : registration && currentStep >= 4
                                              ? 'Next: review your summary & complete payment'
                                              : 'Next: add your address, guests & session preferences'}
                                    </b>
                                    <p className={`mt-0.5 text-xs ${muteTxt}`}>
                                        {isPaid
                                            ? 'Your digital delegate ID card and pass are active.'
                                            : 'About 3 minutes. Your pass and payment unlock after completing your details.'}
                                    </p>
                                </div>
                                <div className="flex-1" />
                                <Link
                                    href={route('registration.index')}
                                    className="inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-4 py-2.5 text-xs font-bold text-[#081230] shadow-[0_6px_20px_rgba(242,189,72,0.3)] transition hover:brightness-105"
                                >
                                    {isPaid
                                        ? 'View registration'
                                        : 'Continue registration'}
                                </Link>
                            </article>

                            {/* 4. Payment Card (4 cols) */}
                            <article
                                className={`col-span-12 ${cardCls} lg:col-span-4`}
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
                                                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                                                  : 'border-[#f2bd48]/40 bg-[#f2bd48]/15 text-[#f2bd48]'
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
                                        className="h-full rounded-full bg-gradient-to-r from-[#2dd4bf] to-[#f2bd48] transition-all"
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
                                    <div
                                        className={`flex justify-between ${muteTxt}`}
                                    >
                                        <span>Sessions</span>
                                        <b className={titleTxt}>
                                            {sessionsCount} selected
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

                            {/* 5. My Agenda Card (hidden for now) */}
                            {false && (
                            <article
                                className={`col-span-12 ${cardCls} lg:col-span-7`}
                            >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <h3
                                            className={`text-base font-bold ${titleTxt}`}
                                        >
                                            My agenda
                                        </h3>
                                        <p
                                            className={`mt-0.5 text-xs ${muteTxt}`}
                                        >
                                            Tap Add to bookmark a session
                                        </p>
                                    </div>
                                    <Link
                                        href={route('registration.index', {
                                            step: 3,
                                        })}
                                        className={`text-xs font-semibold hover:underline ${
                                            isLight
                                                ? 'text-teal-700'
                                                : 'text-[#2dd4bf]'
                                        }`}
                                    >
                                        Book ticketed sessions →
                                    </Link>
                                </div>

                                <div
                                    className="my-3 flex flex-wrap gap-1.5"
                                    role="tablist"
                                >
                                    {Object.keys(agenda).map((day) => (
                                        <button
                                            key={day}
                                            type="button"
                                            role="tab"
                                            aria-selected={activeDay === day}
                                            onClick={() => setActiveDay(day)}
                                            className={`rounded-[10px] border px-3 py-1.5 text-xs font-semibold transition ${
                                                activeDay === day
                                                    ? 'border-[#f2bd48] bg-[#f2bd48] text-[#081230]'
                                                    : isLight
                                                      ? 'border-slate-200 bg-slate-100 text-slate-600 hover:text-slate-900'
                                                      : 'border-white/15 bg-white/[0.05] text-[#dee6ff]/70 hover:text-white'
                                            }`}
                                        >
                                            {day}
                                        </button>
                                    ))}
                                </div>

                                <div className="space-y-2">
                                    {agenda[activeDay].map((item, idx) => (
                                        <div
                                            key={item.title}
                                            className={`grid grid-cols-[56px_1fr_auto] items-center gap-3 rounded-2xl border px-3 py-2.5 transition ${
                                                item.added
                                                    ? isLight
                                                        ? 'border-teal-300 bg-teal-50/70'
                                                        : 'border-[#2dd4bf]/50 bg-[#2dd4bf]/[0.09]'
                                                    : isLight
                                                      ? 'border-slate-100 bg-slate-50/80'
                                                      : 'border-transparent bg-white/[0.05]'
                                            }`}
                                        >
                                            <time
                                                className={`text-xs font-semibold ${
                                                    isLight
                                                        ? 'text-amber-700'
                                                        : 'text-[#f2bd48]'
                                                }`}
                                            >
                                                {item.time}
                                            </time>
                                            <div className="min-w-0">
                                                <b
                                                    className={`block truncate text-[13px] ${titleTxt}`}
                                                >
                                                    {item.title}
                                                </b>
                                                <small
                                                    className={`text-xs ${muteTxt}`}
                                                >
                                                    {item.venue}
                                                </small>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleAgendaItem(idx)
                                                }
                                                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${softBtnCls}`}
                                            >
                                                {item.added ? 'Added ✓' : 'Add'}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </article>

                            )}

                            {/* 6. Guests Card (4 cols) */}
                            <article
                                className={`col-span-12 ${cardCls} md:col-span-6 lg:col-span-4`}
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
                                            <div>
                                                <b
                                                    className={`block text-[13px] ${titleTxt}`}
                                                >
                                                    Add another guest
                                                </b>
                                                <small
                                                    className={`text-xs ${muteTxt}`}
                                                >
                                                    Manage companions anytime in
                                                    Step 2
                                                </small>
                                            </div>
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

                            {/* 7. Interactive Announcements Card (4 cols) */}
                            <article
                                className={`col-span-12 ${cardCls} lg:col-span-4`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div>
                                        <h3 className={`text-base font-bold ${titleTxt}`}>
                                            Announcements
                                        </h3>
                                        <p className={`mt-0.5 mb-3 text-xs ${muteTxt}`}>
                                            Tap an item to view details
                                        </p>
                                    </div>
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                            isLight
                                                ? 'bg-amber-100 text-amber-800'
                                                : 'bg-[#f2bd48]/20 text-[#f2bd48]'
                                        }`}
                                    >
                                        {announcements.length} updates
                                    </span>
                                </div>

                                <div className={`divide-y ${divCls}`}>
                                    {announcements.map((item, idx) => {
                                        const isOpen = expandedAnnouncement === idx;
                                        return (
                                            <button
                                                key={item.title}
                                                type="button"
                                                onClick={() =>
                                                    setExpandedAnnouncement(
                                                        isOpen ? null : idx,
                                                    )
                                                }
                                                className="w-full py-2.5 text-left transition hover:opacity-90"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <span
                                                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.dot}`}
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <b
                                                                className={`block text-[13px] ${titleTxt}`}
                                                            >
                                                                {item.title}
                                                            </b>
                                                            <span
                                                                className={`text-[10px] font-bold ${muteTxt}`}
                                                            >
                                                                {isOpen ? '▲' : '▼'}
                                                            </span>
                                                        </div>
                                                        <small
                                                            className={`block text-xs ${muteTxt}`}
                                                        >
                                                            {item.summary}
                                                        </small>
                                                        {isOpen && (
                                                            <p
                                                                className={`mt-2 rounded-lg p-2.5 text-xs leading-relaxed ${
                                                                    isLight
                                                                        ? 'bg-slate-50 text-slate-700'
                                                                        : 'bg-white/5 text-[#cbd5f5]'
                                                                }`}
                                                            >
                                                                {item.detail}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </article>
                        </section>
                    );
                }}
            </DelegateHubLayout>
        </>
    );
}
