import { Link } from '@inertiajs/react';

export const ADMIN_MENU_ITEMS = [
    {
        id: 'overview',
        label: 'Overview',
        routeName: 'admin.dashboard',
        icon: (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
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
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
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
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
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
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <circle cx="12" cy="12" r="9" />
                <path d="M3.6 9h16.8M3.6 15h16.8" />
                <path d="M12 3a14.5 14.5 0 0 0 0 18 14.5 14.5 0 0 0 0-18z" />
            </svg>
        ),
    },
    {
        id: 'schedule',
        label: 'Schedule',
        routeName: 'admin.dashboard',
        localTab: true,
        icon: (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <rect x="3" y="4" width="18" height="18" rx="3" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
        ),
    },
    {
        id: 'rewards',
        label: 'Passes',
        routeName: 'admin.dashboard',
        localTab: true,
        icon: (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <rect x="2" y="5" width="20" height="14" rx="3" />
                <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
        ),
    },
    {
        id: 'settings',
        label: 'Settings',
        routeName: 'admin.dashboard',
        localTab: true,
        icon: (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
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
    return (
        <aside className="z-20 flex shrink-0 items-center justify-between gap-2 rounded-t-[28px] bg-[#49328a] px-4 py-3 text-white lg:my-10 lg:-ml-7 lg:w-[68px] lg:flex-col lg:rounded-[34px] lg:px-0 lg:py-6 lg:shadow-[0_20px_45px_rgba(45,24,105,0.4)]">
            <div className="flex items-center gap-2 overflow-x-auto lg:flex-col lg:gap-3 lg:overflow-visible">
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
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${
                                isActive
                                    ? 'bg-white/25 text-white shadow-inner'
                                    : 'text-white/65 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            {item.icon}
                        </Link>
                    );
                })}
            </div>

            <Link
                href={route('admin.logout')}
                method="post"
                as="button"
                title="Log out"
                aria-label="Log out"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/70 transition hover:bg-white/15 hover:text-white"
            >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
            </Link>
        </aside>
    );
}
