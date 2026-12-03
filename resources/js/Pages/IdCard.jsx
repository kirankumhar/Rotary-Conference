import DelegateBadgeCard from '@/Components/DelegateBadgeCard';
import UserSidebar from '@/Components/UserSidebar';
import { Head, Link, usePage } from '@inertiajs/react';

export default function IdCard({ registration = null }) {
    const { auth } = usePage().props;
    const user = auth.user;

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1c1548] via-[#5b2d86] to-[#d4627f] p-3 sm:p-6 lg:p-10">
            <Head title="Delegate ID Card" />

            <div className="relative mx-auto flex max-w-[1200px] flex-col overflow-visible rounded-[28px] bg-white shadow-[0_30px_80px_rgba(25,8,60,0.42)] lg:flex-row">
                {/* Floating Purple Pill Sidebar */}
                <UserSidebar active="id-card" />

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
