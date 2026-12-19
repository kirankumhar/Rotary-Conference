import DelegateHubLayout from '@/Layouts/DelegateHubLayout';
import UpdatePasswordForm from '@/Pages/Profile/Partials/UpdatePasswordForm';
import { Head, Link } from '@inertiajs/react';

export default function ChangePassword({
    passwordExpired = false,
    daysSinceChange = 0,
    expiryDays = 90,
}) {
    return (
        <>
            <Head title="Change Password" />

            <DelegateHubLayout
                active="profile"
                title="Change Password"
                subtitle={`Keep your account secure by updating your password every ${expiryDays} days.`}
            >
                {({ isLight }) => {
                    const cardClass = isLight
                        ? 'rounded-[20px] border border-slate-200/90 bg-white/85 shadow-[0_8px_32px_rgba(15,23,42,0.06)] backdrop-blur-xl'
                        : 'rounded-[20px] border border-white/15 bg-white/[0.075] shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl';

                    return (
                        <div className="space-y-5">
                            {passwordExpired && (
                                <div
                                    role="alert"
                                    className={`flex items-start gap-3.5 rounded-[20px] border p-4 sm:p-5 ${
                                        isLight
                                            ? 'border-amber-300/90 bg-amber-50 text-amber-900'
                                            : 'border-amber-400/40 bg-amber-500/15 text-amber-100'
                                    }`}
                                >
                                    <svg
                                        className={`mt-0.5 h-5 w-5 shrink-0 ${
                                            isLight
                                                ? 'text-amber-600'
                                                : 'text-amber-300'
                                        }`}
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                                        />
                                    </svg>
                                    <div className="text-sm">
                                        <p className="font-bold">
                                            Password Change Reminder ({expiryDays}{' '}
                                            Days Policy)
                                        </p>
                                        <p
                                            className={`mt-1 text-xs leading-relaxed ${
                                                isLight
                                                    ? 'text-amber-800'
                                                    : 'text-amber-100/85'
                                            }`}
                                        >
                                            It has been{' '}
                                            <strong>
                                                {daysSinceChange} days
                                            </strong>{' '}
                                            since you last updated your
                                            password. For your account security,
                                            please set a new password below to
                                            continue accessing your dashboard.
                                        </p>
                                    </div>
                                </div>
                            )}

                            <section className={`${cardClass} p-6 sm:p-8`}>
                                <UpdatePasswordForm className="max-w-xl" />

                                {!passwordExpired && (
                                    <div className="mt-6 border-t border-slate-200/60 pt-4 dark:border-white/10">
                                        <Link
                                            href={route('dashboard')}
                                            className={`text-xs font-semibold hover:underline ${
                                                isLight
                                                    ? 'text-indigo-600'
                                                    : 'text-[#f2bd48]'
                                            }`}
                                        >
                                            ← Back to Dashboard
                                        </Link>
                                    </div>
                                )}
                            </section>
                        </div>
                    );
                }}
            </DelegateHubLayout>
        </>
    );
}
