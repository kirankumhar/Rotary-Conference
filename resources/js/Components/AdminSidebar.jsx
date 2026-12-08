import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

export const ADMIN_MENU_ITEMS = [
    {
        id: 'overview',
        label: 'Overview',
        routeName: 'admin.dashboard',
        icon: (
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <rect x="3" y="3" width="7" height="7" rx="2" />
                <rect x="14" y="3" width="7" height="7" rx="2" />
                <rect x="3" y="14" width="7" height="7" rx="2" />
                <rect x="14" y="14" width="7" height="7" rx="2" />
            </svg>
        ),
    },
    {
        id: 'delegates',
        label: 'Delegates',
        routeName: 'admin.registrations.index',
        icon: (
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
        ),
    },
    {
        id: 'registrations',
        label: 'Registrations',
        routeName: 'admin.registrations.index',
        icon: (
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="8" y1="13" x2="16" y2="13" />
                <line x1="8" y1="17" x2="13" y2="17" />
            </svg>
        ),
    },
    {
        id: 'countries',
        label: 'Countries',
        routeName: 'admin.dashboard',
        localTab: true,
        icon: (
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <circle cx="12" cy="12" r="9" />
                <path d="M3.6 9h16.8M3.6 15h16.8" />
                <path d="M12 3a14.5 14.5 0 0 0 0 18 14.5 14.5 0 0 0 0-18z" />
            </svg>
        ),
    },
    {
        id: 'schedule',
        label: 'Sessions & Schedule',
        routeName: 'admin.pricing.index',
        icon: (
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <rect x="3" y="4" width="18" height="18" rx="3" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
        ),
    },
    {
        id: 'pricing',
        label: 'Pricing',
        routeName: 'admin.pricing.index',
        icon: (
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <rect x="2" y="5" width="20" height="14" rx="3" />
                <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
        ),
    },
    {
        id: 'hotels',
        label: 'Hotels',
        routeName: 'admin.hotels.index',
        icon: (
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M3 21h18" />
                <path d="M5 21V7l7-4 7 4v14" />
                <path d="M9 10h2M13 10h2M9 14h2M13 14h2" />
            </svg>
        ),
    },
    {
        id: 'settings',
        label: 'Settings',
        routeName: 'admin.dashboard',
        localTab: true,
        icon: (
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
        ),
    },
];

export default function AdminSidebar({
    active = 'overview',
    onSelect = null,
    items = ADMIN_MENU_ITEMS,
}) {
    const { auth } = usePage().props;
    const adminName = auth?.admin?.name || 'Admin';

    const [expanded, setExpanded] = useState(() => {
        if (typeof window === 'undefined') return false;
        return localStorage.getItem('rotary_admin_sidebar_expanded') === '1';
    });

    const toggleSidebar = () => {
        setExpanded((prev) => {
            const next = !prev;
            if (typeof window !== 'undefined') {
                localStorage.setItem('rotary_admin_sidebar_expanded', next ? '1' : '0');
            }
            return next;
        });
    };

    return (
        <aside
            className={`relative z-20 flex shrink-0 items-center justify-between gap-2 rounded-t-[28px] border border-white/20 bg-gradient-to-b from-[#120e24]/95 via-[#171130]/95 to-[#100c1f]/95 px-4 py-3 text-white shadow-[0_24px_60px_rgba(8,4,24,0.65),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition-all duration-300 lg:my-6 lg:-ml-7 lg:flex-col lg:items-stretch lg:rounded-[28px] lg:px-3 lg:py-4 ${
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

            <div className="flex items-center gap-3 overflow-x-auto lg:flex-col lg:items-stretch lg:gap-4 lg:overflow-visible">
                {/* Brand Header */}
                <Link
                    href={route('admin.dashboard')}
                    title="Rotary Admin"
                    className={`hidden items-center gap-3 rounded-2xl transition lg:flex ${
                        expanded ? 'px-1.5 py-1 hover:bg-white/5' : 'justify-center'
                    }`}
                >
                    <div
                        className={`flex shrink-0 items-center justify-center rounded-xl bg-white shadow-[0_0_16px_rgba(255,255,255,0.25)] ring-2 ring-white/30 transition hover:scale-105 ${
                            expanded ? 'h-12 px-2.5 py-1' : 'h-10 w-12 p-1'
                        }`}
                    >
                        <img
                            src="/images/Cloud%209%20Logo.png"
                            alt="Cloud 9 Logo"
                            className="h-full w-auto object-contain"
                        />
                    </div>
                    {expanded && (
                        <div className="min-w-0">
                            <p className="text-[10px] font-medium text-white/55">
                                Admin Portal
                            </p>
                            <p className="truncate text-sm font-bold text-white">
                                {adminName}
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
                        {expanded ? `Menu: ${items.length}` : 'Menu'}
                    </p>
                </div>

                {/* Navigation */}
                <nav className="flex items-center gap-1.5 lg:flex-col lg:items-stretch lg:gap-1.5">
                    {items.map((item) => {
                        const isActive = active === item.id;
                        const useLocalHandler = onSelect && (item.localTab || item.id === 'overview');

                        return (
                            <Link
                                key={item.id}
                                href={route(item.routeName)}
                                title={item.label}
                                aria-label={item.label}
                                onClick={(e) => {
                                    if (useLocalHandler) {
                                        e.preventDefault();
                                        onSelect(item.id);
                                    }
                                }}
                                className={`group relative flex h-10 shrink-0 items-center rounded-xl transition-all duration-200 ${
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

            {/* Log Out */}
            <div className="flex items-center lg:flex-col lg:items-stretch lg:border-t lg:border-white/10 lg:pt-3">
                <Link
                    href={route('admin.logout')}
                    method="post"
                    as="button"
                    title="Log out"
                    aria-label="Log out"
                    className={`flex h-10 shrink-0 items-center rounded-xl text-white/65 transition hover:bg-rose-500/20 hover:text-rose-200 ${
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
