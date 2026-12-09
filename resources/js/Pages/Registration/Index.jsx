import DelegateHubLayout from '@/Layouts/DelegateHubLayout';
import { formatInrAmount } from '@/Utils/cloud9Validation';
import { Head, router, usePage } from '@inertiajs/react';
import StepAccompanying from './Steps/StepAccompanying';
import StepPersonalDetails from './Steps/StepPersonalDetails';
import StepPricing from './Steps/StepPricing';
import StepSelectHotel from './Steps/StepSelectHotel';

const STEPS = [
    { id: 1, title: 'Personal Details' },
    { id: 2, title: 'Accompanying' },
    { id: 3, title: 'Pricing' },
    { id: 4, title: 'Select Hotel' },
];

export default function RegistrationIndex({
    registration,
    cloud9,
    activeStep,
    status,
}) {
    const { auth } = usePage().props;
    const user = auth.user;

    const goToStep = (step) => {
        if (step > registration.current_step) return;
        router.get(
            route('registration.index', { step }),
            {},
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Conference Registration · Cloud 9" />

            <DelegateHubLayout
                active="registration"
                title="Cloud 9 Registration"
                subtitle="Rotary District Conference 2028 · 7–9 Jan 2028 · Birla Auditorium, Jaipur"
                registrationStep={Math.min(4, registration.current_step)}
                isConfirmed={registration.status !== 'draft'}
                headerActions={
                    <span className="rounded-full border border-[#f2bd48]/40 bg-[#f2bd48]/15 px-3.5 py-1.5 text-xs font-bold text-[#f2bd48]">
                        Total: {formatInrAmount(registration.total_amount)}
                    </span>
                }
            >
                {({ isLight }) => (
                    <>
                        {status && (
                            <div
                                className={`rounded-[16px] border px-4 py-3 text-xs font-semibold backdrop-blur-xl ${
                                    isLight
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                        : 'border-[#34d399]/35 bg-[#34d399]/15 text-[#34d399]'
                                }`}
                            >
                                {status}
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                            {/* 4-Step Sidebar */}
                            <div className="lg:col-span-3">
                                <div
                                    className={`grid grid-cols-2 gap-2 rounded-[20px] border p-3 backdrop-blur-xl sm:grid-cols-4 lg:grid-cols-1 ${
                                        isLight
                                            ? 'border-slate-200/90 bg-white/80 shadow-[0_8px_32px_rgba(15,23,42,0.06)]'
                                            : 'border-white/15 bg-white/[0.075] shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)]'
                                    }`}
                                >
                                    {STEPS.map((step) => {
                                        const unlocked = step.id <= registration.current_step;
                                        const active = step.id === activeStep;
                                        const completed =
                                            step.id < registration.current_step ||
                                            (step.id === 4 &&
                                                registration.current_step >= 4 &&
                                                registration.registration_type !== null);

                                        return (
                                            <button
                                                key={step.id}
                                                type="button"
                                                disabled={!unlocked}
                                                onClick={() => goToStep(step.id)}
                                                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                                                    active
                                                        ? isLight
                                                            ? 'border-[#3b5bff]/40 bg-[#3b5bff]/10 text-slate-900 shadow-sm'
                                                            : 'border-[#f2bd48]/60 bg-[#f2bd48]/[0.18] text-white shadow-sm'
                                                        : unlocked
                                                          ? isLight
                                                              ? 'border-slate-200 bg-white text-slate-700 hover:border-[#3b5bff]/40'
                                                              : 'border-white/10 bg-white/[0.05] text-[#dee6ff]/85 hover:border-white/25 hover:bg-white/[0.1] hover:text-white'
                                                          : isLight
                                                            ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
                                                            : 'cursor-not-allowed border-transparent bg-white/[0.02] text-[#dee6ff]/35'
                                                }`}
                                            >
                                                <span
                                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                                                        active
                                                            ? isLight
                                                                ? 'bg-[#3b5bff] text-white'
                                                                : 'bg-[#f2bd48] text-[#081230]'
                                                            : completed
                                                              ? 'bg-[#34d399] text-[#042f22]'
                                                              : isLight
                                                                ? 'bg-slate-200 text-slate-600'
                                                                : 'bg-white/10 text-white/70'
                                                    }`}
                                                >
                                                    {completed && !active ? '✓' : step.id}
                                                </span>
                                                <span className="truncate">{step.title}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Active Step Form */}
                            <div
                                className={`rounded-[20px] border bg-white p-5 text-slate-900 sm:p-7 lg:col-span-9 ${
                                    isLight
                                        ? 'border-slate-200/90 shadow-[0_8px_32px_rgba(15,23,42,0.06)]'
                                        : 'border-white/15 shadow-[0_16px_44px_rgba(2,6,23,0.45)]'
                                }`}
                            >
                                {activeStep === 1 && (
                                    <StepPersonalDetails registration={registration} user={user} />
                                )}
                                {activeStep === 2 && (
                                    <StepAccompanying
                                        registration={registration}
                                        user={user}
                                        onGoToStep={goToStep}
                                    />
                                )}
                                {activeStep === 3 && (
                                    <StepPricing
                                        registration={registration}
                                        cloud9={cloud9}
                                        onGoToStep={goToStep}
                                    />
                                )}
                                {activeStep === 4 && (
                                    <StepSelectHotel
                                        registration={registration}
                                        cloud9={cloud9}
                                        onGoToStep={goToStep}
                                    />
                                )}
                            </div>
                        </div>
                    </>
                )}
            </DelegateHubLayout>
        </>
    );
}
