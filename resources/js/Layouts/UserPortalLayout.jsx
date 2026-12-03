import { Link, usePage } from '@inertiajs/react';

const MENU_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', routeName: 'dashboard' },
    { id: 'registration', label: 'Registration', routeName: 'registration.index' },
    { id: 'id-card', label: 'ID Card', routeName: 'id-card' },
    { id: 'profile', label: 'Profile', routeName: 'profile.edit' },
];

function MenuIcon({ id, className = 'h-4 w-4' }) {
    switch (id) {
        case 'dashboard':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <rect x="3" y="3" width="7" height="7" rx="2" />
                    <rect x="14" y="3" width="7" height="7" rx="2" />
                    <rect x="3" y="14" width="7" height="7" rx="2" />
                    <rect x="14" y="14" width="7" height="7" rx="2" />
                </svg>
            );
        case 'registration':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="8" y1="13" x2="16" y2="13" />
                    <line x1="8" y1="17" x2="13" y2="17" />
                </svg>
            );
        case 'id-card':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <rect x="3" y="5" width="18" height="14" rx="3" />
                    <circle cx="9" cy="12" r="2.2" />
                    <path d="M14 10h4M14 14h3" />
                </svg>
            );
        default:
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                </svg>
            );
    }
}

export default function UserPortalLayout({ activeMenu = 'dashboard', children, rightPanel = null }) {
    const { auth } = usePage().props;
    const user = auth.user;

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1c1548] via-[#5b2d86] to-[#d4627f] p-3 sm:p-6 lg:p-8">
            <div className="mx-auto flex max-w-[1280px] flex-col gap-5 rounded-[28px] bg-white p-4 shadow-[0_30px_80px_rgba(25,8,60,0.42)] lg:flex-row lg:p-6">
                {/* Left Sidebar */}
                <aside className="flex shrink-0 flex-col justify-between gap-4 rounded-2xl bg-[#2a1650] p-4 text-white lg:w-52">
                    <div>
                        {/* Brand */}
                        <Link
                            href={route('dashboard')}
                            className="flex items-center gap-2.5 px-2 py-1"
                        >
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-[#ffd86b] shadow-sm">
                                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.636 5.636l2.121 2.121m8.486 8.486 2.121 2.121M5.636 18.364l2.121-2.121m8.486-8.486 2.121-2.121" />
                                    <circle cx="12" cy="12" r="3" />
                                </svg>
                            </div>
                            <span className="text-base font-bold tracking-tight text-white">
                                Rotary
                            </span>
                        </Link>

                        {/* Navigation */}
                        <nav className="mt-5 flex flex-wrap gap-1.5 lg:flex-col">
                            {MENU_ITEMS.map((item) => {
                                const isActive = activeMenu === item.id;
                                return (
                                    <Link
                                        key={item.id}
                                        href={route(item.routeName)}
                                        className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                                            isActive
                                                ? 'bg-white text-[#2a1650] shadow-sm'
                                                : 'text-white/75 hover:bg-white/10 hover:text-white'
                                        }`}
                                    >
                                        <MenuIcon
                                            id={item.id}
                                            className={`h-4 w-4 ${
                                                isActive
                                                    ? 'text-[#2a1650]'
                                                    : 'text-white/70'
                                            }`}
                                        />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="hidden border-t border-white/15 pt-3 lg:block">
                        <div className="mb-2 px-2">
                            <p className="truncate text-xs font-semibold text-white">
                                {user?.name}
                            </p>
                            <p className="truncate text-[11px] text-white/65">
                                {user?.email}
                            </p>
                        </div>
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
                        >
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <polyline points="16 17 21 12 16 7" />
                                <line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                            <span>Log Out</span>
                        </Link>
                    </div>
                </aside>

                {/* Center Content */}
                <main className="min-w-0 flex-1 py-1">{children}</main>

                {/* Optional Right Panel */}
                {rightPanel && (
                    <aside className="w-full shrink-0 rounded-[22px] border border-slate-200/80 bg-slate-50/70 p-5 lg:w-[310px]">
                        {rightPanel}
                    </aside>
                )}
            </div>
        </div>
    );
}
