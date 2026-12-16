import TechnologyPartner from '@/Components/TechnologyPartner';
import { toast } from '@/Components/Toaster';
import { Link, usePage } from '@inertiajs/react';
import { createContext, useContext, useState } from 'react';

const HubThemeContext = createContext({
    theme: 'dark',
    isLight: false,
    toggleTheme: () => {},
});

export function useHubTheme() {
    return useContext(HubThemeContext);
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
                ? 'bg-[#f2bd48]/[0.16] font-bold text-white'
                : 'font-medium text-[#dee6ff]/65 hover:bg-white/[0.07] hover:text-white'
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
                ? 'bg-[#f2bd48]/[0.16] font-bold text-white'
                : 'font-medium text-[#dee6ff]/75 hover:bg-white/[0.08] hover:text-white'
        }`;
    };

    const ActiveBar = ({ id }) =>
        active === id ? (
            <span
                className={`absolute -left-3 bottom-2 top-2 hidden w-1 rounded-full md:block ${
                    isLight ? 'bg-gradient-to-b from-[#7c3aed] to-[#c026d3]' : 'bg-[#f2bd48]'
                }`}
            />
        ) : null;

    return (
        <HubThemeContext.Provider value={{ theme, isLight, toggleTheme }}>
            <div
                className={`relative min-h-screen overflow-x-hidden transition-colors duration-300 ${
                    isLight
                        ? 'bg-[#f1ecff] text-[#251e45]'
                        : 'bg-[#081230] text-[#eef2ff]'
                }`}
            >
                {/* Ambient Background */}
                <div
                    className={`pointer-events-none fixed inset-0 z-0 transition-colors duration-300 ${
                        isLight
                            ? 'bg-gradient-to-br from-[#e2e8ff] via-[#f4e8ff] to-[#fde4ee]'
                            : 'bg-gradient-to-br from-[#081230] via-[#0e2150] to-[#06102a]'
                    }`}
                >
                    <div
                        className={`absolute -top-36 left-[25%] h-[460px] w-[460px] rounded-full blur-[100px] ${
                            isLight ? 'bg-[#c4b5fd] opacity-45' : 'bg-[#2dd4bf] opacity-20'
                        }`}
                    />
                    <div
                        className={`absolute -bottom-32 -left-16 h-[420px] w-[420px] rounded-full blur-[100px] ${
                            isLight ? 'bg-[#fbcfe8] opacity-55' : 'bg-[#f2bd48] opacity-20'
                        }`}
                    />
                    <div
                        className={`absolute -right-32 top-[20%] h-[480px] w-[480px] rounded-full blur-[110px] ${
                            isLight ? 'bg-[#fed7aa] opacity-40' : 'bg-[#3b5bff] opacity-35'
                        }`}
                    />
                </div>

                {/* Shell */}
                <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 gap-[18px] p-3 pb-24 md:grid-cols-[235px_1fr] md:p-[18px]">
                    {/* Left Glassmorphic Rail (Desktop) / Bottom Nav (Mobile) */}
                    <aside
                        aria-label="Main"
                        className={`fixed bottom-2.5 left-2.5 right-2.5 z-30 flex items-center justify-around rounded-[20px] border p-1.5 backdrop-blur-xl transition-colors md:sticky md:top-[18px] md:bottom-auto md:left-auto md:right-auto md:h-[calc(100vh-36px)] md:flex-col md:items-stretch md:justify-start md:overflow-y-auto md:px-3 md:py-4 print:hidden ${
                            isLight
                                ? 'border-white/90 bg-gradient-to-b from-[#ebeaff]/85 via-[#f5ecff]/85 to-[#fdeaf3]/85 shadow-[0_12px_36px_rgba(124,58,237,0.1)]'
                                : 'border-white/15 bg-[#0b183d]/85 shadow-[0_8px_32px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] md:bg-white/[0.075]'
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
                                            : 'text-[#dee6ff]/65'
                                    }`}
                                >
                                    {user?.role === 'club' ? 'Club Account' : 'Delegate'} · Cloud 9
                                </small>
                            </div>
                        </Link>

                        <div
                            className={`mx-2.5 mb-1 mt-2 hidden text-[11px] font-bold md:block ${
                                isLight ? 'text-slate-400' : 'text-[#dee6ff]/60'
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
                                    className={`ml-auto hidden rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none md:inline-block ${
                                        isLight
                                            ? 'bg-[#3b5bff] text-white'
                                            : 'bg-[#f2bd48] text-[#081230]'
                                    }`}
                                >
                                    {registrationStep}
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
                                isLight ? 'text-slate-400' : 'text-[#dee6ff]/60'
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
                                    : 'text-[#dee6ff]/65 hover:bg-rose-500/15 hover:text-rose-200'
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
                                    : 'border-white/15 bg-gradient-to-br from-[#2dd4bf]/20 to-[#3b5bff]/20 text-[#dee6ff]/70'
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
                                    isLight ? 'text-teal-700' : 'text-[#2dd4bf]'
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
                            className={`flex items-center justify-between gap-2.5 rounded-[20px] border px-3.5 py-2.5 backdrop-blur-xl transition-colors print:hidden sm:gap-3 sm:px-5 sm:py-3.5 ${
                                isLight
                                    ? 'border-white/95 bg-white/85 shadow-[0_10px_32px_rgba(124,58,237,0.08)]'
                                    : 'border-white/15 bg-white/[0.08] shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)]'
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
                                    {showVerifiedBadge &&
                                        user?.email_verified_at && (
                                            <span
                                                title="Email verified"
                                                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold sm:px-2.5 sm:text-[11px] ${
                                                    isLight
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                        : 'border-[#34d399]/35 bg-[#34d399]/15 text-[#34d399]'
                                                }`}
                                            >
                                                <span className="text-[9px]">✓</span>
                                                <span className="sm:hidden">Verified</span>
                                                <span className="hidden sm:inline">Email verified</span>
                                            </span>
                                        )}
                                </div>
                                {subtitle && (
                                    <p
                                        className={`mt-0.5 hidden truncate text-xs sm:block ${
                                            isLight
                                                ? 'text-slate-500'
                                                : 'text-[#dee6ff]/65'
                                        }`}
                                    >
                                        {subtitle}
                                    </p>
                                )}
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                                {headerActions}

                                {/* Dark / Light Mode Toggle */}
                                <button
                                    type="button"
                                    onClick={toggleTheme}
                                    aria-label={
                                        isLight
                                            ? 'Switch to Dark mode'
                                            : 'Switch to Light mode'
                                    }
                                    title={
                                        isLight
                                            ? 'Switch to Dark mode'
                                            : 'Switch to Light mode'
                                    }
                                    className={`inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition sm:h-9 sm:w-auto sm:px-3 ${
                                        isLight
                                            ? 'border-slate-200/80 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                            : 'border-white/15 bg-white/10 text-[#f2bd48] hover:bg-white/20'
                                    }`}
                                >
                                    {isLight ? (
                                        <>
                                            <svg className="h-4 w-4 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                                            </svg>
                                            <span className="hidden sm:inline">Dark</span>
                                        </>
                                    ) : (
                                        <>
                                            <svg className="h-4 w-4 text-[#f2bd48]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <circle cx="12" cy="12" r="4" />
                                                <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
                                            </svg>
                                            <span className="hidden sm:inline">Light</span>
                                        </>
                                    )}
                                </button>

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

                                <Link
                                    href={route('profile.edit')}
                                    title="Manage Profile"
                                    className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#2dd4bf] to-[#3b82f6] text-xs font-bold text-[#081230] ring-2 transition hover:scale-105 ${
                                        isLight ? 'ring-indigo-200/80' : 'ring-white/25'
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
                            </Link>
                            </div>
                        </header>

                        {typeof children === 'function'
                            ? children({ isLight })
                            : children}

                        <footer
                            className={`flex flex-wrap items-center justify-between gap-3 pt-2 text-[11px] print:hidden ${
                                isLight ? 'text-slate-500' : 'text-[#dee6ff]/60'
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
                                    : 'border-white/15 bg-[#0b183d]/95 text-[#eef2ff]'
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
                                        <small className={`block text-[11px] ${isLight ? 'text-slate-500' : 'text-[#dee6ff]/65'}`}>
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

                            <div className={`mx-2 mb-1 text-[11px] font-bold ${isLight ? 'text-slate-400' : 'text-[#dee6ff]/60'}`}>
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
                                            className={`ml-auto rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                                                isLight ? 'bg-[#3b5bff] text-white' : 'bg-[#f2bd48] text-[#081230]'
                                            }`}
                                        >
                                            {registrationStep}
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

                            <div className={`mx-2 mb-1 mt-4 text-[11px] font-bold ${isLight ? 'text-slate-400' : 'text-[#dee6ff]/60'}`}>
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
                                            : 'text-[#dee6ff]/75 hover:bg-rose-500/15 hover:text-rose-200'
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
                                className={`mt-4 rounded-2xl border p-3.5 text-xs ${
                                    isLight
                                        ? 'border-indigo-100 bg-gradient-to-br from-teal-50 to-indigo-50 text-slate-600'
                                        : 'border-white/15 bg-gradient-to-br from-[#2dd4bf]/20 to-[#3b5bff]/20 text-[#dee6ff]/70'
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
                                        isLight ? 'text-teal-700' : 'text-[#2dd4bf]'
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
