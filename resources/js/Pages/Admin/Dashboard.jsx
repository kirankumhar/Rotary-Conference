import AdminHubLayout from '@/Layouts/AdminHubLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';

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

export default function Dashboard({
    stats = {
        totalDelegates: 0,
        verifiedDelegates: 0,
        thisWeekDelegates: 0,
        countriesCount: 0,
        finalSubmittedCount: 0,
        paidRegistrationsCount: 0,
        totalRevenue: 0,
        currency: 'USD',
        pdfDownloadsCount: 0,
        baseFee: 795,
        guestFee: 150,
        idCardEnabled: false,
    },
    recentDelegates = [],
    countryBreakdown = [],
    recentDownloads = [],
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
    const [notifOpen, setNotifOpen] = useState(false);
    const [notifRead, setNotifRead] = useState(false);
    const notifRef = useRef(null);

    const notifications = useMemo(() => {
        const regItems = recentDelegates.slice(0, 4).map((d) => ({
            id: `reg-${d.id}`,
            type: 'registration',
            title: `${d.name} registered`,
            subtitle: `${d.country} • ${d.joined_at}`,
            badge: d.payment_status === 'paid' ? 'Paid' : d.final_submitted ? 'Final' : 'Pending',
            href: d.registration_id
                ? route('admin.registrations.show', d.registration_id)
                : route('admin.registrations.index'),
        }));

        const dlItems = recentDownloads.slice(0, 3).map((dl) => ({
            id: `dl-${dl.id}`,
            type: 'download',
            title: `${dl.user_name} downloaded PDF`,
            subtitle: `${dl.registration_code} • ${dl.downloaded_at}`,
            badge: 'PDF',
            href: dl.registration_id
                ? route('admin.registrations.show', dl.registration_id)
                : route('admin.registrations.index'),
        }));

        return [...regItems, ...dlItems].slice(0, 6);
    }, [recentDelegates, recentDownloads]);

    useEffect(() => {
        if (!notifOpen) return;

        const handleOutside = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setNotifOpen(false);
            }
        };
        const handleEsc = (e) => {
            if (e.key === 'Escape') setNotifOpen(false);
        };

        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleEsc);

        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [notifOpen]);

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
        <AdminHubLayout
            active={activeNav}
            onSelect={setActiveNav}
            title="Admin Dashboard"
            subtitle="Rotary District Conference 2028 · Overview"
        >
            {({ isLight }) => (
                <div
                    className={`flex flex-col overflow-hidden rounded-[20px] border backdrop-blur-xl lg:flex-row ${
                        isLight
                            ? 'border-white/95 bg-white/85 text-slate-900 shadow-[0_14px_40px_rgba(124,58,237,0.09)]'
                            : 'border-white/[0.08] bg-[#0c0c12]/90 text-[#f5f3fa] shadow-[0_16px_44px_rgba(0,0,0,0.65)]'
                    }`}
                >
                    <Head title="Admin Dashboard" />

                    {/* Center Workspace */}
                    <div className="relative flex-1 overflow-hidden px-5 py-6 sm:px-8 sm:py-7">
                    {/* Subtle organic wave backdrop */}
                    <svg
                        className={`pointer-events-none absolute inset-0 h-full w-full ${isLight ? 'opacity-40' : 'opacity-[0.04]'}`}
                        viewBox="0 0 800 600"
                        fill="none"
                        preserveAspectRatio="none"
                    >
                        <path
                            d="M-50 220 C 180 120, 360 340, 620 180 C 740 105, 820 140, 860 190 L 860 650 L -50 650 Z"
                            fill={isLight ? '#f6f3fc' : '#a855f7'}
                        />
                    </svg>

                    <div className="relative z-10">
                        {/* Top Greeting Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h1
                                    className={`text-xl font-bold tracking-tight sm:text-2xl ${
                                        isLight ? 'text-[#251c42]' : 'text-white'
                                    }`}
                                >
                                    {getGreeting()}, {firstName}!
                                </h1>
                                <p
                                    className={`mt-0.5 text-xs ${
                                        isLight ? 'text-[#8f88a8]' : 'text-[#c4c0d8]/65'
                                    }`}
                                >
                                    Rotary Conference 2026 — Registration &amp; Delegate Overview
                                </p>
                            </div>

                            <div className="flex items-center gap-2.5">
                                <span
                                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                                        isLight
                                            ? 'border-[#ebe6f7] bg-[#f8f6fd] text-[#524675]'
                                            : 'border-white/10 bg-white/[0.06] text-[#e5e2f0]'
                                    }`}
                                >
                                    Rotary Conference
                                    <svg
                                        className={`h-3.5 w-3.5 ${isLight ? 'text-[#8f88a8]' : 'text-[#c4c0d8]/70'}`}
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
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

                        {/* Conditional Tab Content: Countries or Settings */}
                        {activeNav === 'countries' ? (
                            <div className="mt-7 rounded-2xl border border-[#ebe6f7] bg-white p-6 shadow-sm">
                                <div className="flex items-center justify-between gap-3 border-b border-[#efeaf9] pb-4">
                                    <div>
                                        <h2 className="text-base font-bold text-[#251c42]">
                                            Delegates by Country ({stats.countriesCount})
                                        </h2>
                                        <p className="mt-0.5 text-xs text-[#8f88a8]">
                                            Regional distribution of registered delegates.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setActiveNav('overview')}
                                        className="rounded-xl bg-[#f4f1fb] px-3.5 py-2 text-xs font-semibold text-[#49328a] hover:bg-[#ebe4f9]"
                                    >
                                        ← Back to Overview
                                    </button>
                                </div>
                                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {countryBreakdown.length === 0 ? (
                                        <p className="text-xs text-[#8f88a8]">No delegates registered yet.</p>
                                    ) : (
                                        countryBreakdown.map((item) => (
                                            <div
                                                key={item.country}
                                                className="flex items-center justify-between rounded-xl border border-[#efeaf9] bg-[#faf8fe] px-4 py-3"
                                            >
                                                <span className="text-xs font-semibold text-[#251c42]">
                                                    {item.country}
                                                </span>
                                                <span className="rounded-full bg-[#49328a] px-2.5 py-0.5 text-[11px] font-bold text-white">
                                                    {item.total}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        ) : activeNav === 'settings' ? (
                            <div className="mt-7 rounded-2xl border border-[#ebe6f7] bg-white p-6 shadow-sm">
                                <div className="flex items-center justify-between gap-3 border-b border-[#efeaf9] pb-4">
                                    <div>
                                        <h2 className="text-base font-bold text-[#251c42]">
                                            Conference Settings &amp; Feature Flags
                                        </h2>
                                        <p className="mt-0.5 text-xs text-[#8f88a8]">
                                            Active registration pricing and portal module status.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setActiveNav('overview')}
                                        className="rounded-xl bg-[#f4f1fb] px-3.5 py-2 text-xs font-semibold text-[#49328a] hover:bg-[#ebe4f9]"
                                    >
                                        ← Back to Overview
                                    </button>
                                </div>
                                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    <div className="rounded-xl border border-[#efeaf9] bg-[#faf8fe] p-4">
                                        <p className="text-[11px] font-semibold uppercase text-[#8f88a8]">Base Delegate Fee</p>
                                        <p className="mt-1 text-lg font-extrabold text-[#251c42]">
                                            {Number(stats.baseFee ?? 795).toFixed(2)} {stats.currency || 'USD'}
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-[#efeaf9] bg-[#faf8fe] p-4">
                                        <p className="text-[11px] font-semibold uppercase text-[#8f88a8]">Adult Guest Fee</p>
                                        <p className="mt-1 text-lg font-extrabold text-[#251c42]">
                                            {Number(stats.guestFee ?? 150).toFixed(2)} {stats.currency || 'USD'}
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-[#efeaf9] bg-[#faf8fe] p-4">
                                        <p className="text-[11px] font-semibold uppercase text-[#8f88a8]">Delegate ID Card</p>
                                        <p className="mt-1 text-sm font-bold text-[#251c42]">
                                            {stats.idCardEnabled ? 'Active' : 'Disabled until conference'}
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-5">
                                    <Link
                                        href={route('admin.pricing.index')}
                                        className="inline-flex items-center rounded-xl bg-[#49328a] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#3a2575]"
                                    >
                                        Manage Pricing &amp; Sessions →
                                    </Link>
                                </div>
                            </div>
                        ) : (
                        <>
                        {/* Middle Grid: Pass Cards + Recent Registrations */}
                        <div className="mt-7 grid grid-cols-1 gap-7 xl:grid-cols-12">
                            {/* Left Column: Stylized Pass Cards */}
                            <div className="space-y-3.5 xl:col-span-4">
                                {/* Card 1: Revenue & Paid */}
                                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2d1b69] via-[#6d28d9] to-[#c026d3] p-4 text-white shadow-[0_14px_32px_rgba(109,40,217,0.28)]">
                                    <svg
                                        className="pointer-events-none absolute -right-4 -top-6 h-28 w-44"
                                        viewBox="0 0 180 120"
                                        fill="none"
                                    >
                                        <path
                                            d="M20 0 C 60 45, 110 20, 180 70 L 180 0 Z"
                                            fill="#f472b6"
                                            opacity="0.35"
                                        />
                                        <path
                                            d="M0 95 C 50 55, 115 95, 180 55 L 180 120 L 0 120 Z"
                                            fill="#a855f7"
                                            opacity="0.35"
                                        />
                                    </svg>
                                    <div className="relative z-10">
                                        <div className="flex items-center justify-between">
                                            <span className="h-4 w-6 rounded-full bg-white/85" />
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-white/80">
                                                Revenue
                                            </span>
                                        </div>
                                        <p className="mt-3 font-mono text-base font-bold tracking-wide text-white">
                                            {Number(stats.totalRevenue || 0).toFixed(2)} {stats.currency || 'USD'}
                                        </p>
                                        <div className="mt-3 flex items-end justify-between text-[10px] text-white/75">
                                            <div>
                                                <div className="text-[9px] uppercase opacity-70">Paid Registrations</div>
                                                <div className="text-xs font-semibold text-white">
                                                    {stats.paidRegistrationsCount ?? 0} Confirmed Paid
                                                </div>
                                            </div>
                                            <span>2027</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Card 2: Final Submitted & PDF Downloads */}
                                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#3b2667] via-[#5b21b6] to-[#9333ea] p-4 text-white shadow-[0_14px_30px_rgba(91,33,182,0.24)]">
                                    <svg
                                        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
                                        viewBox="0 0 220 110"
                                        fill="none"
                                    >
                                        <path d="M90 110 L 155 10 L 220 110 Z" fill="#c084fc" />
                                        <path d="M135 110 L 185 35 L 220 110 Z" fill="#f472b6" />
                                    </svg>
                                    <div className="relative z-10">
                                        <div className="flex items-center justify-between">
                                            <span className="h-4 w-6 rounded-full bg-white/80" />
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6ce5e8]">
                                                Final Submitted
                                            </span>
                                        </div>
                                        <p className="mt-3 font-mono text-xs tracking-widest text-white/90">
                                            SUB •••• •••• {String(stats.finalSubmittedCount ?? 0).padStart(4, '0')}
                                        </p>
                                        <div className="mt-3 flex items-end justify-between text-[10px] text-white/75">
                                            <div>
                                                <div className="text-[9px] uppercase opacity-70">PDF Downloads</div>
                                                <div className="text-xs font-semibold text-white">
                                                    {stats.pdfDownloadsCount ?? 0} Downloads
                                                </div>
                                            </div>
                                            <span>{verificationRate}% Verified</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Manage Pricing & Sessions Card */}
                                <Link
                                    href={route('admin.pricing.index')}
                                    className={`flex h-20 w-full flex-col items-center justify-center rounded-2xl border border-dashed text-xs font-medium transition ${
                                        isLight
                                            ? 'border-[#cfc7e8] bg-[#faf8fe] text-[#7b7396] hover:border-[#49328a] hover:bg-[#f3effb] hover:text-[#49328a]'
                                            : 'border-white/20 bg-white/[0.04] text-[#c4c0d8]/80 hover:border-[#a855f7] hover:bg-white/[0.08] hover:text-white'
                                    }`}
                                >
                                    <span className="text-base leading-none">+</span>
                                    <span className="mt-1">Manage Pricing &amp; Sessions</span>
                                </Link>
                            </div>

                            {/* Right Column: Recent Registrations (All Transactions style) */}
                            <div className="xl:col-span-8">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2
                                            className={`text-base font-bold ${
                                                isLight ? 'text-[#251c42]' : 'text-white'
                                            }`}
                                        >
                                            Recent Registrations
                                        </h2>
                                        <p
                                            className={`mt-0.5 text-xs ${
                                                isLight ? 'text-[#9c95b5]' : 'text-[#c4c0d8]/65'
                                            }`}
                                        >
                                            This Week Summary
                                        </p>
                                    </div>
                                    <div
                                        className={`flex items-center gap-2 ${
                                            isLight ? 'text-[#6b628c]' : 'text-[#c4c0d8]/75'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            aria-label="Previous"
                                            className={`rounded-lg p-1.5 transition ${
                                                isLight ? 'hover:bg-[#f2eefb]' : 'hover:bg-white/10'
                                            }`}
                                        >
                                            ←
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Next"
                                            className={`rounded-lg p-1.5 transition ${
                                                isLight ? 'hover:bg-[#f2eefb]' : 'hover:bg-white/10'
                                            }`}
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
                                        <span
                                            className={`text-2xl font-extrabold ${
                                                isLight ? 'text-[#251c42]' : 'text-white'
                                            }`}
                                        >
                                            {stats.thisWeekDelegates}
                                        </span>
                                        <span
                                            className={`text-sm font-medium ${
                                                isLight ? 'text-[#8f88a8]' : 'text-[#c4c0d8]/70'
                                            }`}
                                        >
                                            This Week
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-5 text-xs font-semibold">
                                        <span className="text-[#1ea672]">
                                            ↑ {stats.verifiedDelegates}{' '}
                                            <span
                                                className={`font-normal ${
                                                    isLight ? 'text-[#9c95b5]' : 'text-[#c4c0d8]/65'
                                                }`}
                                            >
                                                Verified
                                            </span>
                                        </span>
                                        <span className="text-[#e05d73]">
                                            ↓ {pendingCount}{' '}
                                            <span
                                                className={`font-normal ${
                                                    isLight ? 'text-[#9c95b5]' : 'text-[#c4c0d8]/65'
                                                }`}
                                            >
                                                Pending
                                            </span>
                                        </span>
                                        <Link
                                            href={route(
                                                'admin.registrations.index',
                                            )}
                                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                                                isLight
                                                    ? 'bg-[#49328a]/10 text-[#49328a] hover:bg-[#49328a] hover:text-white'
                                                    : 'bg-white/10 text-[#d8b4fe] hover:bg-[#7c3aed] hover:text-white'
                                            }`}
                                        >
                                            View All →
                                        </Link>
                                    </div>
                                </div>

                                {/* Registration List */}
                                <div className="mt-4 space-y-2.5">
                                    {recentDelegates.length === 0 ? (
                                        <div
                                            className={`rounded-2xl border border-dashed px-5 py-8 text-center text-xs ${
                                                isLight
                                                    ? 'border-[#dcd5f2] bg-[#faf8fe] text-[#8f88a8]'
                                                    : 'border-white/15 bg-white/[0.04] text-[#c4c0d8]/65'
                                            }`}
                                        >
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
                                                            ? isLight
                                                                ? 'bg-white shadow-[0_14px_34px_rgba(73,50,138,0.14)] ring-1 ring-[#ebe6f7]'
                                                                : 'bg-white/[0.08] shadow-[0_14px_34px_rgba(0,0,0,0.4)] ring-1 ring-white/15'
                                                            : isLight
                                                              ? 'hover:bg-white/80'
                                                              : 'hover:bg-white/[0.05]'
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
                                                            <p
                                                                className={`truncate text-sm font-semibold ${
                                                                    isLight ? 'text-[#251c42]' : 'text-white'
                                                                }`}
                                                            >
                                                                {delegate.name}
                                                            </p>
                                                            <p
                                                                className={`truncate text-[11px] ${
                                                                    isLight ? 'text-[#9c95b5]' : 'text-[#c4c0d8]/65'
                                                                }`}
                                                            >
                                                                {delegate.country} • {delegate.joined_at}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex shrink-0 items-center gap-2.5">
                                                        <span
                                                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                                delegate.payment_status === 'paid'
                                                                    ? isLight
                                                                        ? 'bg-emerald-50 text-emerald-700'
                                                                        : 'bg-emerald-500/20 text-emerald-300'
                                                                    : isLight
                                                                      ? 'bg-amber-50 text-amber-700'
                                                                      : 'bg-amber-500/20 text-amber-300'
                                                            }`}
                                                        >
                                                            {delegate.final_submitted
                                                                ? 'Final'
                                                                : delegate.payment_status}
                                                        </span>
                                                        {delegate.registration_id && (
                                                            <Link
                                                                href={route(
                                                                    'admin.registrations.show',
                                                                    delegate.registration_id,
                                                                )}
                                                                onClick={(e) =>
                                                                    e.stopPropagation()
                                                                }
                                                                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                                                                    isLight
                                                                        ? 'bg-[#f4f1fb] text-[#49328a] hover:bg-[#49328a] hover:text-white'
                                                                        : 'bg-white/10 text-[#e5e2f0] hover:bg-[#7c3aed] hover:text-white'
                                                                }`}
                                                            >
                                                                View →
                                                            </Link>
                                                        )}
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
                                <h2
                                    className={`text-base font-bold ${
                                        isLight ? 'text-[#251c42]' : 'text-white'
                                    }`}
                                >
                                    Quick Summary On Conference
                                </h2>
                                <Link
                                    href={route('admin.registrations.index')}
                                    className={`text-xs font-medium ${
                                        isLight
                                            ? 'text-[#7b7396] hover:text-[#49328a]'
                                            : 'text-[#c4c0d8]/75 hover:text-white'
                                    }`}
                                >
                                    View All
                                </Link>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                                {/* Card 1: Total Delegates (Area Wave) */}
                                <div
                                    className={`flex flex-col justify-between overflow-hidden rounded-2xl pt-4 ring-1 ${
                                        isLight
                                            ? 'bg-white shadow-[0_10px_28px_rgba(73,50,138,0.08)] ring-[#f0ecf9]'
                                            : 'bg-[#13131b] shadow-[0_10px_28px_rgba(0,0,0,0.45)] ring-white/[0.08]'
                                    }`}
                                >
                                    <div className="px-4">
                                        <div
                                            className={`flex items-center justify-between text-[11px] ${
                                                isLight ? 'text-[#8f88a8]' : 'text-[#c4c0d8]/70'
                                            }`}
                                        >
                                            <span>Delegates</span>
                                            <span className="text-[#1ea672]">↗</span>
                                        </div>
                                        <div
                                            className={`mt-1 text-xl font-extrabold ${
                                                isLight ? 'text-[#251c42]' : 'text-white'
                                            }`}
                                        >
                                            {stats.totalDelegates}
                                        </div>
                                        <div
                                            className={`text-[10px] ${
                                                isLight ? 'text-[#a7a0be]' : 'text-[#c4c0d8]/55'
                                            }`}
                                        >
                                            Total
                                        </div>
                                    </div>
                                    <svg className="mt-2 h-12 w-full" viewBox="0 0 140 48" preserveAspectRatio="none">
                                        <path
                                            d="M0 34 C 22 14, 40 30, 62 18 C 84 6, 106 24, 140 14 L 140 48 L 0 48 Z"
                                            fill="#49328a"
                                        />
                                    </svg>
                                </div>

                                {/* Card 2: Verified (Cyan Line) */}
                                <div
                                    className={`flex flex-col justify-between overflow-hidden rounded-2xl pt-4 ring-1 ${
                                        isLight
                                            ? 'bg-white shadow-[0_10px_28px_rgba(73,50,138,0.08)] ring-[#f0ecf9]'
                                            : 'bg-[#13131b] shadow-[0_10px_28px_rgba(0,0,0,0.45)] ring-white/[0.08]'
                                    }`}
                                >
                                    <div className="px-4">
                                        <div
                                            className={`flex items-center justify-between text-[11px] ${
                                                isLight ? 'text-[#8f88a8]' : 'text-[#c4c0d8]/70'
                                            }`}
                                        >
                                            <span>Verified</span>
                                            <span className="text-[#1ea672]">↗</span>
                                        </div>
                                        <div
                                            className={`mt-1 text-xl font-extrabold ${
                                                isLight ? 'text-[#251c42]' : 'text-white'
                                            }`}
                                        >
                                            {stats.verifiedDelegates}
                                        </div>
                                        <div
                                            className={`text-[10px] ${
                                                isLight ? 'text-[#a7a0be]' : 'text-[#c4c0d8]/55'
                                            }`}
                                        >
                                            Emails
                                        </div>
                                    </div>
                                    <svg className="mt-2 h-12 w-full" viewBox="0 0 140 48" preserveAspectRatio="none">
                                        <path
                                            d="M0 36 C 28 32, 48 16, 74 22 C 98 28, 118 12, 140 20"
                                            fill="none"
                                            stroke="#5cd2e6"
                                            strokeWidth="2.5"
                                        />
                                        <circle cx="74" cy="22" r="4" fill={isLight ? '#ffffff' : '#13131b'} stroke="#5cd2e6" strokeWidth="2" />
                                    </svg>
                                </div>

                                {/* Card 3: Countries (Bars) */}
                                <div
                                    className={`flex flex-col justify-between overflow-hidden rounded-2xl pb-2 pt-4 ring-1 ${
                                        isLight
                                            ? 'bg-white shadow-[0_10px_28px_rgba(73,50,138,0.08)] ring-[#f0ecf9]'
                                            : 'bg-[#13131b] shadow-[0_10px_28px_rgba(0,0,0,0.45)] ring-white/[0.08]'
                                    }`}
                                >
                                    <div className="px-4">
                                        <div
                                            className={`flex items-center justify-between text-[11px] ${
                                                isLight ? 'text-[#8f88a8]' : 'text-[#c4c0d8]/70'
                                            }`}
                                        >
                                            <span>Countries</span>
                                            <span className="text-[#1ea672]">↗</span>
                                        </div>
                                        <div
                                            className={`mt-1 text-xl font-extrabold ${
                                                isLight ? 'text-[#251c42]' : 'text-white'
                                            }`}
                                        >
                                            {stats.countriesCount}
                                        </div>
                                        <div
                                            className={`text-[10px] ${
                                                isLight ? 'text-[#a7a0be]' : 'text-[#c4c0d8]/55'
                                            }`}
                                        >
                                            Regions
                                        </div>
                                    </div>
                                    <div className="mt-3 flex h-10 items-end justify-between gap-1 px-4">
                                        {[45, 75, 55, 90, 40, 70, 85].map((h, i) => (
                                            <span
                                                key={i}
                                                style={{ height: `${h}%` }}
                                                className={`w-1.5 rounded-full ${
                                                    i % 2 === 0 ? 'bg-[#7c3aed]' : 'bg-[#69d2e7]'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Card 4: Verification Graph (Donut) */}
                                <div
                                    className={`flex flex-col justify-between overflow-hidden rounded-2xl pb-3 pt-4 ring-1 ${
                                        isLight
                                            ? 'bg-white shadow-[0_10px_28px_rgba(73,50,138,0.08)] ring-[#f0ecf9]'
                                            : 'bg-[#13131b] shadow-[0_10px_28px_rgba(0,0,0,0.45)] ring-white/[0.08]'
                                    }`}
                                >
                                    <div className="px-4">
                                        <div
                                            className={`flex items-center justify-between text-[11px] ${
                                                isLight ? 'text-[#8f88a8]' : 'text-[#c4c0d8]/70'
                                            }`}
                                        >
                                            <span>Rate</span>
                                            <span className="text-[#1ea672]">↗</span>
                                        </div>
                                        <div
                                            className={`mt-1 text-xl font-extrabold ${
                                                isLight ? 'text-[#251c42]' : 'text-white'
                                            }`}
                                        >
                                            {verificationRate}%
                                        </div>
                                    </div>
                                    <div className="mt-1 flex items-center justify-center">
                                        <svg className="h-12 w-12 -rotate-90" viewBox="0 0 42 42">
                                            <circle cx="21" cy="21" r="14" fill="none" stroke={isLight ? '#e9e4f7' : 'rgba(255,255,255,0.1)'} strokeWidth="6" />
                                            <circle
                                                cx="21"
                                                cy="21"
                                                r="14"
                                                fill="none"
                                                stroke="#7c3aed"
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
                        </>
                        )}
                    </div>
                </div>

                {/* Right Lavender Sidebar (Delegates / Contacts + Reminder) */}
                <aside
                    className={`flex w-full shrink-0 flex-col justify-between rounded-b-[20px] p-6 lg:w-[300px] lg:rounded-r-[20px] lg:rounded-bl-none ${
                        isLight
                            ? 'bg-gradient-to-b from-[#f3efff] via-[#f8eeff] to-[#fdeef6]'
                            : 'border-t border-white/[0.08] bg-[#09090e] lg:border-l lg:border-t-0'
                    }`}
                >
                    <div>
                        {/* Top Icon Bar */}
                        <div className="flex items-center justify-end gap-2.5">
                            <div ref={notifRef} className="relative">
                                <button
                                    type="button"
                                    aria-label="Notifications"
                                    aria-expanded={notifOpen}
                                    onClick={() => {
                                        setNotifOpen((prev) => !prev);
                                        setNotifRead(true);
                                    }}
                                    className={`relative flex h-9 w-9 items-center justify-center rounded-xl shadow-sm transition ${
                                        isLight
                                            ? 'bg-white text-[#6b628c] hover:text-[#49328a]'
                                            : 'border border-white/10 bg-white/[0.06] text-[#c4c0d8] hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                                    </svg>
                                    {!notifRead && notifications.length > 0 && (
                                        <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#e05d73]" />
                                    )}
                                </button>

                                {notifOpen && (
                                    <div
                                        role="menu"
                                        aria-label="Admin notifications"
                                        className={`absolute right-0 top-11 z-50 w-72 overflow-hidden rounded-2xl border p-2 shadow-2xl sm:w-80 ${
                                            isLight
                                                ? 'border-[#e4dcf7] bg-white text-[#251c42]'
                                                : 'border-white/15 bg-[#13131b] text-white'
                                        }`}
                                    >
                                        <div
                                            className={`flex items-center justify-between border-b px-2.5 py-2 ${
                                                isLight ? 'border-slate-100' : 'border-white/10'
                                            }`}
                                        >
                                            <span className="text-xs font-bold">
                                                Notifications ({notifications.length})
                                            </span>
                                            <Link
                                                href={route('admin.registrations.index')}
                                                onClick={() => setNotifOpen(false)}
                                                className={`text-[11px] font-semibold hover:underline ${
                                                    isLight ? 'text-[#49328a]' : 'text-[#d8b4fe]'
                                                }`}
                                            >
                                                View all
                                            </Link>
                                        </div>

                                        <div className="mt-1 max-h-72 space-y-1 overflow-y-auto">
                                            {notifications.length === 0 ? (
                                                <p
                                                    className={`px-3 py-6 text-center text-xs ${
                                                        isLight ? 'text-slate-500' : 'text-[#c4c0d8]/65'
                                                    }`}
                                                >
                                                    No new notifications.
                                                </p>
                                            ) : (
                                                notifications.map((item) => (
                                                    <Link
                                                        key={item.id}
                                                        href={item.href}
                                                        onClick={() => setNotifOpen(false)}
                                                        className={`flex items-start justify-between gap-2.5 rounded-xl px-2.5 py-2 transition ${
                                                            isLight
                                                                ? 'hover:bg-[#f6f3fc]'
                                                                : 'hover:bg-white/[0.06]'
                                                        }`}
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="truncate text-xs font-semibold">
                                                                {item.title}
                                                            </p>
                                                            <p
                                                                className={`mt-0.5 truncate text-[11px] ${
                                                                    isLight ? 'text-[#8f88a8]' : 'text-[#c4c0d8]/65'
                                                                }`}
                                                            >
                                                                {item.subtitle}
                                                            </p>
                                                        </div>
                                                        <span
                                                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                                item.badge === 'Paid'
                                                                    ? isLight
                                                                        ? 'bg-emerald-50 text-emerald-700'
                                                                        : 'bg-emerald-500/20 text-emerald-300'
                                                                    : item.badge === 'PDF'
                                                                      ? isLight
                                                                          ? 'bg-indigo-50 text-indigo-700'
                                                                          : 'bg-indigo-500/20 text-indigo-300'
                                                                      : isLight
                                                                        ? 'bg-amber-50 text-amber-700'
                                                                        : 'bg-amber-500/20 text-amber-300'
                                                            }`}
                                                        >
                                                            {item.badge}
                                                        </span>
                                                    </Link>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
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
                                <h2
                                    className={`text-lg font-bold ${
                                        isLight ? 'text-[#251c42]' : 'text-white'
                                    }`}
                                >
                                    Delegates
                                </h2>
                                <p
                                    className={`text-[11px] ${
                                        isLight ? 'text-[#8f88a8]' : 'text-[#c4c0d8]/65'
                                    }`}
                                >
                                    Latest conference registrations
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSearchOpen((prev) => !prev)}
                                aria-label="Search delegates"
                                className={`flex h-8 w-8 items-center justify-center rounded-xl shadow-sm transition ${
                                    isLight
                                        ? 'bg-white text-[#6b628c] hover:text-[#49328a]'
                                        : 'border border-white/10 bg-white/[0.06] text-[#c4c0d8] hover:bg-white/10 hover:text-white'
                                }`}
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
                                className={`mt-3 h-9 w-full rounded-xl border px-3 text-xs focus:outline-none ${
                                    isLight
                                        ? 'border-[#dfd8f3] bg-white text-[#251c42] placeholder-[#a7a0be] focus:border-[#49328a]'
                                        : 'border-white/15 bg-white/[0.06] text-white placeholder-white/45 focus:border-[#a855f7]'
                                }`}
                            />
                        )}

                        {/* Delegates List */}
                        <div className="mt-5 space-y-2.5">
                            {filteredDelegates.length === 0 ? (
                                <p
                                    className={`py-4 text-center text-xs ${
                                        isLight ? 'text-[#8f88a8]' : 'text-[#c4c0d8]/65'
                                    }`}
                                >
                                    No matching delegates.
                                </p>
                            ) : (
                                filteredDelegates.map((delegate, idx) => {
                                    const cardContent = (
                                        <>
                                            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-[#f3e8ff]/30">
                                                {delegate.profile_photo_url ? (
                                                    <img
                                                        src={delegate.profile_photo_url}
                                                        alt={delegate.name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div
                                                        className={`flex h-full w-full items-center justify-center bg-gradient-to-br text-xs font-bold text-white ${
                                                            AVATAR_COLORS[idx % AVATAR_COLORS.length]
                                                        }`}
                                                    >
                                                        {getInitials(delegate.name)}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p
                                                    className={`truncate text-[13px] font-bold ${
                                                        isLight ? 'text-[#251e45]' : 'text-white'
                                                    }`}
                                                >
                                                    {delegate.name}
                                                </p>
                                                <p
                                                    className={`mt-0.5 flex items-center gap-1 truncate text-[11px] ${
                                                        isLight ? 'text-[#8f88a8]' : 'text-[#c4c0d8]/65'
                                                    }`}
                                                >
                                                    <svg className="h-3 w-3 shrink-0 text-[#a78bfa]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                                        <circle cx="12" cy="10" r="3" />
                                                    </svg>
                                                    <span className="truncate">{delegate.country}</span>
                                                </p>
                                            </div>
                                        </>
                                    );

                                    const cardClass = isLight
                                        ? 'flex items-center gap-3 rounded-2xl border border-white bg-white px-3.5 py-2.5 shadow-[0_8px_24px_rgba(124,58,237,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(124,58,237,0.14)]'
                                        : 'flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.05] px-3.5 py-2.5 transition hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.08]';

                                    return delegate.registration_id ? (
                                        <Link
                                            key={delegate.id}
                                            href={route('admin.registrations.show', delegate.registration_id)}
                                            className={cardClass}
                                        >
                                            {cardContent}
                                        </Link>
                                    ) : (
                                        <div key={delegate.id} className={cardClass}>
                                            {cardContent}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Bottom Promo Card */}
                    <div className="relative mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#8b5cf6] via-[#a855f7] to-[#ec4899] p-4 text-white shadow-[0_14px_30px_rgba(168,85,247,0.28)]">
                        <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-xl" />
                        <div className="relative z-10">
                            <p className="text-sm font-bold leading-snug text-white">
                                Cloud 9 · Rotary 2028
                            </p>
                            <p className="mt-1 text-[11px] text-white/85">
                                {stats.totalDelegates} delegates registered so far
                            </p>
                            <div className="mt-3 flex items-center justify-between">
                                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm">
                                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                    </svg>
                                </span>
                                <Link
                                    href={route('admin.registrations.index')}
                                    aria-label="View all registrations"
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
                                >
                                    <svg
                                        className="h-3.5 w-3.5"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M7 7l10 10M17 7v10H7" />
                                    </svg>
                                </Link>
                            </div>
                        </div>
                    </div>
                </aside>
                </div>
            )}
        </AdminHubLayout>
    );
}
