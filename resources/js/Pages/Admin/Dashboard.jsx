import { Head, Link, router, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

const NAV_ITEMS = [
    { id: 'overview', label: 'Overview' },
    { id: 'delegates', label: 'Delegates' },
    { id: 'registrations', label: 'Registrations' },
    { id: 'countries', label: 'Countries' },
    { id: 'schedule', label: 'Schedule' },
    { id: 'rewards', label: 'Passes' },
    { id: 'settings', label: 'Settings' },
];

const AVATAR_COLORS = [
    'from-[#6c4ed9] to-[#49328a]',
    'from-[#26b5c4] to-[#1b7a9c]',
    'from-[#e6648c] to-[#9b3d7a]',
    'from-[#f09d51] to-[#c45b42]',
    'from-[#47b881] to-[#247a5b]',
    'from-[#7c69ef] to-[#4b38b3]',
];

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
}

function getInitials(name = 'A') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('');
}

function NavIcon({ id, className = 'h-5 w-5' }) {
    switch (id) {
        case 'overview':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <rect x="3" y="3" width="7" height="7" rx="2" />
                    <rect x="14" y="3" width="7" height="7" rx="2" />
                    <rect x="3" y="14" width="7" height="7" rx="2" />
                    <rect x="14" y="14" width="7" height="7" rx="2" />
                </svg>
            );
        case 'delegates':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
            );
        case 'registrations':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="8" y1="13" x2="16" y2="13" />
                    <line x1="8" y1="17" x2="13" y2="17" />
                </svg>
            );
        case 'countries':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3.6 9h16.8M3.6 15h16.8" />
                    <path d="M12 3a14.5 14.5 0 0 0 0 18 14.5 14.5 0 0 0 0-18z" />
                </svg>
            );
        case 'schedule':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <rect x="3" y="4" width="18" height="18" rx="3" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
            );
        case 'rewards':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <rect x="2" y="5" width="20" height="14" rx="3" />
                    <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
            );
        default:
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
            );
    }
}

