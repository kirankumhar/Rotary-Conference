import DelegateBadgeCard from '@/Components/DelegateBadgeCard';
import DelegateHubLayout from '@/Layouts/DelegateHubLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function IdCard({ registration = null }) {
    const { auth } = usePage().props;
    const user = auth.user;

    const currentStep = registration?.current_step ?? 1;
    const isConfirmed =
        registration?.status === 'confirmed' ||
        registration?.status === 'submitted';

    return (
        <>
            <Head title="Delegate ID Card" />

            <DelegateHubLayout
                active="id-card"
                title="Delegate ID Card"
                subtitle="Preview, flip, or print your official Rotary Conference lanyard pass."
                registrationStep={currentStep}
                isConfirmed={isConfirmed}
                headerActions={
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-4 py-2 text-xs font-bold text-[#081230] shadow-[0_6px_20px_rgba(242,189,72,0.3)] transition hover:brightness-105"
                    >
                        Print ID Card
                    </button>
                }
            >
                {({ isLight }) => {
                    const cardClass = isLight
                        ? 'rounded-[20px] border border-slate-200/90 bg-white/85 p-6 shadow-[0_8px_32px_rgba(15,23,42,0.06)] backdrop-blur-xl'
                        : 'rounded-[20px] border border-white/15 bg-white/[0.075] p-6 shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl';

                    return (
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                            <div className={`${cardClass} lg:col-span-6`}>
                                <DelegateBadgeCard
                                    user={user}
                                    registration={registration}
                                />
                            </div>

                            <div
                                className={`flex flex-col justify-between ${cardClass} lg:col-span-6`}
                            >
                                <div>
                                    <span
                                        className={`inline-block rounded-full border px-3 py-1 text-[11px] font-bold ${
                                            isLight
                                                ? 'border-teal-200 bg-teal-50 text-teal-700'
                                                : 'border-[#2dd4bf]/35 bg-[#2dd4bf]/15 text-[#2dd4bf]'
                                        }`}
                                    >
                                        Digital Badge
                                    </span>
                                    <h2
                                        className={`mt-3 text-lg font-bold ${
                                            isLight
                                                ? 'text-slate-900'
                                                : 'text-white'
                                        }`}
                                    >
                                        Pass Details
                                    </h2>
                                    <p
                                        className={`mt-1 text-xs ${
                                            isLight
                                                ? 'text-slate-500'
                                                : 'text-[#dee6ff]/65'
                                        }`}
                                    >
                                        Your ID card automatically syncs with
                                        your profile photo and conference
                                        registration.
                                    </p>

                                    <dl className="mt-5 space-y-3 text-xs">
                                        <div
                                            className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                                                isLight
                                                    ? 'border-slate-200 bg-slate-50'
                                                    : 'border-white/10 bg-white/[0.05]'
                                            }`}
                                        >
                                            <dt
                                                className={
                                                    isLight
                                                        ? 'text-slate-500'
                                                        : 'text-[#dee6ff]/65'
                                                }
                                            >
                                                Badge Name
                                            </dt>
                                            <dd
                                                className={`font-semibold ${
                                                    isLight
                                                        ? 'text-slate-900'
                                                        : 'text-white'
                                                }`}
                                            >
                                                {registration?.call_name ||
                                                    user?.name}
                                            </dd>
                                        </div>
                                        <div
                                            className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                                                isLight
                                                    ? 'border-slate-200 bg-slate-50'
                                                    : 'border-white/10 bg-white/[0.05]'
                                            }`}
                                        >
                                            <dt
                                                className={
                                                    isLight
                                                        ? 'text-slate-500'
                                                        : 'text-[#dee6ff]/65'
                                                }
                                            >
                                                Pass Code
                                            </dt>
                                            <dd
                                                className={`font-mono font-bold ${
                                                    isLight
                                                        ? 'text-[#3b5bff]'
                                                        : 'text-[#f2bd48]'
                                                }`}
                                            >
                                                {registration?.registration_code ||
                                                    `RC-2027-${String(user?.id || 1).padStart(4, '0')}`}
                                            </dd>
                                        </div>
                                        <div
                                            className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                                                isLight
                                                    ? 'border-slate-200 bg-slate-50'
                                                    : 'border-white/10 bg-white/[0.05]'
                                            }`}
                                        >
                                            <dt
                                                className={
                                                    isLight
                                                        ? 'text-slate-500'
                                                        : 'text-[#dee6ff]/65'
                                                }
                                            >
                                                Registration Status
                                            </dt>
                                            <dd
                                                className={`font-semibold capitalize ${
                                                    isLight
                                                        ? 'text-emerald-700'
                                                        : 'text-[#34d399]'
                                                }`}
                                            >
                                                {registration?.status ||
                                                    'Not Started'}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>

                                <div className="mt-6 flex flex-wrap gap-2.5">
                                    <Link
                                        href={route('profile.edit')}
                                        className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                                            isLight
                                                ? 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                                                : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
                                        }`}
                                    >
                                        Update Photo &amp; Name
                                    </Link>
                                    <Link
                                        href={route('registration.index')}
                                        className="rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-4 py-2.5 text-xs font-bold text-[#081230] shadow-[0_6px_20px_rgba(242,189,72,0.3)] transition hover:brightness-105"
                                    >
                                        Complete Registration →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    );
                }}
            </DelegateHubLayout>
        </>
    );
}
