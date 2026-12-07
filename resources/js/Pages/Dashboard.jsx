import TechnologyPartner from '@/Components/TechnologyPartner';
import { toast } from '@/Components/Toaster';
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
    const { auth } = usePage().props;
    const user = auth.user;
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

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-[#081230] text-[#eef2ff]">
            <Head title="Delegate Hub · Dashboard" />

            {/* Ambient Deep Navy & Glowing Orbs Background */}
            <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-br from-[#081230] via-[#0e2150] to-[#06102a]">
                <div className="absolute -top-36 left-[30%] h-[420px] w-[420px] rounded-full bg-[#2dd4bf] opacity-20 blur-[90px]" />
                <div className="absolute -bottom-32 -left-16 h-[380px] w-[380px] rounded-full bg-[#f2bd48] opacity-20 blur-[90px]" />
                <div className="absolute -right-40 top-[35%] h-[460px] w-[460px] rounded-full bg-[#3b5bff] opacity-35 blur-[95px]" />
            </div>

            {/* Shell */}
            <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 gap-[18px] p-3 pb-24 md:grid-cols-[235px_1fr] md:p-[18px]">
                {/* Left Glassmorphic Rail (Desktop) / Bottom Nav (Mobile) */}
                <aside
                    aria-label="Main"
                    className="fixed bottom-2.5 left-2.5 right-2.5 z-30 flex items-center justify-around rounded-[20px] border border-white/15 bg-[#0b183d]/85 p-1.5 shadow-[0_8px_32px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl md:sticky md:top-[18px] md:bottom-auto md:left-auto md:right-auto md:h-[calc(100vh-36px)] md:flex-col md:items-stretch md:justify-start md:overflow-y-auto md:bg-white/[0.075] md:px-3 md:py-4"
                >
                    {/* Brand (Desktop) */}
                    <Link
                        href={route('dashboard')}
                        className="hidden items-center gap-2.5 px-2 pb-3.5 md:flex"
                    >
                        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-[0_4px_14px_rgba(242,189,72,0.3)]">
                            <img
                                src="/images/328-3284714_rotary-logo-rotary-rotary-club-logo.png"
                                alt="Rotary Logo"
                                className="h-full w-full object-contain"
                            />
                        </div>
                        <div className="min-w-0">
                            <b className="block text-sm font-semibold tracking-tight text-white">
                                Delegate Hub
                            </b>
                            <small className="block text-[11px] text-[#dee6ff]/65">
                                Rotary Conference 2027
                            </small>
                        </div>
                    </Link>

                    <div className="mx-2.5 mb-1 mt-2 hidden text-[11px] font-bold text-[#dee6ff]/60 md:block">
                        Overview
                    </div>

                    <Link
                        href={route('dashboard')}
                        className="relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl bg-[#f2bd48]/[0.16] px-2 py-2 text-[10px] font-bold text-white md:flex-none md:flex-row md:justify-start md:gap-2.5 md:px-3 md:py-2.5 md:text-[13px]"
                    >
                        <span className="absolute -left-3 bottom-2 top-2 hidden w-1 rounded-full bg-[#f2bd48] md:block" />
                        <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <rect x="3" y="3" width="7" height="9" rx="2" />
                            <rect x="14" y="3" width="7" height="5" rx="2" />
                            <rect x="14" y="12" width="7" height="9" rx="2" />
                            <rect x="3" y="16" width="7" height="5" rx="2" />
                        </svg>
                        <span>Dashboard</span>
                    </Link>

                    <Link
                        href={route('registration.index')}
                        className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-[10px] font-medium text-[#dee6ff]/65 transition hover:bg-white/[0.07] hover:text-white md:flex-none md:flex-row md:justify-start md:gap-2.5 md:px-3 md:py-2.5 md:text-[13px]"
                    >
                        <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                            <path d="M14 3v5h5M9 13h6M9 17h4" />
                        </svg>
                        <span>Registration</span>
                        {!isConfirmed && (
                            <span className="ml-auto hidden rounded-full bg-[#f2bd48] px-1.5 py-0.5 text-[11px] font-bold leading-none text-[#081230] md:inline-block">
                                {currentStep}
                            </span>
                        )}
                    </Link>

                    <Link
                        href={route('registration.index', { step: 5 })}
                        className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-[10px] font-medium text-[#dee6ff]/65 transition hover:bg-white/[0.07] hover:text-white md:flex-none md:flex-row md:justify-start md:gap-2.5 md:px-3 md:py-2.5 md:text-[13px]"
                    >
                        <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <rect x="3" y="5" width="18" height="14" rx="3" />
                            <path d="M3 10h18" />
                        </svg>
                        <span>Payments</span>
                    </Link>

                    <Link
                        href={route('registration.index', { step: 3 })}
                        className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-[10px] font-medium text-[#dee6ff]/65 transition hover:bg-white/[0.07] hover:text-white md:flex-none md:flex-row md:justify-start md:gap-2.5 md:px-3 md:py-2.5 md:text-[13px]"
                    >
                        <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <rect x="3" y="4" width="18" height="17" rx="3" />
                            <path d="M8 2v4M16 2v4M3 10h18" />
                        </svg>
                        <span>My Agenda</span>
                    </Link>

                    <Link
                        href={route('id-card')}
                        className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-[10px] font-medium text-[#dee6ff]/65 transition hover:bg-white/[0.07] hover:text-white md:flex-none md:flex-row md:justify-start md:gap-2.5 md:px-3 md:py-2.5 md:text-[13px]"
                    >
                        <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <rect x="3" y="5" width="18" height="14" rx="3" />
                            <circle cx="9" cy="11" r="2" />
                            <path d="M14 10h4M14 14h3" />
                        </svg>
                        <span>ID Card</span>
                    </Link>

                    <div className="mx-2.5 mb-1 mt-3 hidden text-[11px] font-bold text-[#dee6ff]/60 md:block">
                        Plan your visit
                    </div>

                    <Link
                        href={route('registration.index', { step: 2 })}
                        className="hidden items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium text-[#dee6ff]/65 transition hover:bg-white/[0.07] hover:text-white md:flex"
                    >
                        <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <circle cx="9" cy="8" r="3.5" />
                            <path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5M17 4a3.5 3.5 0 0 1 0 7M19 15c1.6.6 2.6 2.2 3 5" />
                        </svg>
                        <span>Guests</span>
                    </Link>

                    <Link
                        href={route('profile.edit')}
                        className="hidden items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium text-[#dee6ff]/65 transition hover:bg-white/[0.07] hover:text-white md:flex"
                    >
                        <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                            <circle cx="12" cy="7" r="4" />
                        </svg>
                        <span>Profile</span>
                    </Link>

                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="hidden items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium text-[#dee6ff]/65 transition hover:bg-rose-500/15 hover:text-rose-200 md:flex"
                    >
                        <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        <span>Log Out</span>
                    </Link>

                    <div className="hidden flex-1 md:block" />

                    {/* Need Help Card (Desktop) */}
                    <div className="mt-2.5 hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#2dd4bf]/20 to-[#3b5bff]/20 p-3.5 text-xs text-[#dee6ff]/70 md:block">
                        <b className="mb-1 block text-[13px] text-white">
                            Need help?
                        </b>
                        Helpdesk replies within a few hours.
                        <button
                            type="button"
                            onClick={() =>
                                toast.info(
                                    'Support desk: support@rotaryconference.com',
                                    'Delegate Helpdesk',
                                )
                            }
                            className="mt-1.5 block font-bold text-[#2dd4bf] hover:underline"
                        >
                            Contact support
                        </button>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="grid min-w-0 content-start gap-4">
                    {/* Top Bar */}
                    <header className="flex flex-wrap items-center gap-3 rounded-[20px] border border-white/15 bg-white/[0.075] px-5 py-3.5 shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl">
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-white sm:text-[22px]">
                                {getGreeting()}, {firstName}
                            </h1>
                            <p className="mt-0.5 text-xs text-[#dee6ff]/65">
                                Rotary Conference 2027 · Delegate
                            </p>
                        </div>

                        {user.email_verified_at && (
                            <span className="rounded-full border border-[#34d399]/35 bg-[#34d399]/15 px-3 py-1 text-xs font-bold text-[#34d399]">
                                Email verified
                            </span>
                        )}

                        <div className="flex-1" />

                        <button
                            type="button"
                            onClick={() => toast.info('No new notifications')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                        >
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                <path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0" />
                            </svg>
                            <span>Alerts</span>
                        </button>

                        <Link
                            href={route('profile.edit')}
                            title="Manage Profile"
                            className="flex h-[38px] w-[38px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#2dd4bf] to-[#3b82f6] text-sm font-bold text-[#081230] ring-2 ring-white/20 transition hover:scale-105"
                        >
                            {user.profile_photo_url ? (
                                <img
                                    src={user.profile_photo_url}
                                    alt={user.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                getInitials(user.name)
                            )}
                        </Link>
                    </header>

                    {/* 12-Column Glass Bento Grid */}
                    <section className="grid grid-cols-12 gap-4">
                        {/* 1. Delegate Pass Card (8 cols) */}
                        <article
                            aria-label="Delegate pass"
                            className="relative col-span-12 grid grid-cols-1 gap-5 overflow-hidden rounded-[20px] border border-white/15 bg-gradient-to-br from-[#3b5bff]/40 via-[#2dd4bf]/15 to-[#f2bd48]/20 p-5 shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl lg:col-span-8 lg:grid-cols-[1fr_auto]"
                        >
                            <div>
                                <span
                                    className={`inline-block rounded-full border px-3 py-1 text-xs font-bold ${
                                        isPaid
                                            ? 'border-[#34d399]/40 bg-[#34d399]/15 text-[#34d399]'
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
                                <p className="text-xs text-[#dee6ff]/65">
                                    Delegate · {user.country || 'India'}
                                </p>

                                <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
                                    <div>
                                        <small className="block text-[11px] text-[#dee6ff]/60">
                                            Registration no.
                                        </small>
                                        <b className="text-[13px] font-bold text-white">
                                            {regCode}
                                        </b>
                                    </div>
                                    <div>
                                        <small className="block text-[11px] text-[#dee6ff]/60">
                                            Category
                                        </small>
                                        <b className="text-[13px] font-bold text-white">
                                            Delegate
                                        </b>
                                    </div>
                                    <div>
                                        <small className="block text-[11px] text-[#dee6ff]/60">
                                            Pass status
                                        </small>
                                        <b
                                            className={`text-[13px] font-bold ${
                                                isPaid
                                                    ? 'text-[#34d399]'
                                                    : 'text-[#f2bd48]'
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
                                            className="min-w-[58px] rounded-xl border border-white/15 bg-[#060e28]/45 px-2 py-2 text-center"
                                        >
                                            <b className="block text-xl font-bold leading-none text-white">
                                                {item.v}
                                            </b>
                                            <small className="mt-1 block text-[10px] text-[#dee6ff]/65">
                                                {item.l}
                                            </small>
                                        </div>
                                    ))}
                                    <span className="ml-1 text-xs leading-snug text-[#dee6ff]/65">
                                        until the conference
                                        <br />
                                        (June 26, 2027)
                                    </span>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-2.5">
                                    {isPaid ? (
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
                                                    'Pass downloads unlock after payment',
                                                )
                                            }
                                            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-4 py-2.5 text-xs font-bold text-[#081230] shadow-[0_6px_20px_rgba(242,189,72,0.3)] transition hover:brightness-105"
                                        >
                                            Download pass
                                        </button>
                                    )}
                                    <Link
                                        href={route('id-card')}
                                        className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
                                    >
                                        View ID card
                                    </Link>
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
                                            <rect x={fx} y={fy} width="7" height="7" fill="#081230" />
                                            <rect x={fx + 1} y={fy + 1} width="5" height="5" fill="#fff" />
                                            <rect x={fx + 2} y={fy + 2} width="3" height="3" fill="#081230" />
                                        </g>
                                    ))}
                                </svg>
                            </div>
                        </article>

                        {/* 2. Registration Progress Ring Card (4 cols) */}
                        <article className="col-span-12 rounded-[20px] border border-white/15 bg-white/[0.075] p-5 shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl lg:col-span-4">
                            <h3 className="text-base font-bold text-white">
                                Registration progress
                            </h3>
                            <p className="mt-0.5 text-xs text-[#dee6ff]/65">
                                {completedStepsCount} of 3 steps done
                            </p>

                            <div
                                className="mx-auto mt-4 grid h-[118px] w-[118px] place-items-center rounded-full"
                                style={{
                                    background: `conic-gradient(#f2bd48 ${progressPercent}%, rgba(255,255,255,0.12) 0)`,
                                }}
                                role="img"
                                aria-label={`${progressPercent} percent complete`}
                            >
                                <div className="grid h-[92px] w-[92px] place-items-center rounded-full bg-[#10204d]">
                                    <b className="text-2xl font-bold text-white">
                                        {progressPercent}%
                                    </b>
                                </div>
                            </div>

                            <ul className="mt-4 space-y-2">
                                <li className="flex items-center gap-2.5 text-[13px] text-white">
                                    <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-[#34d399] text-[10px] font-bold text-[#042f22]">
                                        ✓
                                    </span>
                                    <span>Account &amp; email verified</span>
                                </li>
                                <li
                                    className={`flex items-center gap-2.5 text-[13px] ${
                                        completedStepsCount >= 2
                                            ? 'text-white'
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
                                    <span>Personal info, guests &amp; sessions</span>
                                </li>
                                <li
                                    className={`flex items-center gap-2.5 text-[13px] ${
                                        completedStepsCount === 3
                                            ? 'text-white'
                                            : completedStepsCount === 2
                                              ? 'text-[#f2bd48]'
                                              : 'text-[#dee6ff]/65'
                                    }`}
                                >
                                    <span
                                        className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                                            completedStepsCount === 3
                                                ? 'bg-[#34d399] text-[#042f22]'
                                                : completedStepsCount === 2
                                                  ? 'bg-[#f2bd48] text-[#081230]'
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
                        <article className="col-span-12 flex flex-wrap items-center gap-3.5 rounded-[20px] border border-[#f2bd48]/40 bg-gradient-to-r from-[#f2bd48]/[0.14] to-white/[0.05] p-5 shadow-[0_8px_32px_rgba(2,6,23,0.32)] backdrop-blur-xl">
                            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#f2bd48] shadow-[0_0_10px_#f2bd48]" />
                            <div>
                                <b className="block text-sm font-bold text-white">
                                    {isPaid
                                        ? 'Your Rotary Conference registration is complete!'
                                        : registration && currentStep >= 4
                                          ? 'Next: review your summary & complete payment'
                                          : 'Next: add your address, guests & session preferences'}
                                </b>
                                <p className="mt-0.5 text-xs text-[#dee6ff]/65">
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

                        {/* 4. Payment Card (5 cols) */}
                        <article className="col-span-12 rounded-[20px] border border-white/15 bg-white/[0.075] p-5 shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl lg:col-span-5">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <h3 className="text-base font-bold text-white">
                                        Payment
                                    </h3>
                                    <p className="mt-0.5 text-xs text-[#dee6ff]/65">
                                        {registration
                                            ? `Total due: ${formatMoney(totalAmount, currency)}`
                                            : 'Sample fee summary'}
                                    </p>
                                </div>
                                <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                        isPaid
                                            ? 'border-[#34d399]/35 bg-[#34d399]/15 text-[#34d399]'
                                            : 'border-[#f2bd48]/40 bg-[#f2bd48]/15 text-[#f2bd48]'
                                    }`}
                                >
                                    {isPaid ? 'Paid' : 'Due'}
                                </span>
                            </div>

                            <div className="mt-2 text-[28px] font-bold text-white">
                                {formatMoney(paidAmount, currency)}{' '}
                                <span className="text-xs font-medium text-[#dee6ff]/65">
                                    paid
                                </span>
                            </div>

                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#2dd4bf] to-[#f2bd48] transition-all"
                                    style={{ width: `${paidPercent}%` }}
                                />
                            </div>

                            <div className="my-4 space-y-2 text-[13px]">
                                <div className="flex justify-between text-[#dee6ff]/70">
                                    <span>Delegate fee</span>
                                    <b className="text-white">
                                        {registration
                                            ? formatMoney(
                                                  registration.base_fee,
                                                  currency,
                                              )
                                            : 'Set in registration'}
                                    </b>
                                </div>
                                <div className="flex justify-between text-[#dee6ff]/70">
                                    <span>Guests</span>
                                    <b className="text-white">
                                        {guestsCount} added
                                    </b>
                                </div>
                                <div className="flex justify-between text-[#dee6ff]/70">
                                    <span>Sessions</span>
                                    <b className="text-white">
                                        {sessionsCount} selected
                                    </b>
                                </div>
                            </div>

                            <Link
                                href={route('registration.index', {
                                    step: Math.min(currentStep, 5),
                                })}
                                className="flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
                            >
                                View fee breakdown
                            </Link>
                        </article>

                        {/* 5. My Agenda Card (7 cols) */}
                        <article className="col-span-12 rounded-[20px] border border-white/15 bg-white/[0.075] p-5 shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl lg:col-span-7">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                    <h3 className="text-base font-bold text-white">
                                        My agenda
                                    </h3>
                                    <p className="mt-0.5 text-xs text-[#dee6ff]/65">
                                        Tap Add to bookmark a session
                                    </p>
                                </div>
                                <Link
                                    href={route('registration.index', { step: 3 })}
                                    className="text-xs font-semibold text-[#2dd4bf] hover:underline"
                                >
                                    Book ticketed sessions →
                                </Link>
                            </div>

                            <div className="my-3 flex flex-wrap gap-1.5" role="tablist">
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
                                                ? 'border-[#2dd4bf]/50 bg-[#2dd4bf]/[0.09]'
                                                : 'border-transparent bg-white/[0.05]'
                                        }`}
                                    >
                                        <time className="text-xs font-semibold text-[#f2bd48]">
                                            {item.time}
                                        </time>
                                        <div className="min-w-0">
                                            <b className="block truncate text-[13px] text-white">
                                                {item.title}
                                            </b>
                                            <small className="text-xs text-[#dee6ff]/65">
                                                {item.venue}
                                            </small>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => toggleAgendaItem(idx)}
                                            className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
                                        >
                                            {item.added ? 'Added ✓' : 'Add'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </article>

                        {/* 6. Guests Card (4 cols) */}
                        <article className="col-span-12 rounded-[20px] border border-white/15 bg-white/[0.075] p-5 shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl md:col-span-6 lg:col-span-4">
                            <div className="flex items-start justify-between gap-2">
                                <h3 className="text-base font-bold text-white">
                                    Guests
                                </h3>
                                <span className="rounded-full border border-[#2dd4bf]/35 bg-[#2dd4bf]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#2dd4bf]">
                                    {guestsCount} added
                                </span>
                            </div>
                            <p className="mt-0.5 mb-3 text-xs text-[#dee6ff]/65">
                                Add family or companions to your pass.
                            </p>

                            {guests.length > 0 ? (
                                <div className="divide-y divide-white/15">
                                    {guests.slice(0, 2).map((guest) => (
                                        <div
                                            key={guest.id}
                                            className="flex items-center gap-3 py-2.5"
                                        >
                                            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-xs font-bold text-[#2dd4bf]">
                                                {getInitials(guest.full_name)}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <b className="block truncate text-[13px] text-white">
                                                    {guest.full_name}
                                                </b>
                                                <small className="text-xs text-[#dee6ff]/65">
                                                    {guest.relationship || 'Guest'}
                                                </small>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="divide-y divide-white/15">
                                    <div className="flex items-center gap-3 py-2.5">
                                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-sm text-white">
                                            ＋
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <b className="block text-[13px] text-white">
                                                Add a guest
                                            </b>
                                            <small className="text-xs text-[#dee6ff]/65">
                                                Name, relation, meal preference
                                            </small>
                                        </div>
                                        <Link
                                            href={route('registration.index', {
                                                step: 2,
                                            })}
                                            className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
                                        >
                                            Add
                                        </Link>
                                    </div>
                                    <div className="flex items-center gap-3 py-2.5">
                                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-sm text-white">
                                            ＋
                                        </div>
                                        <div>
                                            <b className="block text-[13px] text-white">
                                                Add another guest
                                            </b>
                                            <small className="text-xs text-[#dee6ff]/65">
                                                Manage companions anytime in Step 2
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </article>

                        {/* 7. Travel & Stay Card (4 cols) */}
                        <article className="col-span-12 rounded-[20px] border border-white/15 bg-white/[0.075] p-5 shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl md:col-span-6 lg:col-span-4">
                            <h3 className="text-base font-bold text-white">
                                Travel &amp; stay
                            </h3>
                            <p className="mt-0.5 mb-3 text-xs text-[#dee6ff]/65">
                                Arrival, hotel and local transport
                            </p>

                            <div className="divide-y divide-white/15">
                                <div className="flex items-center gap-3 py-2.5">
                                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-sm">
                                        ✈
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <b className="block text-[13px] text-white">
                                            Arrival details
                                        </b>
                                        <small className="text-xs text-[#dee6ff]/65">
                                            Not added yet
                                        </small>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            toast.info(
                                                'Arrival form opening soon',
                                            )
                                        }
                                        className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
                                    >
                                        Add
                                    </button>
                                </div>
                                <div className="flex items-center gap-3 py-2.5">
                                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-sm">
                                        🏨
                                    </div>
                                    <div>
                                        <b className="block text-[13px] text-white">
                                            Hotel
                                        </b>
                                        <small className="text-xs text-[#dee6ff]/65">
                                            Booking opens after payment
                                        </small>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 py-2.5">
                                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-sm">
                                        🚐
                                    </div>
                                    <div>
                                        <b className="block text-[13px] text-white">
                                            Airport pickup
                                        </b>
                                        <small className="text-xs text-[#dee6ff]/65">
                                            Request once arrival is added
                                        </small>
                                    </div>
                                </div>
                            </div>
                        </article>

                        {/* 8. Announcements Card (4 cols) */}
                        <article className="col-span-12 rounded-[20px] border border-white/15 bg-white/[0.075] p-5 shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl lg:col-span-4">
                            <h3 className="text-base font-bold text-white">
                                Announcements
                            </h3>
                            <p className="mt-0.5 mb-3 text-xs text-[#dee6ff]/65">
                                From the organising committee
                            </p>

                            <div className="divide-y divide-white/15">
                                <div className="flex items-center gap-3 py-2.5">
                                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#f2bd48] shadow-[0_0_10px_#f2bd48]" />
                                    <div>
                                        <b className="block text-[13px] text-white">
                                            Early registration is open
                                        </b>
                                        <small className="text-xs text-[#dee6ff]/65">
                                            Fee slabs change as the conference
                                            gets closer.
                                        </small>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 py-2.5">
                                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#2dd4bf] shadow-[0_0_10px_#2dd4bf]" />
                                    <div>
                                        <b className="block text-[13px] text-white">
                                            Venue map published
                                        </b>
                                        <small className="text-xs text-[#dee6ff]/65">
                                            Find halls, food courts and help
                                            desks.
                                        </small>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 py-2.5">
                                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#6d83ff] shadow-[0_0_10px_#6d83ff]" />
                                    <div>
                                        <b className="block text-[13px] text-white">
                                            Visa invitation letters
                                        </b>
                                        <small className="text-xs text-[#dee6ff]/65">
                                            Available after payment
                                            confirmation.
                                        </small>
                                    </div>
                                </div>
                            </div>
                        </article>
                    </section>

                    <footer className="flex flex-wrap items-center justify-between gap-3 pt-2 text-[11px] text-[#dee6ff]/60">
                        <span>Rotary Conference 2027 · Delegate Hub</span>
                        <TechnologyPartner variant="dark" />
                    </footer>
                </main>
            </div>
        </div>
    );
}
