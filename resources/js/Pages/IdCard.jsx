import DelegateBadgeCard from '@/Components/DelegateBadgeCard';
import { Head, Link, usePage } from '@inertiajs/react';

export default function IdCard({ registration = null }) {
    const { auth } = usePage().props;
    const user = auth.user;

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1c1548] via-[#5b2d86] to-[#d4627f] p-3 sm:p-6 lg:p-10">
            <Head title="Delegate ID Card" />

            <div className="relative mx-auto flex max-w-[1200px] flex-col overflow-visible rounded-[28px] bg-white shadow-[0_30px_80px_rgba(25,8,60,0.42)] lg:flex-row">
                {/* Floating Purple Pill Sidebar */}
                <aside className="z-20 flex shrink-0 items-center justify-between gap-2 rounded-t-[28px] bg-[#2a1650] px-4 py-3 text-white lg:my-8 lg:-ml-6 lg:w-[68px] lg:flex-col lg:rounded-[34px] lg:px-0 lg:py-6 lg:shadow-[0_20px_45px_rgba(25,8,60,0.45)]">
                    <div className="flex items-center gap-2 lg:flex-col lg:gap-4">
                        <Link
                            href={route('dashboard')}
                            title="Rotary Conference"
                            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-[#ffd86b] transition hover:bg-white/20"
                        >
                            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.636 5.636l2.121 2.121m8.486 8.486 2.121 2.121M5.636 18.364l2.121-2.121m8.486-8.486 2.121-2.121" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                        </Link>

                        <nav className="flex items-center gap-1.5 lg:flex-col lg:gap-2">
                            <Link
                                href={route('dashboard')}
                                title="Dashboard"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-white/15 hover:text-white"
                            >
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                    <rect x="3" y="3" width="7" height="7" rx="2" />
                                    <rect x="14" y="3" width="7" height="7" rx="2" />
                                    <rect x="3" y="14" width="7" height="7" rx="2" />
                                    <rect x="14" y="14" width="7" height="7" rx="2" />
                                </svg>
                            </Link>

                            <Link
                                href={route('registration.index')}
                                title="Conference Registration"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-white/15 hover:text-white"
                            >
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="8" y1="13" x2="16" y2="13" />
                                    <line x1="8" y1="17" x2="13" y2="17" />
                                </svg>
                            </Link>

                            <Link
                                href={route('id-card')}
                                title="Delegate ID Card"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#2a1650] shadow-sm transition"
                            >
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                    <rect x="3" y="5" width="18" height="14" rx="3" />
                                    <circle cx="9" cy="12" r="2.2" />
                                    <path d="M14 10h4M14 14h3" />
                                </svg>
                            </Link>

                            <Link
                                href={route('profile.edit')}
                                title="Profile"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-white/15 hover:text-white"
                            >
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            </Link>
                        </nav>
                    </div>

                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        title="Log Out"
                        className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-rose-500/25 hover:text-rose-200"
                    >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                    </Link>
                </aside>

                {/* Main Content Area */}
                <div className="flex-1 p-5 sm:p-8 lg:p-10">
                    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#1c1548] sm:text-[28px]">
                                Delegate ID Card
                            </h1>
                            <p className="mt-1 text-sm text-slate-500">
                                Preview, flip, or print your official Rotary
                                Conference lanyard pass.
                            </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="rounded-xl bg-[#2a1650] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3e2273]"
                            >
                                Print ID Card
                            </button>
                            <Link
                                href={route('dashboard')}
                                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                                ← Back to Dashboard
                            </Link>
                        </div>
                    </header>

                    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 lg:col-span-6">
                            <DelegateBadgeCard
                                user={user}
                                registration={registration}
                            />
                        </div>

                        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 lg:col-span-6">
                            <div>
                                <h2 className="text-base font-bold text-[#1c1548]">
                                    Pass Details
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Your ID card automatically syncs with your
                                    profile photo and conference registration.
                                </p>

                                <dl className="mt-5 space-y-3 text-xs">
                                    <div className="flex justify-between rounded-xl bg-slate-50 px-4 py-3">
                                        <dt className="text-slate-500">
                                            Badge Name
                                        </dt>
                                        <dd className="font-semibold text-slate-900">
                                            {registration?.call_name ||
                                                user?.name}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between rounded-xl bg-slate-50 px-4 py-3">
                                        <dt className="text-slate-500">
                                            Pass Code
                                        </dt>
                                        <dd className="font-mono font-bold text-[#2a1650]">
                                            {registration?.registration_code ||
                                                `RC-2027-${String(user?.id || 1).padStart(4, '0')}`}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between rounded-xl bg-slate-50 px-4 py-3">
                                        <dt className="text-slate-500">
                                            Registration Status
                                        </dt>
                                        <dd className="font-semibold capitalize text-slate-900">
                                            {registration?.status ||
                                                'Not Started'}
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            <div className="mt-6 flex flex-wrap gap-2.5">
                                <Link
                                    href={route('profile.edit')}
                                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
                                >
                                    Update Photo &amp; Name
                                </Link>
                                <Link
                                    href={route('registration.index')}
                                    className="rounded-xl bg-gradient-to-r from-[#2a1650] to-[#5b2d86] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                                >
                                    Complete Registration →
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