export default function Dashboard({
    stats = {
        totalDelegates: 0,
        verifiedDelegates: 0,
        thisWeekDelegates: 0,
        countriesCount: 0,
    },
    recentDelegates = [],
}) {
    const { auth } = usePage().props;
    const adminName = auth?.admin?.name || 'Admin';
    const firstName = adminName.split(' ')[0];

    const [activeNav, setActiveNav] = useState('overview');
    const [selectedRowId, setSelectedRowId] = useState(
        recentDelegates[0]?.id ?? null,
    );
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const pendingCount = Math.max(
        0,
        stats.totalDelegates - stats.verifiedDelegates,
    );
    const verificationRate =
        stats.totalDelegates > 0
            ? Math.round((stats.verifiedDelegates / stats.totalDelegates) * 100)
            : 0;

    const filteredDelegates = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return recentDelegates;
        return recentDelegates.filter(
            (d) =>
                d.name.toLowerCase().includes(q) ||
                d.country.toLowerCase().includes(q) ||
                d.email.toLowerCase().includes(q),
        );
    }, [recentDelegates, searchQuery]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#23cdb0] via-[#5d47c8] to-[#b867d4] p-3 sm:p-6 lg:p-10">
            <Head title="Admin Dashboard" />

            {/* Main Floating Window */}
            <div className="relative mx-auto flex max-w-[1260px] flex-col overflow-visible rounded-[28px] bg-white shadow-[0_30px_80px_rgba(29,17,72,0.32)] lg:flex-row">
                {/* Floating Purple Pill Sidebar (Desktop) */}
                <aside className="z-20 flex shrink-0 items-center justify-between gap-2 rounded-t-[28px] bg-[#49328a] px-4 py-3 text-white lg:my-10 lg:-ml-7 lg:w-[68px] lg:flex-col lg:rounded-[34px] lg:px-0 lg:py-6 lg:shadow-[0_20px_45px_rgba(45,24,105,0.4)]">
                    <div className="flex items-center gap-2 lg:flex-col lg:gap-3">
                        {NAV_ITEMS.map((item) => {
                            const isActive = activeNav === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    title={item.label}
                                    onClick={() => {
                                        if (
                                            item.id === 'registrations' ||
                                            item.id === 'delegates'
                                        ) {
                                            router.visit(
                                                route(
                                                    'admin.registrations.index',
                                                ),
                                            );
                                            return;
                                        }
                                        setActiveNav(item.id);
                                    }}
                                    className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                                        isActive
                                            ? 'bg-white/25 text-white shadow-inner'
                                            : 'text-white/65 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    <NavIcon id={item.id} />
                                </button>
                            );
                        })}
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

                {/* Center Workspace */}
                <main className="relative flex-1 overflow-hidden px-5 py-6 sm:px-9 sm:py-8 lg:rounded-l-[28px]">
                    {/* Subtle organic wave backdrop */}
                    <svg
                        className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
                        viewBox="0 0 800 600"
                        fill="none"
                        preserveAspectRatio="none"
                    >
                        <path
                            d="M-50 220 C 180 120, 360 340, 620 180 C 740 105, 820 140, 860 190 L 860 650 L -50 650 Z"
                            fill="#f6f3fc"
                        />
                    </svg>

                    <div className="relative z-10">
                        {/* Top Greeting Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h1 className="text-xl font-bold tracking-tight text-[#251c42] sm:text-2xl">
                                    {getGreeting()}, {firstName}!
                                </h1>
                                <p className="mt-0.5 text-xs text-[#8f88a8]">
                                    Rotary Conference 2026 — Registration &amp; Delegate Overview
                                </p>
                            </div>

                            <div className="flex items-center gap-2.5">
                                <span className="inline-flex items-center gap-2 rounded-xl border border-[#ebe6f7] bg-[#f8f6fd] px-3.5 py-2 text-xs font-medium text-[#524675]">
                                    Rotary Conference
                                    <svg className="h-3.5 w-3.5 text-[#8f88a8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M6 9l6 6 6-6" />
                                    </svg>
                                </span>
                                <Link
                                    href={route('home')}
                                    title="Visit Registration Page"
                                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#49328a] text-white shadow-sm transition hover:bg-[#3a2575]"
                                >
                                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                        <polyline points="15 3 21 3 21 9" />
                                        <line x1="10" y1="14" x2="21" y2="3" />
                                    </svg>
                                </Link>
                            </div>
                        </div>

                        {/* Middle Grid: Pass Cards + Recent Registrations */}
                        <div className="mt-7 grid grid-cols-1 gap-7 xl:grid-cols-12">
                            {/* Left Column: Stylized Pass Cards */}
                            <div className="space-y-3.5 xl:col-span-4">
                                {/* Card 1 */}
                                <div className="relative overflow-hidden rounded-2xl bg-[#272052] p-4 text-white shadow-[0_14px_30px_rgba(39,32,82,0.22)]">
                                    <svg
                                        className="pointer-events-none absolute -right-4 -top-6 h-28 w-44"
                                        viewBox="0 0 180 120"
                                        fill="none"
                                    >
                                        <path
                                            d="M20 0 C 60 45, 110 20, 180 70 L 180 0 Z"
                                            fill="#48d6df"
                                            opacity="0.85"
                                        />
                                        <path
                                            d="M0 95 C 50 55, 115 95, 180 55 L 180 120 L 0 120 Z"
                                            fill="#3e2d7d"
                                            opacity="0.7"
                                        />
                                    </svg>
                                    <div className="relative z-10">
                                        <div className="flex items-center justify-between">
                                            <span className="h-4 w-6 rounded-full bg-white/85" />
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-white/80">
                                                Delegates
                                            </span>
                                        </div>
                                        <p className="mt-3 font-mono text-xs tracking-widest text-white/90">
                                            RC26 •••• •••• {String(stats.totalDelegates).padStart(4, '0')}
                                        </p>
                                        <div className="mt-3 flex items-end justify-between text-[10px] text-white/75">
                                            <div>
                                                <div className="text-[9px] uppercase opacity-70">Total Registered</div>
                                                <div className="text-xs font-semibold text-white">
                                                    {stats.totalDelegates} Attendees
                                                </div>
                                            </div>
                                            <span>2026</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Card 2 */}
                                <div className="relative overflow-hidden rounded-2xl bg-[#1f2654] p-4 text-white shadow-[0_14px_30px_rgba(31,38,84,0.2)]">
                                    <svg
                                        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
                                        viewBox="0 0 220 110"
                                        fill="none"
                                    >
                                        <path d="M90 110 L 155 10 L 220 110 Z" fill="#3a4585" />
                                        <path d="M135 110 L 185 35 L 220 110 Z" fill="#5160ad" />
                                    </svg>
                                    <div className="relative z-10">
                                        <div className="flex items-center justify-between">
                                            <span className="h-4 w-6 rounded-full bg-white/80" />
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6ce5e8]">
                                                Verified
                                            </span>
                                        </div>
                                        <p className="mt-3 font-mono text-xs tracking-widest text-white/90">
                                            OTP •••• •••• {String(stats.verifiedDelegates).padStart(4, '0')}
                                        </p>
                                        <div className="mt-3 flex items-end justify-between text-[10px] text-white/75">
                                            <div>
                                                <div className="text-[9px] uppercase opacity-70">Email Verified</div>
                                                <div className="text-xs font-semibold text-white">
                                                    {verificationRate}% Verified
                                                </div>
                                            </div>
                                            <span>Active</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Add Pass Placeholder Card */}
                                <button
                                    type="button"
                                    onClick={() => setActiveNav('rewards')}
                                    className="flex h-20 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#cfc7e8] bg-[#faf8fe] text-xs font-medium text-[#7b7396] transition hover:border-[#49328a] hover:bg-[#f3effb] hover:text-[#49328a]"
                                >
                                    <span className="text-base leading-none">+</span>
                                    <span className="mt-1">Add Pass Tier</span>
                                </button>
                            </div>

                            {/* Right Column: Recent Registrations (All Transactions style) */}
                            <div className="xl:col-span-8">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-base font-bold text-[#251c42]">
                                            Recent Registrations
                                        </h2>
                                        <p className="mt-0.5 text-xs text-[#9c95b5]">
                                            This Week Summary
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 text-[#6b628c]">
                                        <button
                                            type="button"
                                            aria-label="Previous"
                                            className="rounded-lg p-1.5 transition hover:bg-[#f2eefb]"
                                        >
                                            ←
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Next"
                                            className="rounded-lg p-1.5 transition hover:bg-[#f2eefb]"
                                        >
                                            →
                                        </button>
                                    </div>
                                </div>

                                {/* Big Summary Metric Row */}
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e6f9f2] text-xs font-bold text-[#1ea672]">
                                            R
                                        </span>
                                        <span className="text-2xl font-extrabold text-[#251c42]">
                                            {stats.thisWeekDelegates}
                                        </span>
                                        <span className="text-sm font-medium text-[#8f88a8]">
                                            This Week
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-5 text-xs font-semibold">
                                        <span className="text-[#1ea672]">
                                            ↑ {stats.verifiedDelegates}{' '}
                                            <span className="font-normal text-[#9c95b5]">Verified</span>
                                        </span>
                                        <span className="text-[#e05d73]">
                                            ↓ {pendingCount}{' '}
                                            <span className="font-normal text-[#9c95b5]">Pending</span>
                                        </span>
                                        <Link
                                            href={route(
                                                'admin.registrations.index',
                                            )}
                                            className="rounded-lg bg-[#49328a]/10 px-2.5 py-1 text-[11px] font-semibold text-[#49328a] transition hover:bg-[#49328a] hover:text-white"
                                        >
                                            View All →
                                        </Link>
                                    </div>
                                </div>

                                {/* Registration List */}
                                <div className="mt-4 space-y-2.5">
                                    {recentDelegates.length === 0 ? (
                                        <div className="rounded-2xl border border-dashed border-[#dcd5f2] bg-[#faf8fe] px-5 py-8 text-center text-xs text-[#8f88a8]">
                                            No delegates registered yet. New registrations from the home page will appear here.
                                        </div>
                                    ) : (
                                        recentDelegates.slice(0, 3).map((delegate, idx) => {
                                            const isSelected = selectedRowId === delegate.id;
                                            return (
                                                <div
                                                    key={delegate.id}
                                                    onClick={() => setSelectedRowId(delegate.id)}
                                                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-3 transition ${
                                                        isSelected
                                                            ? 'bg-white shadow-[0_14px_34px_rgba(73,50,138,0.14)] ring-1 ring-[#ebe6f7]'
                                                            : 'hover:bg-white/80'
                                                    }`}
                                                >
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <div
                                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white ${
                                                                AVATAR_COLORS[idx % AVATAR_COLORS.length]
                                                            }`}
                                                        >
                                                            {getInitials(delegate.name)}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-semibold text-[#251c42]">
                                                                {delegate.name}
                                                            </p>
                                                            <p className="truncate text-[11px] text-[#9c95b5]">
                                                                {delegate.country} • {delegate.joined_at}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex shrink-0 items-center gap-4">
                                                        <span className="hidden text-xs font-semibold text-[#251c42] sm:inline">
                                                            {delegate.verified ? 'Verified' : 'Pending'}
                                                        </span>
                                                        <span
                                                            className={`flex h-7 w-12 items-center rounded-full p-1 transition ${
                                                                delegate.verified
                                                                    ? 'justify-end bg-[#49328a]'
                                                                    : 'justify-start bg-[#dcd5f2]'
                                                            }`}
                                                        >
                                                            <span className="h-5 w-5 rounded-full bg-white shadow" />
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Bottom Row: Quick Summary */}
                        <div className="mt-8">
                            <div className="flex items-center justify-between">
                                <h2 className="text-base font-bold text-[#251c42]">
                                    Quick Summary On Conference
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setActiveNav('delegates')}
                                    className="text-xs font-medium text-[#7b7396] hover:text-[#49328a]"
                                >
                                    View All
                                </button>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                                {/* Card 1: Total Delegates (Area Wave) */}
                                <div className="flex flex-col justify-between overflow-hidden rounded-2xl bg-white pt-4 shadow-[0_10px_28px_rgba(73,50,138,0.08)] ring-1 ring-[#f0ecf9]">
                                    <div className="px-4">
                                        <div className="flex items-center justify-between text-[11px] text-[#8f88a8]">
                                            <span>Delegates</span>
                                            <span className="text-[#1ea672]">↗</span>
                                        </div>
                                        <div className="mt-1 text-xl font-extrabold text-[#251c42]">
                                            {stats.totalDelegates}
                                        </div>
                                        <div className="text-[10px] text-[#a7a0be]">Total</div>
                                    </div>
                                    <svg className="mt-2 h-12 w-full" viewBox="0 0 140 48" preserveAspectRatio="none">
                                        <path
                                            d="M0 34 C 22 14, 40 30, 62 18 C 84 6, 106 24, 140 14 L 140 48 L 0 48 Z"
                                            fill="#49328a"
                                        />
                                    </svg>
                                </div>

                                {/* Card 2: Verified (Cyan Line) */}
                                <div className="flex flex-col justify-between overflow-hidden rounded-2xl bg-white pt-4 shadow-[0_10px_28px_rgba(73,50,138,0.08)] ring-1 ring-[#f0ecf9]">
                                    <div className="px-4">
                                        <div className="flex items-center justify-between text-[11px] text-[#8f88a8]">
                                            <span>Verified</span>
                                            <span className="text-[#1ea672]">↗</span>
                                        </div>
                                        <div className="mt-1 text-xl font-extrabold text-[#251c42]">
                                            {stats.verifiedDelegates}
                                        </div>
                                        <div className="text-[10px] text-[#a7a0be]">Emails</div>
                                    </div>
                                    <svg className="mt-2 h-12 w-full" viewBox="0 0 140 48" preserveAspectRatio="none">
                                        <path
                                            d="M0 36 C 28 32, 48 16, 74 22 C 98 28, 118 12, 140 20"
                                            fill="none"
                                            stroke="#5cd2e6"
                                            strokeWidth="2.5"
                                        />
                                        <circle cx="74" cy="22" r="4" fill="#ffffff" stroke="#5cd2e6" strokeWidth="2" />
                                    </svg>
                                </div>

                                {/* Card 3: Countries (Bars) */}
                                <div className="flex flex-col justify-between overflow-hidden rounded-2xl bg-white pb-2 pt-4 shadow-[0_10px_28px_rgba(73,50,138,0.08)] ring-1 ring-[#f0ecf9]">
                                    <div className="px-4">
                                        <div className="flex items-center justify-between text-[11px] text-[#8f88a8]">
                                            <span>Countries</span>
                                            <span className="text-[#1ea672]">↗</span>
                                        </div>
                                        <div className="mt-1 text-xl font-extrabold text-[#251c42]">
                                            {stats.countriesCount}
                                        </div>
                                        <div className="text-[10px] text-[#a7a0be]">Regions</div>
                                    </div>
                                    <div className="mt-3 flex h-10 items-end justify-between gap-1 px-4">
                                        {[45, 75, 55, 90, 40, 70, 85].map((h, i) => (
                                            <span
                                                key={i}
                                                style={{ height: `${h}%` }}
                                                className={`w-1.5 rounded-full ${
                                                    i % 2 === 0 ? 'bg-[#49328a]' : 'bg-[#69d2e7]'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Card 4: Verification Graph (Donut) */}
                                <div className="flex flex-col justify-between overflow-hidden rounded-2xl bg-white pb-3 pt-4 shadow-[0_10px_28px_rgba(73,50,138,0.08)] ring-1 ring-[#f0ecf9]">
                                    <div className="px-4">
                                        <div className="flex items-center justify-between text-[11px] text-[#8f88a8]">
                                            <span>Rate</span>
                                            <span className="text-[#1ea672]">↗</span>
                                        </div>
                                        <div className="mt-1 text-xl font-extrabold text-[#251c42]">
                                            {verificationRate}%
                                        </div>
                                    </div>
                                    <div className="mt-1 flex items-center justify-center">
                                        <svg className="h-12 w-12 -rotate-90" viewBox="0 0 42 42">
                                            <circle cx="21" cy="21" r="14" fill="none" stroke="#e9e4f7" strokeWidth="6" />
                                            <circle
                                                cx="21"
                                                cy="21"
                                                r="14"
                                                fill="none"
                                                stroke="#49328a"
                                                strokeWidth="6"
                                                strokeDasharray={`${Math.max(10, verificationRate * 0.88)} 88`}
                                            />
                                            <circle
                                                cx="21"
                                                cy="21"
                                                r="14"
                                                fill="none"
                                                stroke="#5cd2e6"
                                                strokeWidth="6"
                                                strokeDasharray="24 88"
                                                strokeDashoffset="-60"
                                            />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>

                {/* Right Lavender Sidebar (Delegates / Contacts + Reminder) */}
                <aside className="flex w-full shrink-0 flex-col justify-between rounded-b-[28px] bg-[#f4f1fb] p-6 lg:w-[300px] lg:rounded-r-[28px] lg:rounded-bl-none">
                    <div>
                        {/* Top Icon Bar */}
                        <div className="flex items-center justify-end gap-2.5">
                            <button
                                type="button"
                                aria-label="Messages"
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#6b628c] shadow-sm transition hover:text-[#49328a]"
                            >
                                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                </svg>
                            </button>
                            <button
                                type="button"
                                aria-label="Notifications"
                                className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#6b628c] shadow-sm transition hover:text-[#49328a]"
                            >
                                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                                </svg>
                                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#e05d73]" />
                            </button>
                            <div
                                title={auth?.admin?.email}
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#f09d51] to-[#e05d73] text-xs font-bold text-white shadow-sm"
                            >
                                {getInitials(adminName)}
                            </div>
                        </div>

                        {/* Contacts / Delegates Header */}
                        <div className="mt-7 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-[#251c42]">
                                    Delegates
                                </h2>
                                <p className="text-[11px] text-[#8f88a8]">
                                    Latest conference registrations
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSearchOpen((prev) => !prev)}
                                aria-label="Search delegates"
                                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#6b628c] shadow-sm transition hover:text-[#49328a]"
                            >
                                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="11" cy="11" r="8" />
                                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                </svg>
                            </button>
                        </div>

                        {searchOpen && (
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Filter by name or country..."
                                className="mt-3 h-9 w-full rounded-xl border border-[#dfd8f3] bg-white px-3 text-xs text-[#251c42] placeholder-[#a7a0be] focus:border-[#49328a] focus:outline-none"
                            />
                        )}

                        {/* Delegates List */}
                        <div className="mt-5 space-y-3.5">
                            {filteredDelegates.length === 0 ? (
                                <p className="py-4 text-center text-xs text-[#8f88a8]">
                                    No matching delegates.
                                </p>
                            ) : (
                                filteredDelegates.map((delegate, idx) => (
                                    <div
                                        key={delegate.id}
                                        className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-white/70"
                                    >
                                        <div
                                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white shadow-sm ${
                                                AVATAR_COLORS[idx % AVATAR_COLORS.length]
                                            }`}
                                        >
                                            {getInitials(delegate.name)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-semibold text-[#251c42]">
                                                {delegate.name}
                                            </p>
                                            <p className="truncate text-[11px] text-[#8f88a8]">
                                                {delegate.country}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Bottom Reminder Card */}
                    <div className="relative mt-8 overflow-hidden rounded-2xl bg-[#ebe4f9] p-4">
                        <div className="relative z-10">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#e05d73] shadow-sm">
                                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                                </svg>
                            </span>
                            <p className="mt-3 text-xs font-bold leading-snug text-[#251c42]">
                                Rotary Conference 2026
                            </p>
                            <div className="mt-1 flex items-center justify-between gap-2">
                                <p className="text-[11px] text-[#524675]">
                                    {stats.totalDelegates} delegates registered so far
                                </p>
                                <Link
                                    href={route('home')}
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#49328a] text-xs text-white transition hover:bg-[#3a2575]"
                                >
                                    →
                                </Link>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
