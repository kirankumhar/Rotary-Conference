import TechnologyPartner from '@/Components/TechnologyPartner';
import ThemeToggle from '@/Components/ThemeToggle';
import { Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

function getInitials(name = 'A') {
    return (
        name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join('') || 'A'
    );
}

const ADMIN_NAV_ITEMS = [
    {
        id: 'overview',
        label: 'Overview',
        routeName: 'admin.dashboard',
        icon: (
            <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="7" height="9" rx="2" />
                <rect x="14" y="3" width="7" height="5" rx="2" />
                <rect x="14" y="12" width="7" height="9" rx="2" />
                <rect x="3" y="16" width="7" height="5" rx="2" />
            </svg>
        ),
    },
    {
        id: 'registrations',
        label: 'Registrations',
        routeName: 'admin.registrations.index',
        icon: (
            <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                <path d="M14 3v5h5M9 13h6M9 17h4" />
            </svg>
        ),
    },
    {
        id: 'pricing',
        label: 'Pricing',
        routeName: 'admin.pricing.index',
        icon: (
            <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="M3 10h18" />
            </svg>
        ),
    },
    {
        id: 'discount-codes',
        label: 'Discount Codes',
        routeName: 'admin.discount-codes.index',
        icon: (
            <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                <circle cx="7" cy="7" r="1.5" />
            </svg>
        ),
    },
    {
        id: 'hotels',
        label: 'Hotels',
        routeName: 'admin.hotels.index',
        icon: (
            <svg className="h-[19px] w-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M3 21h18" />
                <path d="M5 21V7l7-4 7 4v14" />
                <path d="M9 10h2M13 10h2M9 14h2M13 14h2" />
            </svg>
        ),
    },
];

export default function AdminHubLayout({
    active = 'overview',
    title = 'Admin Dashboard',
    subtitle = 'Rotary District Conference 2028 · Cloud 9',
    headerActions = null,
    onSelect = null,
    children,
}) {
    const { auth } = usePage().props;
    const admin = auth?.admin;

    const [theme, setTheme] = useState(() => {
        if (typeof window === 'undefined') return 'light';
        return localStorage.getItem('rotary_hub_theme_v2') === 'dark'
            ? 'dark'
            : 'light';
    });

    const isLight = theme === 'light';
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
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [profileMenuOpen]);

    const toggleTheme = () => {
        setTheme((prev) => {
            const next = prev === 'dark' ? 'light' : 'dark';
            if (typeof window !== 'undefined') {
                localStorage.setItem('rotary_hub_theme_v2', next);
            }
            return next;
        });
    };

    const navItemClass = (id) => {
        const isActive = active === id;
        const base =
            'relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-[10px] transition md:flex-none md:flex-row md:justify-start md:gap-2.5 md:px-3 md:py-2.5 md:text-[13px]';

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

    const ActiveBar = ({ id }) =>
        active === id ? (
            <span
                className={`absolute -left-3 bottom-2 top-2 hidden w-1 rounded-full md:block ${
                    isLight ? 'bg-gradient-to-b from-[#7c3aed] to-[#c026d3]' : 'bg-[#f2bd48]'
                }`}
            />
        ) : null;

        return (
            <div
                className={`relative min-h-screen overflow-x-clip transition-colors duration-300 ${
                    isLight
                        ? 'bg-[#f1ecff] text-[#251e45]'
                        : 'bg-[#050507] text-[#f5f3fa]'
                }`}
            >
                {/* Ambient Background matching DelegateHubLayout */}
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
                    aria-label="Admin Navigation"
                    className={`fixed bottom-2.5 left-2.5 right-2.5 z-30 flex items-center justify-around rounded-[20px] border p-1.5 backdrop-blur-xl transition-colors md:sticky md:top-[18px] md:bottom-auto md:left-auto md:right-auto md:h-[calc(100vh-36px)] md:flex-col md:items-stretch md:justify-start md:overflow-y-auto md:px-3 md:py-4 print:hidden ${
                        isLight
                            ? 'border-white/90 bg-gradient-to-b from-[#ebeaff]/85 via-[#f5ecff]/85 to-[#fdeaf3]/85 shadow-[0_12px_36px_rgba(124,58,237,0.1)]'
                            : 'border-white/[0.08] bg-[#0b0b10]/95 shadow-[0_8px_32px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)] md:bg-[#0c0c12]/90'
                    }`}
                >
                    {/* Brand (Desktop) */}
                    <Link
                        href={route('admin.dashboard')}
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
                                {admin?.role === 'sub_admin' ? 'Sub Admin Hub' : 'Admin Hub'}
                            </b>
                            <small
                                className={`block text-[11px] ${
                                    isLight ? 'text-slate-500' : 'text-[#dee6ff]/65'
                                }`}
                            >
                                {admin?.role === 'sub_admin' ? 'Sub Admin' : 'Admin'} · Cloud 9
                            </small>
                        </div>
                    </Link>

                    <div
                        className={`mx-2.5 mb-1 mt-2 hidden text-[11px] font-bold md:block ${
                            isLight ? 'text-slate-400' : 'text-[#dee6ff]/60'
                        }`}
                    >
                        Management
                    </div>

                    {ADMIN_NAV_ITEMS.map((item) => (
                        <Link
                            key={item.id}
                            href={route(item.routeName)}
                            onClick={() => onSelect && onSelect(item.id)}
                            className={navItemClass(item.id)}
                        >
                            <ActiveBar id={item.id} />
                            {item.icon}
                            <span>{item.label}</span>
                        </Link>
                    ))}

                    <Link
                        href={route('admin.logout')}
                        method="post"
                        as="button"
                        className={`hidden items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition md:flex ${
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

                    {/* Quick Info Card (Desktop) */}
                    <div
                        className={`mt-2.5 hidden rounded-2xl border p-3.5 text-xs md:block ${
                            isLight
                                ? 'border-indigo-100 bg-gradient-to-br from-teal-50 to-indigo-50 text-slate-600'
                                : 'border-white/[0.08] bg-white/[0.04] text-[#c4c0d8]/75'
                        }`}
                    >
                        <b
                            className={`mb-1 block text-[13px] ${
                                isLight ? 'text-slate-900' : 'text-white'
                            }`}
                        >
                            Admin Portal
                        </b>
                        Manage delegates, pricing &amp; hotel inventory.
                        <Link
                            href={route('home')}
                            className={`mt-1.5 block font-bold hover:underline ${
                                isLight ? 'text-teal-700' : 'text-[#2dd4bf]'
                            }`}
                        >
                            View Public Portal →
                        </Link>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="grid w-full min-w-0 grid-cols-1 content-start gap-4">
                    {/* Top Bar */}
                    <header
                        className={`relative z-40 flex flex-wrap items-center gap-3 rounded-[20px] border px-4 py-3 backdrop-blur-xl transition-colors print:hidden sm:px-5 sm:py-3.5 ${
                            isLight
                                ? 'border-white/90 bg-white/75 shadow-[0_10px_32px_rgba(124,58,237,0.08)]'
                                : 'border-white/[0.08] bg-[#0c0c12]/90 shadow-[0_8px_32px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)]'
                        }`}
                    >
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Open admin navigation menu"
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
                            <h1
                                className={`truncate text-lg font-bold tracking-tight sm:text-[22px] ${
                                    isLight ? 'text-slate-900' : 'text-white'
                                }`}
                            >
                                {title}
                            </h1>
                            <p
                                className={`mt-0.5 hidden truncate text-xs sm:block ${
                                    isLight ? 'text-slate-500' : 'text-[#dee6ff]/65'
                                }`}
                            >
                                {subtitle}
                            </p>
                        </div>

                        {headerActions}

                        {/* Dark / Light Mode Toggle */}
                        <ThemeToggle isLight={isLight} onToggle={toggleTheme} />

                        <div ref={profileMenuRef} className="relative">
                            <button
                                type="button"
                                onClick={() =>
                                    setProfileMenuOpen((open) => !open)
                                }
                                aria-expanded={profileMenuOpen}
                                aria-haspopup="menu"
                                aria-label="Open admin account menu"
                                title={admin?.name || 'Admin'}
                                className={`flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2dd4bf] to-[#3b82f6] text-sm font-bold text-[#081230] ring-2 transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 ${
                                    isLight
                                        ? 'ring-indigo-200/80'
                                        : 'ring-white/25'
                                }`}
                            >
                                {getInitials(admin?.name)}
                            </button>

                            {profileMenuOpen && (
                                <div
                                    role="menu"
                                    aria-label="Admin account menu"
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
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2dd4bf] to-[#3b82f6] text-xs font-bold text-[#081230]">
                                            {getInitials(admin?.name)}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-bold">
                                                {admin?.name || 'Admin'}
                                            </p>
                                            <p
                                                className={`truncate text-[11px] ${
                                                    isLight
                                                        ? 'text-[#6c648f]'
                                                        : 'text-[#c4c0d8]/65'
                                                }`}
                                            >
                                                {admin?.email ||
                                                    (admin?.role === 'sub_admin'
                                                        ? 'Sub Admin'
                                                        : 'Administrator')}
                                            </p>
                                        </div>
                                    </div>

                                    <Link
                                        href={route('admin.dashboard')}
                                        role="menuitem"
                                        onClick={() => setProfileMenuOpen(false)}
                                        className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                                            isLight
                                                ? 'text-[#3c3558] hover:bg-[#f4f0ff] hover:text-[#4c1d95]'
                                                : 'text-[#e8e6f0]/85 hover:bg-white/[0.07] hover:text-white'
                                        }`}
                                    >
                                        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                            <circle cx="12" cy="7" r="4" />
                                        </svg>
                                        <span>Profile</span>
                                    </Link>

                                    <Link
                                        href={route('admin.pricing.index')}
                                        role="menuitem"
                                        onClick={() => setProfileMenuOpen(false)}
                                        className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                                            isLight
                                                ? 'text-[#3c3558] hover:bg-[#f4f0ff] hover:text-[#4c1d95]'
                                                : 'text-[#e8e6f0]/85 hover:bg-white/[0.07] hover:text-white'
                                        }`}
                                    >
                                        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                            <circle cx="12" cy="12" r="3" />
                                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                                        </svg>
                                        <span>Settings</span>
                                    </Link>

                                    <div
                                        className={`my-1 border-t ${
                                            isLight
                                                ? 'border-slate-100'
                                                : 'border-white/10'
                                        }`}
                                    />

                                    <Link
                                        href={route('admin.logout')}
                                        method="post"
                                        as="button"
                                        role="menuitem"
                                        onClick={() => setProfileMenuOpen(false)}
                                        className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition ${
                                            isLight
                                                ? 'text-rose-600 hover:bg-rose-50'
                                                : 'text-rose-300 hover:bg-rose-500/15'
                                        }`}
                                    >
                                        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                            <polyline points="16 17 21 12 16 7" />
                                            <line x1="21" y1="12" x2="9" y2="12" />
                                        </svg>
                                        <span>Log Out</span>
                                    </Link>
                                </div>
                            )}
                        </div>
                    </header>

                    {typeof children === 'function' ? children({ isLight }) : children}

                    <footer
                        className={`flex flex-wrap items-center justify-between gap-3 pt-2 text-[11px] print:hidden ${
                            isLight ? 'text-slate-500' : 'text-[#dee6ff]/60'
                        }`}
                    >
                        <span>Rotary Conference 2028 · Admin Hub</span>
                        <TechnologyPartner variant={isLight ? 'light' : 'dark'} />
                    </footer>
                </main>
            </div>

            {/* Mobile Burger Slide-Out Drawer */}
            <div
                aria-hidden={!mobileMenuOpen}
                className={`fixed inset-0 z-50 md:hidden print:hidden ${
                    mobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
            >
                <div
                    onClick={() => setMobileMenuOpen(false)}
                    className={`absolute inset-0 bg-slate-950/55 backdrop-blur-[2px] transition-opacity duration-300 ${
                        mobileMenuOpen ? 'opacity-100' : 'opacity-0'
                    }`}
                />

                <nav
                    aria-label="Admin mobile menu"
                    className={`relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r p-4 backdrop-blur-xl transition-transform duration-300 ease-out ${
                        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                    } ${
                        isLight
                            ? 'border-white/90 bg-gradient-to-b from-[#ebeaff]/95 via-[#f5ecff]/95 to-[#fdeaf3]/95 text-[#251e45]'
                            : 'border-white/10 bg-[#09090d]/95 text-[#f5f3fa]'
                    }`}
                >
                    <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-10 items-center justify-center rounded-xl bg-white px-2 py-1 shadow-sm">
                                <img
                                    src="/images/Cloud%209%20Logo.png"
                                    alt="Cloud 9 Logo"
                                    className="h-7 w-auto object-contain"
                                />
                            </div>
                            <div>
                                <b className="block text-sm font-bold">Admin Hub</b>
                                <small className="block text-[11px] opacity-65">
                                    Cloud 9 · 2028
                                </small>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(false)}
                            aria-label="Close menu"
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                                isLight
                                    ? 'border-slate-200 bg-white text-slate-600'
                                    : 'border-white/15 bg-white/10 text-white'
                            }`}
                        >
                            ✕
                        </button>
                    </div>

                    <div className="space-y-1">
                        {ADMIN_NAV_ITEMS.map((item) => {
                            const isActive = active === item.id;
                            return (
                                <Link
                                    key={item.id}
                                    href={route(item.routeName)}
                                    onClick={() => {
                                        if (onSelect) onSelect(item.id);
                                        setMobileMenuOpen(false);
                                    }}
                                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] transition ${
                                        isActive
                                            ? isLight
                                                ? 'bg-white font-bold text-[#4c1d95] shadow-sm'
                                                : 'bg-[#f2bd48]/[0.16] font-bold text-white'
                                            : isLight
                                              ? 'font-medium text-[#4a4468] hover:bg-white/70'
                                              : 'font-medium text-[#dee6ff]/75 hover:bg-white/[0.08] hover:text-white'
                                    }`}
                                >
                                    {item.icon}
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}

                        <Link
                            href={route('admin.logout')}
                            method="post"
                            as="button"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition ${
                                isLight
                                    ? 'text-rose-600 hover:bg-rose-50'
                                    : 'text-rose-300 hover:bg-rose-500/15'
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
                                : 'border-white/10 bg-white/[0.06] text-[#eef2ff]'
                        }`}
                    >
                        <span className="text-[13px] font-medium">
                            {isLight ? 'Light Mode' : 'Dark Mode'}
                        </span>
                        <ThemeToggle isLight={isLight} onToggle={toggleTheme} />
                    </div>

                    <Link
                        href={route('home')}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`mt-3 block rounded-2xl border p-3 text-center text-xs font-bold transition ${
                            isLight
                                ? 'border-indigo-100 bg-white/80 text-teal-700 hover:bg-white'
                                : 'border-white/10 bg-white/[0.04] text-[#2dd4bf] hover:bg-white/[0.08]'
                        }`}
                    >
                        View Public Portal →
                    </Link>
                </nav>
            </div>
        </div>
    );
}
