import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

const MENU_ITEMS = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        routeName: 'dashboard',
        icon: (
            <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
            >
                <rect x="3" y="3" width="7" height="7" rx="2" />
                <rect x="14" y="3" width="7" height="7" rx="2" />
                <rect x="3" y="14" width="7" height="7" rx="2" />
                <rect x="14" y="14" width="7" height="7" rx="2" />
            </svg>
        ),
    },
    {
        id: 'registration',
        label: 'Registration',
        routeName: 'registration.index',
        icon: (
            <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
            >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="8" y1="13" x2="16" y2="13" />
                <line x1="8" y1="17" x2="13" y2="17" />
            </svg>
        ),
    },
    {
        id: 'id-card',
        label: 'ID Card',
        routeName: 'id-card',
        icon: (
            <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
            >
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <circle cx="9" cy="12" r="2.2" />
                <path d="M14 10h4M14 14h3" />
            </svg>
        ),
    },
    {
        id: 'profile',
        label: 'Profile',
        routeName: 'profile.edit',
        icon: (
            <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
            >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
            </svg>
        ),
    },
];

export default function UserSidebar({ active = 'dashboard' }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const [expanded, setExpanded] = useState(() => {
        if (typeof window === 'undefined') return false;
        return localStorage.getItem('rotary_sidebar_expanded') === '1';
    });

    const toggleSidebar = () => {
        setExpanded((prev) => {
            const next = !prev;
            if (typeof window !== 'undefined') {
                localStorage.setItem('rotary_sidebar_expanded', next ? '1' : '0');
            }
            return next;
        });
    };

    const firstName = user?.name ? user.name.split(' ')[0] : 'Delegate';

    return (
        <aside
            className={`relative z-20 flex shrink-0 items-center justify-between gap-2 rounded-t-[28px] border border-white/20 bg-gradient-to-b from-[#120e24]/95 via-[#171130]/95 to-[#100c1f]/95 px-4 py-3 text-white shadow-[0_24px_60px_rgba(8,4,24,0.65),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition-all duration-300 lg:my-6 lg:-ml-6 lg:flex-col lg:items-stretch lg:rounded-[28px] lg:px-3 lg:py-4 ${
                expanded ? 'lg:w-[228px]' : 'lg:w-[76px]'
            }`}
        >
            {/* Desktop Collapse / Expand Toggle */}
            <button
                type="button"
                onClick={toggleSidebar}
                title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
                className="absolute -right-3 top-11 hidden h-6 w-6 items-center justify-center rounded-full border border-white/25 bg-[#1b1536] text-white/80 shadow-md transition hover:scale-110 hover:text-white lg:flex"
            >
                <svg
                    className={`h-3.5 w-3.5 transition-transform duration-300 ${
                        expanded ? '' : 'rotate-180'
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                >
                    <path d="m15 18-6-6 6-6" />
                </svg>
            </button>

            <div className="flex items-center gap-3 lg:flex-col lg:items-stretch lg:gap-4">
                {/* Top macOS dots (Desktop) */}
                <div
                    className={`hidden items-center gap-1.5 px-1.5 pt-0.5 lg:flex ${
                        expanded ? 'justify-start' : 'justify-center'
                    }`}
                >
                    <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                    <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                    <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                </div>

                {/* Brand / User Header */}
                <Link
                    href={route('dashboard')}
                    title="Rotary Conference"
                    className={`flex items-center gap-3 rounded-2xl transition ${
                        expanded ? 'px-1.5 py-1 hover:bg-white/5' : 'justify-center'
                    }`}
                >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white p-1.5 shadow-[0_0_16px_rgba(255,255,255,0.25)] ring-2 ring-white/30 transition hover:scale-105">
                        <img
                            src="/images/328-3284714_rotary-logo-rotary-rotary-club-logo.png"
                            alt="Rotary Logo"
                            className="h-full w-full object-contain"
                        />
                    </div>
                    {expanded && (
                        <div className="hidden min-w-0 lg:block">
                            <p className="text-[10px] font-medium text-white/55">
                                Rotary Portal
                            </p>
                            <p className="truncate text-sm font-bold text-white">
                                {firstName}
                            </p>
                        </div>
                    )}
                </Link>

                {/* Divider + Section label */}
                <div className="hidden border-t border-white/10 pt-3 lg:block">
                    <p
                        className={`text-[10px] font-medium text-white/45 ${
                            expanded ? 'px-2 text-left' : 'text-center'
                        }`}
                    >
                        {expanded ? `Menu: ${MENU_ITEMS.length}` : 'Menu'}
                    </p>
                </div>

                {/* Navigation */}
                <nav className="flex items-center gap-1.5 lg:flex-col lg:items-stretch lg:gap-1.5">
                    {MENU_ITEMS.map((item) => {
                        const isActive = active === item.id;
                        return (
                            <Link
                                key={item.id}
                                href={route(item.routeName)}
                                title={item.label}
                                className={`group relative flex h-10 items-center rounded-xl transition-all duration-200 ${
                                    expanded
                                        ? 'gap-3 px-3'
                                        : 'w-10 justify-center lg:mx-auto lg:w-11'
                                } ${
                                    isActive
                                        ? 'bg-white/[0.13] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                                        : 'text-white/60 hover:bg-white/[0.07] hover:text-white'
                                }`}
                            >
                                {isActive && (
                                    <span className="absolute -left-3 top-1/2 hidden h-5 w-1 -translate-y-1/2 rounded-r-full bg-[#22c55e] shadow-[0_0_12px_#22c55e] lg:block" />
                                )}
                                <span
                                    className={
                                        isActive
                                            ? 'text-white'
                                            : 'text-white/65 group-hover:text-white'
                                    }
                                >
                                    {item.icon}
                                </span>
                                {expanded && (
                                    <span className="hidden truncate text-xs font-semibold lg:inline">
                                        {item.label}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center gap-2 lg:flex-col lg:items-stretch lg:gap-2.5 lg:border-t lg:border-white/10 lg:pt-3">
                <Link
                    href={route('registration.index')}
                    title="New / Continue Registration"
                    className={`hidden items-center justify-center rounded-2xl bg-gradient-to-br from-[#38bdf8] via-[#3b82f6] to-[#6366f1] text-white shadow-[0_8px_22px_rgba(59,130,246,0.5)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(56,189,248,0.65)] lg:flex ${
                        expanded ? 'gap-2 px-3 py-2.5' : 'mx-auto h-10 w-10 rounded-full'
                    }`}
                >
                    <svg
                        className="h-4 w-4 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                    >
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                    {expanded && (
                        <span className="text-xs font-semibold">
                            Conference Pass
                        </span>
                    )}
                </Link>

                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    title="Log Out"
                    className={`flex h-10 items-center rounded-xl text-white/65 transition hover:bg-rose-500/20 hover:text-rose-200 ${
                        expanded
                            ? 'gap-3 px-3'
                            : 'w-10 justify-center lg:mx-auto lg:w-11'
                    }`}
                >
                    <svg
                        className="h-5 w-5 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                    >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    {expanded && (
                        <span className="hidden text-xs font-semibold lg:inline">
                            Log Out
                        </span>
                    )}
                </Link>
            </div>
        </aside>
    );
}
