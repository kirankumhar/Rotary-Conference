import { Head, Link, usePage } from '@inertiajs/react';

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
}

function getInitials(name = 'D') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('');
}

export default function Dashboard({ registration = null }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const firstName = (user?.name || 'Delegate').split(' ')[0];
    const isVerified = Boolean(user?.email_verified_at);
    const currentStep = registration?.current_step || 1;
    const isConfirmed =
        registration?.status === 'confirmed' ||
        registration?.status === 'submitted';
    const progressPct = isConfirmed
        ? 100
        : Math.min(95, Math.max(34, Math.round((currentStep / 6) * 100)));

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1c1548] via-[#5b2d86] to-[#d4627f] p-3 sm:p-6 lg:p-10">
            <Head title="Attendee Dashboard" />

            {/* Main Floating Window */}
            <div className="relative mx-auto flex max-w-[1200px] flex-col overflow-visible rounded-[28px] bg-white shadow-[0_30px_80px_rgba(25,8,60,0.42)] lg:flex-row">
                {/* Floating Purple Pill Sidebar (Desktop) / Top Bar (Mobile) */}
                <aside className="z-20 flex shrink-0 items-center justify-between gap-2 rounded-t-[28px] bg-[#2a1650] px-4 py-3 text-white lg:my-8 lg:-ml-6 lg:w-[68px] lg:flex-col lg:rounded-[34px] lg:px-0 lg:py-6 lg:shadow-[0_20px_45px_rgba(25,8,60,0.45)]">
                    <div className="flex items-center gap-2 lg:flex-col lg:gap-4">
                        <Link
                            href={route('dashboard')}
                            title="Rotary Conference"
                            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-[#ffd86b] transition hover:bg-white/20"
                        >
                            <svg
                                className="h-5 w-5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.636 5.636l2.121 2.121m8.486 8.486 2.121 2.121M5.636 18.364l2.121-2.121m8.486-8.486 2.121-2.121" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                        </Link>

                        <nav className="flex items-center gap-1.5 lg:flex-col lg:gap-2">
                            <Link
                                href={route('dashboard')}
                                title="Dashboard"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#2a1650] shadow-sm transition"
                            >
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.9"
                                >
                                    <rect
                                        x="3"
                                        y="3"
                                        width="7"
                                        height="7"
                                        rx="2"
                                    />
                                    <rect
                                        x="14"
                                        y="3"
                                        width="7"
                                        height="7"
                                        rx="2"
                                    />
                                    <rect
                                        x="3"
                                        y="14"
                                        width="7"
                                        height="7"
                                        rx="2"
                                    />
                                    <rect
                                        x="14"
                                        y="14"
                                        width="7"
                                        height="7"
                                        rx="2"
                                    />
                                </svg>
                            </Link>

                            <Link
                                href={route('registration.index')}
                                title="Conference Registration"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-white/15 hover:text-white"
                            >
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
                            </Link>

                            <Link
                                href={route('id-card')}
                                title="Delegate ID Card"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-white/15 hover:text-white"
                            >
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.9"
                                >
                                    <rect
                                        x="3"
                                        y="5"
                                        width="18"
                                        height="14"
                                        rx="3"
                                    />
                                    <circle cx="9" cy="12" r="2.2" />
                                    <path d="M14 10h4M14 14h3" />
                                </svg>
                            </Link>

                            <Link
                                href={route('profile.edit')}
                                title="Profile"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-white/15 hover:text-white"
                            >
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
                            </Link>

                            <Link
                                href={route('home')}
                                title="Conference Home"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-white/15 hover:text-white"
                            >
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

                {/* Main Content Area */}
                <div className="flex-1 p-5 sm:p-8 lg:p-10">
                    {/* Top Header */}
                    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
                        <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="text-2xl font-bold tracking-tight text-[#1c1548] sm:text-[28px]">
                                    {getGreeting()}, {firstName}
                                </h1>
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                        isVerified
                                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
                                            : 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20'
                                    }`}
                                >
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full ${
                                            isVerified
                                                ? 'bg-emerald-500'
                                                : 'bg-amber-500'
                                        }`}
                                    />
                                    {isVerified
                                        ? 'Email Verified'
                                        : 'Verification Pending'}
                                </span>
                            </div>
                            <p className="mt-1 text-sm text-slate-500">
                                Rotary Conference Attendee Portal
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 px-3 py-2">
                                {user?.profile_photo_url ? (
                                    <img
                                        src={user.profile_photo_url}
                                        alt={user.name}
                                        className="h-8 w-8 rounded-xl object-cover"
                                    />
                                ) : (
                                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b2d86] to-[#d4627f] text-xs font-bold text-white">
                                        {getInitials(user?.name)}
                                    </div>
                                )}
                                <div className="hidden text-left sm:block">
                                    <p className="text-xs font-semibold text-slate-800">
                                        {user?.name}
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                        {user?.country || 'Delegate'}
                                    </p>
                                </div>
                            </div>

                            <Link
                                href={route('registration.index')}
                                title="Conference Registration"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-white/15 hover:text-white"
                            >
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
                            </Link>

                            <Link
                                href={route('id-card')}
                                title="Delegate ID Card"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-white/15 hover:text-white"
                            >
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.9"
                                >
                                    <rect
                                        x="3"
                                        y="5"
                                        width="18"
                                        height="14"
                                        rx="3"
                                    />
                                    <circle cx="9" cy="12" r="2.2" />
                                    <path d="M14 10h4M14 14h3" />
                                </svg>
                            </Link>

                            <Link
                                href={route('profile.edit')}
                                className="rounded-xl bg-[#2a1650] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3e2273]"
                            >
                                Manage Profile
                            </Link>
                        </div>
                    </header>

                    {/* Hero Onboarding Banner */}
                    <section
                        className="mt-6 overflow-hidden rounded-2xl p-6 text-white shadow-lg sm:p-7"
                        style={{
                            background:
                                'linear-gradient(135deg, #1c1548 0%, #5b2d86 58%, #b9577c 100%)',
                        }}
                    >
                        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                            <div className="max-w-xl">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-[#ffd86b]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#9af0d0]" />
                                    DELEGATE STATUS
                                </span>
                                <h2 className="mt-3 text-xl font-bold sm:text-2xl">
                                    Your basic attendee account is active
                                </h2>
                                <p className="mt-1.5 text-sm text-white/80">
                                    Your email and basic profile are verified.
                                    Conference registration details, guest
                                    additions, and session bookings will appear
                                    here once enabled.
                                </p>
                            </div>

                            <div className="w-full rounded-2xl border border-white/15 bg-black/20 p-4 backdrop-blur-md lg:w-72">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-medium text-white/85">
                                        Conference Registration
                                    </span>
                                    <span className="font-bold text-[#ffd86b]">
                                        {isConfirmed
                                            ? registration.registration_code
                                            : `Step ${currentStep} / 6`}
                                    </span>
                                </div>
                                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/15">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-[#ffd86b] to-[#9af0d0] transition-all duration-500"
                                        style={{ width: `${progressPct}%` }}
                                    />
                                </div>
                                <Link
                                    href={route('registration.index')}
                                    className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#2a1650] shadow-sm transition hover:bg-[#ffd86b]"
                                >
                                    {isConfirmed
                                        ? 'View Registration Pass →'
                                        : 'Complete Conference Registration →'}
                                </Link>
                            </div>
                        </div>
                    </section>

                    {/* 3 Summary Stat Cards */}
                    <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 transition hover:border-[#5b2d86]/30 hover:bg-white hover:shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Registered Email
                                </p>
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#5b2d86]/10 text-[#5b2d86]">
                                    <svg
                                        className="h-4 w-4"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <rect
                                            width="20"
                                            height="16"
                                            x="2"
                                            y="4"
                                            rx="2"
                                        />
                                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                    </svg>
                                </span>
                            </div>
                            <p className="mt-3 truncate text-sm font-bold text-slate-900">
                                {user?.email}
                            </p>
                            <p className="mt-1 text-xs font-medium text-emerald-600">
                                {isVerified
                                    ? 'Verified via OTP ✓'
                                    : 'Pending verification'}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 transition hover:border-[#5b2d86]/30 hover:bg-white hover:shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Country
                                </p>
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#23cdb0]/15 text-[#1b7a9c]">
                                    <svg
                                        className="h-4 w-4"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <circle cx="12" cy="12" r="9" />
                                        <path d="M3.6 9h16.8M3.6 15h16.8" />
                                        <path d="M12 3a14.5 14.5 0 0 0 0 18 14.5 14.5 0 0 0 0-18z" />
                                    </svg>
                                </span>
                            </div>
                            <p className="mt-3 text-sm font-bold text-slate-900">
                                {user?.country || 'Not specified'}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Delegate region
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 transition hover:border-[#5b2d86]/30 hover:bg-white hover:shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Registration Stage
                                </p>
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                                    <svg
                                        className="h-4 w-4"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                    </svg>
                                </span>
                            </div>
                            <p className="mt-3 text-sm font-bold text-amber-700">
                                Basic Details Saved
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Multi-step details coming next
                            </p>
                        </div>
                    </section>

                    {/* Bottom 2-Column Section */}
                    <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Registration Checklist */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 lg:col-span-7">
                            <h3 className="text-base font-bold text-[#1c1548]">
                                Registration Checklist
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Track your Rotary Conference registration
                                milestones.
                            </p>

                            <div className="mt-5 space-y-3">
                                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3.5">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-xs font-bold text-white">
                                            ✓
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900">
                                                Basic Account &amp; Email OTP
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                Country, full name, and verified
                                                email saved.
                                            </p>
                                        </div>
                                    </div>
                                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                        Completed
                                    </span>
                                </div>

                                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-xs font-bold text-slate-700">
                                            2
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900">
                                                Personal Info, Guests &amp;
                                                Sessions
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                Address, emergency contact,
                                                guests, and conference sessions.
                                            </p>
                                        </div>
                                    </div>
                                    <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                                        Upcoming
                                    </span>
                                </div>

                                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-xs font-bold text-slate-700">
                                            3
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900">
                                                Summary, Payment &amp; Pass
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                Fee summary, payment choice, and
                                                confirmation pass.
                                            </p>
                                        </div>
                                    </div>
                                    <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                                        Upcoming
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Account Quick Actions */}
                        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 lg:col-span-5">
                            <div>
                                <h3 className="text-base font-bold text-[#1c1548]">
                                    Account &amp; Quick Actions
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Keep your delegate account details up to
                                    date.
                                </p>

                                <div className="mt-5 space-y-2.5">
                                    <Link
                                        href={route('id-card')}
                                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 transition hover:border-[#5b2d86]/40 hover:text-[#5b2d86]"
                                    >
                                        <span>View Delegate ID Card</span>
                                        <span className="text-slate-400">→</span>
                                    </Link>

                                    <Link
                                        href={route('profile.edit')}
                                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 transition hover:border-[#5b2d86]/40 hover:text-[#5b2d86]"
                                    >
                                        <span>Update Profile Information</span>
                                        <span className="text-slate-400">→</span>
                                    </Link>

                                    <Link
                                        href={route('profile.edit')}
                                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 transition hover:border-[#5b2d86]/40 hover:text-[#5b2d86]"
                                    >
                                        <span>Change Account Password</span>
                                        <span className="text-slate-400">→</span>
                                    </Link>
                                </div>
                            </div>

                            <div className="mt-6 border-t border-slate-200 pt-4">
                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                                >
                                    Sign Out of Attendee Portal
                                </Link>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
