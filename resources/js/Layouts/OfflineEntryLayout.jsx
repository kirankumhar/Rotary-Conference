import { Link, usePage } from '@inertiajs/react';

export default function OfflineEntryLayout({ active = 'dashboard', title, subtitle, headerActions, children }) {
    const user = usePage().props.auth?.user;

    const navItems = [
        {
            key: 'dashboard',
            label: 'My Entries',
            href: route('offline-entry.index'),
        },
        {
            key: 'create',
            label: 'New Offline Entry',
            href: route('offline-entry.create'),
        },
    ];

    return (
        <div className="min-h-screen bg-[#f5f3fb] text-slate-900">
            <div className="mx-auto flex min-h-screen max-w-[1440px]">
                {/* Sidebar */}
                <aside className="hidden w-64 shrink-0 flex-col border-r border-[#e6e0f5] bg-white p-5 md:flex">
                    <Link href={route('offline-entry.index')} className="flex items-center gap-3">
                        <img
                            src="/images/logo-new.jpeg"
                            alt="Cloud 9 Logo"
                            className="h-11 w-11 rounded-xl border border-[#e6e0f5] object-cover"
                        />
                        <div className="min-w-0">
                            <p className="truncate text-sm font-extrabold text-[#251c42]">
                                Offline Entry Desk
                            </p>
                            <p className="truncate text-[11px] font-medium text-[#7c7399]">
                                Cloud 9 · Rotary 2028
                            </p>
                        </div>
                    </Link>

                    <nav className="mt-8 space-y-1.5">
                        {navItems.map((item) => (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={`flex items-center rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                                    active === item.key
                                        ? 'bg-gradient-to-r from-[#49328a] to-[#6d4dd6] text-white shadow-sm'
                                        : 'text-[#4c4270] hover:bg-[#f4f1fb]'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="mt-auto rounded-2xl border border-[#ebe6f7] bg-[#faf8fe] p-3.5">
                        <p className="truncate text-xs font-bold text-[#251c42]">
                            {user?.name || 'Operator'}
                        </p>
                        <p className="truncate text-[11px] text-[#7c7399]">{user?.email}</p>
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="mt-3 w-full rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                        >
                            Log Out
                        </Link>
                    </div>
                </aside>

                {/* Main Content */}
                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="border-b border-[#e6e0f5] bg-white px-4 py-4 sm:px-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h1 className="text-lg font-extrabold tracking-tight text-[#251c42] sm:text-xl">
                                    {title}
                                </h1>
                                {subtitle && (
                                    <p className="mt-0.5 text-xs text-[#7c7399]">{subtitle}</p>
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                {headerActions}
                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 md:hidden"
                                >
                                    Log Out
                                </Link>
                            </div>
                        </div>

                        {/* Mobile Nav */}
                        <div className="mt-3 flex gap-2 md:hidden">
                            {navItems.map((item) => (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                                        active === item.key
                                            ? 'bg-[#49328a] text-white'
                                            : 'bg-[#f4f1fb] text-[#4c4270]'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    </header>

                    <main className="w-full min-w-0 flex-1 p-4 sm:p-7">{children}</main>
                </div>
            </div>
        </div>
    );
}
