import TechnologyPartner from '@/Components/TechnologyPartner';
import ThemeToggle from '@/Components/ThemeToggle';
import { toast } from '@/Components/Toaster';
import { Link, usePage } from '@inertiajs/react';
import { createContext, useContext, useEffect, useRef, useState } from 'react';

const HubThemeContext = createContext({
    theme: 'dark',
    isLight: false,
    toggleTheme: () => {},
});

export function useHubTheme() {
    return useContext(HubThemeContext);
}

function VerifiedBadgeIcon({ className = 'h-4 w-4' }) {
    return (
        <svg
            viewBox="0 0 24 24"
            className={className}
            aria-hidden="true"
        >
            <path
                fill="#10b981"
                d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34z"
            />
            <path
                fill="#ffffff"
                d="M10.54 16.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z"
            />
        </svg>
    );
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

export default function DelegateHubLayout({
    active = 'dashboard',
    title,
    subtitle = 'Rotary Conference 2027 · Delegate',
    showVerifiedBadge = false,
    registrationStep = null,
    isConfirmed = false,
    headerActions = null,
    children,
}) {
    const { auth, features = {} } = usePage().props;
    const user = auth?.user;
    const idCardEnabled = Boolean(features?.id_card_enabled);

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const profileMenuRef = useRef(null);

    useEffect(() => {
        if (!profileMenuOpen) return;

        const handlePointerDown = (event) => {
            if (
                profileMenuRef.current &&
                !profileMenuRef.current.contains(event.target)
            ) {
                setProfileMenuOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setProfileMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('touchstart', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('touchstart', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [profileMenuOpen]);

    const [theme, setTheme] = useState(() => {
        if (typeof window === 'undefined') return 'light';
        return localStorage.getItem('rotary_hub_theme_v2') === 'dark'
            ? 'dark'
            : 'light';
    });

    const isLight = theme === 'light';

    const toggleTheme = () => {
        setTheme((prev) => {
            const next = prev === 'dark' ? 'light' : 'dark';
            if (typeof window !== 'undefined') {
                localStorage.setItem('rotary_hub_theme_v2', next);
            }
            return next;
        });
    };

    const navItemClass = (id, desktopOnly = false) => {
        const isActive = active === id;
        const base = desktopOnly
            ? 'hidden items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] transition md:flex'
            : 'relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-[10px] transition md:flex-none md:flex-row md:justify-start md:gap-2.5 md:px-3 md:py-2.5 md:text-[13px]';

        if (isLight) {
            return `${base} ${
                isActive
                    ? 'bg-white/90 font-bold text-[#4c1d95] shadow-[0_6px_18px_rgba(124,58,237,0.12)]'
                    : 'font-medium text-[#4a4468] hover:bg-white/60 hover:text-[#2e1065]'
            }`;
        }

        return `${base} ${
            isActive
                ? 'bg-gradient-to-r from-[#a855f7]/25 to-[#ec4899]/20 font-bold text-white'
                : 'font-medium text-[#c4c0d8]/65 hover:bg-white/[0.07] hover:text-white'
        }`;
    };

    const drawerItemClass = (id) => {
        const isActive = active === id;
        const base =
            'relative flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] transition';
        if (isLight) {
            return `${base} ${
                isActive
                    ? 'bg-white/95 font-bold text-[#4c1d95] shadow-[0_6px_18px_rgba(124,58,237,0.12)]'
                    : 'font-medium text-[#4a4468] hover:bg-white/70 hover:text-[#2e1065]'
            }`;
        }
        return `${base} ${
            isActive
                ? 'bg-gradient-to-r from-[#a855f7]/25 to-[#ec4899]/20 font-bold text-white'
                : 'font-medium text-[#c4c0d8]/75 hover:bg-white/[0.08] hover:text-white'
        }`;
    };

    const ActiveBar = ({ id }) =>
        active === id ? (
            <span
                className={`absolute -left-3 bottom-2 top-2 hidden w-1 rounded-full md:block ${
                    isLight ? 'bg-gradient-to-b from-[#7c3aed] to-[#c026d3]' : 'bg-gradient-to-b from-[#a855f7] to-[#ec4899]'
                }`}
            />
        ) : null;

    return (
        <HubThemeContext.Provider value={{ theme, isLight, toggleTheme }}>
            <div
                className={`relative min-h-screen overflow-x-clip transition-colors duration-300 ${
                    isLight
                        ? 'bg-[#f1ecff] text-[#251e45]'
                        : 'bg-[#050507] text-[#f5f3fa]'
                }`}
            >
                {/* Ambient Background */}
                <div
                    className={`pointer-events-none fixed inset-0 z-0 transition-colors duration-300 ${
                        isLight
                            ? 'bg-gradient-to-br from-[#e2e8ff] via-[#f4e8ff] to-[#fde4ee]'
                            : 'bg-gradient-to-br from-[#050507] via-[#09080f] to-[#040406]'
                    }`}
                >
                    <div
                        className={`absolute -top-36 left-[25%] h-[460px] w-[460px] rounded-full blur-[100px] ${
                            isLight ? 'bg-[#c4b5fd] opacity-45' : 'bg-[#7c3aed] opacity-[0.08]'
                        }`}
                    />
                    <div
                        className={`absolute -bottom-32 -left-16 h-[420px] w-[420px] rounded-full blur-[100px] ${
                            isLight ? 'bg-[#fbcfe8] opacity-55' : 'bg-[#ec4899] opacity-[0.06]'
                        }`}
                    />
                    <div
                        className={`absolute -right-32 top-[20%] h-[480px] w-[480px] rounded-full blur-[110px] ${
                            isLight ? 'bg-[#fed7aa] opacity-40' : 'bg-[#6366f1] opacity-[0.05]'
                        }`}
                    />
                </div>

                {/* Shell */}
                <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 gap-[18px] p-3 pb-24 md:grid-cols-[235px_1fr] md:p-[18px]">
                    {/* Left Glassmorphic Rail (Desktop) / Bottom Nav (Mobile) */}
                    <aside
                        aria-label="Main"
                        className={`fixed bottom-2.5 left-2.5 right-2.5 z-30 flex items-center justify-around rounded-[20px] border p-1.5 backdrop-blur-xl transition-colors md:sticky md:top-[18px] md:bottom-auto md:left-auto md:right-auto md:h-[calc(100vh-36px)] md:self-start md:flex-col md:items-stretch md:justify-start md:overflow-y-auto md:px-3 md:py-4 print:hidden ${
                            isLight
                                ? 'border-white/90 bg-gradient-to-b from-[#ebeaff]/85 via-[#f5ecff]/85 to-[#fdeaf3]/85 shadow-[0_12px_36px_rgba(124,58,237,0.1)]'
                                : 'border-white/[0.08] bg-[#0b0b10]/95 shadow-[0_8px_32px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)] md:bg-[#0c0c12]/90'
                        }`}
                    >
                        {/* Brand (Desktop) */}
                        <Link
                            href={route('dashboard')}
                            className="hidden items-center gap-2.5 px-2 pb-3.5 md:flex"
                        >
                            <div className="flex h-12 shrink-0 items-center justify-center rounded-xl bg-white px-2.5 py-1 shadow-[0_4px_14px_rgba(242,189,72,0.28)] ring-1 ring-slate-200/70">
                                <img
                                    src="/images/Cloud%209%20Logo.png"
                                    alt="Cloud 9 Logo"
                                    className="h-10 w-auto object-contain"
                                />
                            </div>
                            <div className="min-w-0">
                                <b
                                    className={`block text-sm font-semibold tracking-tight ${
                                        isLight ? 'text-slate-900' : 'text-white'
                                    }`}
                                >
                                    {user?.role === 'club' ? 'Club Hub' : 'Delegate Hub'}
                                </b>
                                <small
                                    className={`block text-[11px] ${
                                        isLight
                                            ? 'text-slate-500'
                                            : 'text-[#c4c0d8]/65'
                                    }`}
                                >
                                    {user?.role === 'club' ? 'Club Account' : 'Delegate'} · Cloud 9
                                </small>
                            </div>
                        </Link>

                        <div
                            className={`mx-2.5 mb-1 mt-2 hidden text-[11px] font-bold md:block ${
                                isLight ? 'text-slate-400' : 'text-[#c4c0d8]/60'
                            }`}
                        >
                            Overview
                        </div>

                        <Link
                            href={route('dashboard')}
                            className={navItemClass('dashboard')}
                        >
                            <ActiveBar id="dashboard" />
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
                            className={navItemClass('registration', true)}
                        >
                            <ActiveBar id="registration" />
                            <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                                <path d="M14 3v5h5M9 13h6M9 17h4" />
                            </svg>
                            <span>Registration</span>
                            {registrationStep && !isConfirmed && (
                                <span
                                    title="Registration pending"
                                    className={`ml-auto hidden items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold leading-none md:inline-flex ${
                                        isLight
                                            ? 'border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700'
                                            : 'border-[#f472b6]/35 bg-[#ec4899]/15 text-[#f9a8d4]'
                                    }`}
                                >
                                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gradient-to-r from-[#a855f7] to-[#ec4899]" />
                                    <span>Pending</span>
                                </span>
                            )}
                        </Link>

                        <Link
                            href={route('registration.index', { step: 5 })}
                            className={navItemClass('payments', true)}
                        >
                            <ActiveBar id="payments" />
                            <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                <rect x="3" y="5" width="18" height="14" rx="3" />
                                <path d="M3 10h18" />
                            </svg>
                            <span>Payments</span>
                        </Link>

                        <Link
                            href={route('passes.index')}
                            className={navItemClass('passes', true)}
                        >
                            <ActiveBar id="passes" />
                            <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                <rect x="3" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="3" width="7" height="7" rx="1" />
                                <rect x="3" y="14" width="7" height="7" rx="1" />
                                <path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 18v3" />
                            </svg>
                            <span>My Passes</span>
                        </Link>

                        {idCardEnabled && (
                            <Link
                                href={route('id-card')}
                                className={navItemClass('id-card', true)}
                            >
                                <ActiveBar id="id-card" />
                                <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                    <rect x="3" y="5" width="18" height="14" rx="3" />
                                    <circle cx="9" cy="11" r="2" />
                                    <path d="M14 10h4M14 14h3" />
                                </svg>
                                <span>ID Card</span>
                            </Link>
                        )}

                        <div
                            className={`mx-2.5 mb-1 mt-3 hidden text-[11px] font-bold md:block ${
                                isLight ? 'text-slate-400' : 'text-[#c4c0d8]/60'
                            }`}
                        >
                            Plan your visit
                        </div>

                        <Link
                            href={route('registration.index', { step: 2 })}
                            className={navItemClass('guests', true)}
                        >
                            <ActiveBar id="guests" />
                            <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                <circle cx="9" cy="8" r="3.5" />
                                <path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5M17 4a3.5 3.5 0 0 1 0 7M19 15c1.6.6 2.6 2.2 3 5" />
                            </svg>
                            <span>Guests</span>
                        </Link>

                        <Link
                            href={route('profile.edit')}
                            className={navItemClass('profile')}
                        >
                            <ActiveBar id="profile" />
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
                            className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-center text-[10px] font-medium transition md:flex-none md:flex-row md:justify-start md:gap-2.5 md:px-3 md:py-2.5 md:text-left md:text-[13px] ${
                                isLight
                                    ? 'text-slate-600 hover:bg-rose-50 hover:text-rose-600'
                                    : 'text-[#c4c0d8]/65 hover:bg-rose-500/15 hover:text-rose-200'
                            }`}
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
                        <div
                            className={`mt-2.5 hidden rounded-2xl border p-3.5 text-xs md:block ${
                                isLight
                                    ? 'border-indigo-100 bg-gradient-to-br from-teal-50 to-indigo-50 text-slate-600'
                                    : 'border-white/[0.09] bg-gradient-to-br from-[#7c3aed]/15 to-[#ec4899]/10 text-[#c4c0d8]/75'
                            }`}
                        >
                            <b
                                className={`mb-1 block text-[13px] ${
                                    isLight ? 'text-slate-900' : 'text-white'
                                }`}
                            >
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
                                className={`mt-1.5 block font-bold hover:underline ${
                                    isLight ? 'text-teal-700' : 'text-[#f472b6]'
                                }`}
                            >
                                Contact support
                            </button>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="grid w-full min-w-0 grid-cols-1 content-start gap-4">
                        {/* Top Bar */}
                        <header
                            className={`relative z-40 flex items-center justify-between gap-2.5 rounded-[20px] border px-3.5 py-2.5 backdrop-blur-xl transition-colors print:hidden sm:gap-3 sm:px-5 sm:py-3.5 ${
                                isLight
                                    ? 'border-white/95 bg-white/85 shadow-[0_10px_32px_rgba(124,58,237,0.08)]'
                                    : 'border-white/[0.08] bg-[#0c0c12]/90 shadow-[0_8px_32px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)]'
                            }`}
                        >
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen(true)}
                                aria-label="Open navigation menu"
                                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition md:hidden ${
                                    isLight
                                        ? 'border-indigo-100 bg-indigo-50/70 text-[#4c1d95] hover:bg-indigo-100/80'
                                        : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
                                }`}
                            >
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
                                </svg>
                            </button>

                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <h1
                                        className={`truncate text-[15px] font-bold tracking-tight sm:text-[21px] ${
                                            isLight ? 'text-slate-900' : 'text-white'
                                        }`}
                                    >
                                        {title}
                                    </h1>
                                </div>
                                {subtitle && (
                                    <p
                                        className={`mt-0.5 hidden truncate text-xs sm:block ${
                                            isLight
                                                ? 'text-slate-500'
                                                : 'text-[#c4c0d8]/65'
                                        }`}
                                    >
                                        {subtitle}
                                    </p>
                                )}
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                                {headerActions}

                                {/* Dark / Light Mode Toggle (desktop top bar; inside burger menu on mobile) */}
                                <div className="hidden md:block">
                                    <ThemeToggle isLight={isLight} onToggle={toggleTheme} />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => toast.info('No new notifications')}
                                    aria-label="Notifications"
                                    className={`inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition sm:h-9 sm:w-auto sm:px-3.5 ${
                                        isLight
                                            ? 'border-slate-200/80 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                            : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
                                    }`}
                                >
                                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                        <path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0" />
                                    </svg>
                                    <span className="hidden sm:inline">Alerts</span>
                                </button>

                                <div ref={profileMenuRef} className="relative">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setProfileMenuOpen((open) => !open)
                                        }
                                        aria-expanded={profileMenuOpen}
                                        aria-haspopup="menu"
                                        aria-label="Open account menu"
                                        title={
                                            showVerifiedBadge &&
                                            user?.email_verified_at
                                                ? 'Account menu · Email verified'
                                                : 'Account menu'
                                        }
                                        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50"
                                    >
                                        <span
                                            className={`flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#2dd4bf] to-[#3b82f6] text-xs font-bold text-[#081230] ring-2 ${
                                                isLight
                                                    ? 'ring-indigo-200/80'
                                                    : 'ring-white/25'
                                            }`}
                                        >
                                            {user?.profile_photo_url ? (
                                                <img
                                                    src={user.profile_photo_url}
                                                    alt={user.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                getInitials(user?.name)
                                            )}
                                        </span>
                                        {showVerifiedBadge &&
                                            user?.email_verified_at && (
                                                <span
                                                    title="Email verified"
                                                    className={`absolute -bottom-0.5 -right-0.5 flex h-[17px] w-[17px] items-center justify-center rounded-full ${
                                                        isLight
                                                            ? 'bg-white shadow-sm'
                                                            : 'bg-[#0c0c12]'
                                                    }`}
                                                >
                                                    <VerifiedBadgeIcon className="h-[15px] w-[15px]" />
                                                </span>
                                            )}
                                    </button>

                                    {profileMenuOpen && (
                                        <div
                                            role="menu"
                                            aria-label="Account menu"
                                            className={`absolute right-0 top-12 z-50 w-64 origin-top-right overflow-hidden rounded-2xl border p-1.5 backdrop-blur-2xl transition ${
                                                isLight
                                                    ? 'border-purple-100/90 bg-white/95 text-[#251e45] shadow-[0_18px_48px_rgba(76,29,149,0.16)]'
                                                    : 'border-white/15 bg-[#101016]/95 text-white shadow-[0_18px_48px_rgba(0,0,0,0.8)]'
                                            }`}
                                        >
                                            <div
                                                className={`mb-1 flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 ${
                                                    isLight
                                                        ? 'bg-[#f6f3ff]'
                                                        : 'bg-white/[0.06]'
                                                }`}
                                            >
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#2dd4bf] to-[#3b82f6] text-xs font-bold text-[#081230]">
                                                    {user?.profile_photo_url ? (
                                                        <img
                                                            src={
                                                                user.profile_photo_url
                                                            }
                                                            alt={user.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        getInitials(user?.name)
                                                    )}
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-1">
                                                        <p className="truncate text-xs font-bold">
                                                            {user?.name ||
                                                                'Delegate'}
                                                        </p>
                                                        {showVerifiedBadge &&
                                                            user?.email_verified_at && (
                                                                <VerifiedBadgeIcon className="h-3.5 w-3.5 shrink-0" />
                                                            )}
                                                    </div>
                                                    <p
                                                        className={`truncate text-[11px] ${
                                                            isLight
                                                                ? 'text-[#6c648f]'
                                                                : 'text-[#c4c0d8]/65'
                                                        }`}
                                                    >
                                                        {user?.email}
                                                    </p>
                                                </div>
                                            </div>

                                            <Link
                                                href={route('profile.edit')}
                                                role="menuitem"
                                                onClick={() =>
                                                    setProfileMenuOpen(false)
                                                }
                                                className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                                                    isLight
                                                        ? 'text-[#3b335c] hover:bg-purple-50 hover:text-[#4c1d95]'
                                                        : 'text-[#c4c0d8]/85 hover:bg-white/10 hover:text-white'
                                                }`}
                                            >
                                                <svg
                                                    className="h-4 w-4 shrink-0 opacity-80"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                >
                                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                                    <circle cx="12" cy="7" r="4" />
                                                </svg>
                                                <span>Manage Profile</span>
                                            </Link>

                                            <Link
                                                href={route('registration.index')}
                                                role="menuitem"
                                                onClick={() =>
                                                    setProfileMenuOpen(false)
                                                }
                                                className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                                                    isLight
                                                        ? 'text-[#3b335c] hover:bg-purple-50 hover:text-[#4c1d95]'
                                                        : 'text-[#c4c0d8]/85 hover:bg-white/10 hover:text-white'
                                                }`}
                                            >
                                                <svg
                                                    className="h-4 w-4 shrink-0 opacity-80"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                >
                                                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                                                    <path d="M14 3v5h5M9 13h6M9 17h4" />
                                                </svg>
                                                <span>My Registration</span>
                                            </Link>

                                            <Link
                                                href={route(
                                                    'registration.index',
                                                    { step: 5 },
                                                )}
                                                role="menuitem"
                                                onClick={() =>
                                                    setProfileMenuOpen(false)
                                                }
                                                className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                                                    isLight
                                                        ? 'text-[#3b335c] hover:bg-purple-50 hover:text-[#4c1d95]'
                                                        : 'text-[#c4c0d8]/85 hover:bg-white/10 hover:text-white'
                                                }`}
                                            >
                                                <svg
                                                    className="h-4 w-4 shrink-0 opacity-80"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                >
                                                    <rect
                                                        x="3"
                                                        y="5"
                                                        width="18"
                                                        height="14"
                                                        rx="3"
                                                    />
                                                    <path d="M3 10h18" />
                                                </svg>
                                                <span>Payments</span>
                                            </Link>

                                            <Link
                                                href={route('passes.index')}
                                                role="menuitem"
                                                onClick={() =>
                                                    setProfileMenuOpen(false)
                                                }
                                                className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                                                    isLight
                                                        ? 'text-[#3c3558] hover:bg-[#f4f0ff] hover:text-[#4c1d95]'
                                                        : 'text-[#e8e6f0]/85 hover:bg-white/[0.07] hover:text-white'
                                                }`}
                                            >
                                                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                                    <rect x="3" y="3" width="7" height="7" rx="1" />
                                                    <rect x="14" y="3" width="7" height="7" rx="1" />
                                                    <rect x="3" y="14" width="7" height="7" rx="1" />
                                                    <path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 18v3" />
                                                </svg>
                                                <span>My Passes</span>
                                            </Link>

                                            {idCardEnabled && (
                                                <Link
                                                    href={route('id-card')}
                                                    role="menuitem"
                                                    onClick={() =>
                                                        setProfileMenuOpen(
                                                            false,
                                                        )
                                                    }
                                                    className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                                                        isLight
                                                            ? 'text-[#3b335c] hover:bg-purple-50 hover:text-[#4c1d95]'
                                                            : 'text-[#c4c0d8]/85 hover:bg-white/10 hover:text-white'
                                                    }`}
                                                >
                                                    <svg
                                                        className="h-4 w-4 shrink-0 opacity-80"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                    >
                                                        <rect
                                                            x="3"
                                                            y="5"
                                                            width="18"
                                                            height="14"
                                                            rx="3"
                                                        />
                                                        <circle
                                                            cx="9"
                                                            cy="11"
                                                            r="2"
                                                        />
                                                        <path d="M14 10h4M14 14h3" />
                                                    </svg>
                                                    <span>ID Card</span>
                                                </Link>
                                            )}

                                            <div
                                                className={`my-1 h-px ${
                                                    isLight
                                                        ? 'bg-purple-100'
                                                        : 'bg-white/10'
                                                }`}
                                            />

                                            <Link
                                                href={route('logout')}
                                                method="post"
                                                as="button"
                                                role="menuitem"
                                                onClick={() =>
                                                    setProfileMenuOpen(false)
                                                }
                                                className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition ${
                                                    isLight
                                                        ? 'text-rose-600 hover:bg-rose-50'
                                                        : 'text-rose-300 hover:bg-rose-500/15 hover:text-rose-200'
                                                }`}
                                            >
                                                <svg
                                                    className="h-4 w-4 shrink-0"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                >
                                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                                    <polyline points="16 17 21 12 16 7" />
                                                    <line
                                                        x1="21"
                                                        y1="12"
                                                        x2="9"
                                                        y2="12"
                                                    />
                                                </svg>
                                                <span>Log Out</span>
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </header>

                        {typeof children === 'function'
                            ? children({ isLight })
                            : children}

                        <footer
                            className={`flex flex-wrap items-center justify-between gap-3 pt-2 text-[11px] print:hidden ${
                                isLight ? 'text-slate-500' : 'text-[#c4c0d8]/60'
                            }`}
                        >
                            <span>Rotary Conference 2027 · Delegate Hub</span>
                            <TechnologyPartner
                                variant={isLight ? 'light' : 'dark'}
                            />
                        </footer>
                    </main>
                </div>
                {/* Mobile Burger Menu Drawer */}
                <div
                    aria-hidden={!mobileMenuOpen}
                    className={`fixed inset-0 z-50 md:hidden print:hidden ${
                        mobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'
                    }`}
                >
                    <div
                        className={`fixed inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity duration-300 ease-out ${
                            mobileMenuOpen ? 'opacity-100' : 'opacity-0'
                        }`}
                        onClick={() => setMobileMenuOpen(false)}
                    />
                    <nav
                        aria-label="Mobile menu"
                        className={`relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r p-4 backdrop-blur-xl transition-transform duration-300 ease-out ${
                            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                        } ${
                            isLight
                                    ? 'border-white/90 bg-gradient-to-b from-[#ebeaff]/95 via-[#f5ecff]/95 to-[#fdeaf3]/95 text-[#251e45]'
                                    : 'border-white/10 bg-[#09090d]/95 text-[#f5f3fa]'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2 pb-4">
                                <Link
                                    href={route('dashboard')}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center gap-2.5"
                                >
                                    <div className="flex h-10 shrink-0 items-center justify-center rounded-xl bg-white px-2 py-1 shadow-sm ring-1 ring-slate-200/70">
                                        <img
                                            src="/images/Cloud%209%20Logo.png"
                                            alt="Cloud 9 Logo"
                                            className="h-8 w-auto object-contain"
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <b className={`block text-sm font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                                            {user?.role === 'club' ? 'Club Hub' : 'Delegate Hub'}
                                        </b>
                                        <small className={`block text-[11px] ${isLight ? 'text-slate-500' : 'text-[#c4c0d8]/65'}`}>
                                            {user?.role === 'club' ? 'Club Account' : 'Delegate'} · Cloud 9
                                        </small>
                                    </div>
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setMobileMenuOpen(false)}
                                    aria-label="Close navigation menu"
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-sm font-bold ${
                                        isLight
                                            ? 'border-slate-200 bg-white/80 text-slate-700'
                                            : 'border-white/15 bg-white/10 text-white'
                                    }`}
                                >
                                    ✕
                                </button>
                            </div>

                            <div className={`mx-2 mb-1 text-[11px] font-bold ${isLight ? 'text-slate-400' : 'text-[#c4c0d8]/60'}`}>
                                Overview
                            </div>

                            <div className="space-y-1">
                                <Link
                                    href={route('dashboard')}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={drawerItemClass('dashboard')}
                                >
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
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={drawerItemClass('registration')}
                                >
                                    <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                                        <path d="M14 3v5h5M9 13h6M9 17h4" />
                                    </svg>
                                    <span>Registration</span>
                                    {registrationStep && !isConfirmed && (
                                        <span
                                            title="Registration pending"
                                            className={`ml-auto inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold leading-none ${
                                                isLight
                                                    ? 'border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700'
                                                    : 'border-[#f472b6]/35 bg-[#ec4899]/15 text-[#f9a8d4]'
                                            }`}
                                        >
                                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gradient-to-r from-[#a855f7] to-[#ec4899]" />
                                            <span>Pending</span>
                                        </span>
                                    )}
                                </Link>

                                <Link
                                    href={route('registration.index', { step: 5 })}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={drawerItemClass('payments')}
                                >
                                    <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                        <rect x="3" y="5" width="18" height="14" rx="3" />
                                        <path d="M3 10h18" />
                                    </svg>
                                    <span>Payments</span>
                                </Link>

                                <Link
                                    href={route('passes.index')}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={drawerItemClass('passes')}
                                >
                                    <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                        <rect x="3" y="3" width="7" height="7" rx="1" />
                                        <rect x="14" y="3" width="7" height="7" rx="1" />
                                        <rect x="3" y="14" width="7" height="7" rx="1" />
                                        <path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 18v3" />
                                    </svg>
                                    <span>My Passes</span>
                                </Link>

                                {idCardEnabled && (
                                    <Link
                                        href={route('id-card')}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={drawerItemClass('id-card')}
                                    >
                                        <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                            <rect x="3" y="5" width="18" height="14" rx="3" />
                                            <circle cx="9" cy="11" r="2" />
                                            <path d="M14 10h4M14 14h3" />
                                        </svg>
                                        <span>ID Card</span>
                                    </Link>
                                )}
                            </div>

                            <div className={`mx-2 mb-1 mt-4 text-[11px] font-bold ${isLight ? 'text-slate-400' : 'text-[#c4c0d8]/60'}`}>
                                Plan your visit
                            </div>

                            <div className="space-y-1">
                                <Link
                                    href={route('registration.index', { step: 2 })}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={drawerItemClass('guests')}
                                >
                                    <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                        <circle cx="9" cy="8" r="3.5" />
                                        <path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5M17 4a3.5 3.5 0 0 1 0 7M19 15c1.6.6 2.6 2.2 3 5" />
                                    </svg>
                                    <span>Guests</span>
                                </Link>

                                <Link
                                    href={route('profile.edit')}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={drawerItemClass('profile')}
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
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition ${
                                        isLight
                                            ? 'text-slate-600 hover:bg-rose-50 hover:text-rose-600'
                                            : 'text-[#c4c0d8]/75 hover:bg-rose-500/15 hover:text-rose-200'
                                    }`}
                                >
                                    <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                        <polyline points="16 17 21 12 16 7" />
                                        <line x1="21" y1="12" x2="9" y2="12" />
                                    </svg>
                                    <span>Log Out</span>
                                </Link>
                            </div>

                            <div className="flex-1" />

                            <div
                                className={`mt-4 flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 ${
                                    isLight
                                        ? 'border-indigo-100 bg-white/80 text-slate-700'
                                        : 'border-white/15 bg-white/[0.06] text-[#eef2ff]'
                                }`}
                            >
                                <span className="text-[13px] font-medium">
                                    {isLight ? 'Light Mode' : 'Dark Mode'}
                                </span>
                                <ThemeToggle isLight={isLight} onToggle={toggleTheme} />
                            </div>

                            <div
                                className={`mt-3 rounded-2xl border p-3.5 text-xs ${
                                    isLight
                                        ? 'border-indigo-100 bg-gradient-to-br from-teal-50 to-indigo-50 text-slate-600'
                                        : 'border-white/[0.09] bg-gradient-to-br from-[#7c3aed]/15 to-[#ec4899]/10 text-[#c4c0d8]/75'
                                }`}
                            >
                                <b className={`mb-1 block text-[13px] ${isLight ? 'text-slate-900' : 'text-white'}`}>
                                    Need help?
                                </b>
                                Helpdesk replies within a few hours.
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMobileMenuOpen(false);
                                        toast.info('Support desk: support@rotaryconference.com', 'Delegate Helpdesk');
                                    }}
                                    className={`mt-1.5 block font-bold hover:underline ${
                                        isLight ? 'text-teal-700' : 'text-[#f472b6]'
                                    }`}
                                >
                                    Contact support
                                </button>
                            </div>
                        </nav>
                </div>
            </div>
        </HubThemeContext.Provider>
    );
}
