import { Link } from '@inertiajs/react';

const MENU_ITEMS = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        routeName: 'dashboard',
        icon: (
            <svg
                className="h-5 w-5"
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
        label: 'Conference Registration',
        routeName: 'registration.index',
        icon: (
            <svg
                className="h-5 w-5"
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
        label: 'Delegate ID Card',
        routeName: 'id-card',
        icon: (
            <svg
                className="h-5 w-5"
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
                className="h-5 w-5"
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
    {
        id: 'home',
        label: 'Conference Home',
        routeName: 'home',
        icon: (
            <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
            >
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
        ),
    },
];

export default function UserSidebar({ active = 'dashboard' }) {
    return (
        <aside className="z-20 flex shrink-0 items-center justify-between gap-2 rounded-t-[28px] bg-[#2a1650] px-4 py-3 text-white lg:my-8 lg:-ml-6 lg:w-[68px] lg:flex-col lg:rounded-[34px] lg:px-0 lg:py-6 lg:shadow-[0_20px_45px_rgba(25,8,60,0.45)]">
            <div className="flex items-center gap-2 lg:flex-col lg:gap-4">
                <Link
                    href={route('dashboard')}
                    title="Rotary Conference"
                    className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/95 p-1.5 shadow-sm transition hover:scale-105"
                >
                    <img
                        src="/images/328-3284714_rotary-logo-rotary-rotary-club-logo.png"
                        alt="Rotary Logo"
                        className="h-full w-full object-contain"
                    />
                </Link>

                <nav className="flex items-center gap-1.5 lg:flex-col lg:gap-2">
                    {MENU_ITEMS.map((item) => {
                        const isActive = active === item.id;
                        return (
                            <Link
                                key={item.id}
                                href={route(item.routeName)}
                                title={item.label}
                                className={`flex h-10 w-10 items-center justify-center rounded-2xl transition ${
                                    isActive
                                        ? 'bg-white text-[#2a1650] shadow-sm'
                                        : 'text-white/75 hover:bg-white/15 hover:text-white'
                                }`}
                            >
                                {item.icon}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <Link
                href={route('logout')}
                method="post"
                as="button"
                title="Log Out"
                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-rose-500/25 hover:text-rose-200"
            >
                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
            </Link>
        </aside>
    );
}
