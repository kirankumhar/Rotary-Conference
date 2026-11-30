import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Dashboard() {
    const { auth } = usePage().props;
    const user = auth.user;
    const isVerified = Boolean(user?.email_verified_at);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Attendee Dashboard
                        </h2>
                        <p className="text-xs text-gray-500">
                            Rotary Conference Participant Portal
                        </p>
                    </div>
                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                            isVerified
                                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
                                : 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20'
                        }`}
                    >
                        <span
                            className={`h-1.5 w-1.5 rounded-full ${
                                isVerified ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                        />
                        {isVerified ? 'Email Verified' : 'Verification Pending'}
                    </span>
                </div>
            }
        >
            <Head title="Attendee Dashboard" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    {/* Welcome Banner */}
                    <div
                        className="overflow-hidden rounded-2xl border border-[#111111]/10 p-6 shadow-sm sm:p-8"
                        style={{
                            background:
                                'radial-gradient(circle at 15% 20%, #f7efe8 0%, #f4dec7 55%, #f1be8a 100%)',
                        }}
                    >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#6b5e51]">
                                    Welcome to Rotary Conference
                                </p>
                                <h1 className="mt-1 text-2xl font-semibold text-[#111111] sm:text-3xl">
                                    Hello, {user.name}
                                </h1>
                                <p className="mt-1.5 text-sm text-[#5e5246]">
                                    Your basic attendee account is active. You
                                    can review your profile or wait for the
                                    conference detail form to open.
                                </p>
                            </div>

                            <Link
                                href={route('profile.edit')}
                                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#0b0a09] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#1e1c1a]"
                            >
                                Manage Profile
                            </Link>
                        </div>
                    </div>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                Registered Email
                            </p>
                            <p className="mt-2 truncate text-base font-semibold text-gray-900">
                                {user.email}
                            </p>
                            <p className="mt-1 text-xs text-emerald-600">
                                {isVerified
                                    ? 'Verified via OTP'
                                    : 'Pending verification'}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                Country
                            </p>
                            <p className="mt-2 text-base font-semibold text-gray-900">
                                {user.country || 'Not specified'}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                Delegate region
                            </p>
                        </div>

                        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                Registration Progress
                            </p>
                            <p className="mt-2 text-base font-semibold text-amber-700">
                                Basic Details Completed
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                Conference details step coming next
                            </p>
                        </div>
                    </div>

                    {/* Onboarding Checklist */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h3 className="text-base font-semibold text-gray-900">
                            Registration Checklist
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Track your Rotary Conference registration progress.
                        </p>

                        <div className="mt-5 space-y-3">
                            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-semibold text-white">
                                        ✓
                                    </span>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            Basic Account &amp; Email OTP
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Country, full name, and verified
                                            email saved.
                                        </p>
                                    </div>
                                </div>
                                <span className="text-xs font-semibold text-emerald-700">
                                    Completed
                                </span>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-300 text-xs font-semibold text-gray-700">
                                        2
                                    </span>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            Conference &amp; Club Details
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Rotary club, district, category, and
                                            companion information.
                                        </p>
                                    </div>
                                </div>
                                <span className="text-xs font-medium text-gray-500">
                                    Upcoming
                                </span>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-300 text-xs font-semibold text-gray-700">
                                        3
                                    </span>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            Confirmation &amp; Attendee Pass
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Downloadable pass once conference
                                            details are submitted.
                                        </p>
                                    </div>
                                </div>
                                <span className="text-xs font-medium text-gray-500">
                                    Upcoming
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
