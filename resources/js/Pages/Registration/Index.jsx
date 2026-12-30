import DelegateHubLayout from '@/Layouts/DelegateHubLayout';
import { Head, router, usePage } from '@inertiajs/react';
import RegistrationSummary from './RegistrationSummary';
import StepAccompanying from './Steps/StepAccompanying';
import StepPayment from './Steps/StepPayment';
import StepPersonalDetails from './Steps/StepPersonalDetails';
import StepPricing from './Steps/StepPricing';
import StepSelectHotel from './Steps/StepSelectHotel';

const STEPS = [
    { id: 1, title: 'Personal Details' },
    { id: 2, title: 'Accompanying' },
    { id: 3, title: 'Pricing' },
    { id: 4, title: 'Select Hotel' },
    { id: 5, title: 'Payment' },
];

export default function RegistrationIndex({
    registration,
    cloud9,
    activeStep,
    status,
}) {
    const { auth } = usePage().props;
    const user = auth.user;
    const isFinalSubmitted = Boolean(registration?.final_submitted_at);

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
            <Head
                title={
                    isFinalSubmitted
                        ? 'My Registration · Delegate Hub'
                        : 'Cloud 9 Registration · Delegate Hub'
                }
            />

            <DelegateHubLayout
                active="registration"
                title={
                    isFinalSubmitted
                        ? 'My Registration'
                        : 'Cloud 9 Registration'
                }
                subtitle="Rotary District Conference 2028 · 7–9 Jan 2028 · Birla Auditorium, Jaipur"
                registrationStep={Math.min(5, registration.current_step)}
                isConfirmed={registration.status !== 'draft'}
            >
                {({ isLight }) =>
                    isFinalSubmitted ? (
                        <RegistrationSummary
                            registration={registration}
                            user={user}
                            cloud9={cloud9}
                            isLight={isLight}
                        />
                    ) : (
                        <>
                        <div
                            className={`mb-4 flex w-full min-w-0 flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-sm ${
                                isLight
                                    ? 'border-indigo-200/70 bg-indigo-50/70 text-[#1c1548]'
                                    : 'border-white/[0.08] bg-[#0c0c12]/90 text-[#f5f3fa]'
                            }`}
                        >
                            <span>
                                <strong>Step {activeStep} of 5 · Easy Registration:</strong> Your progress is saved automatically when you click Next. You can go back to any previous step anytime.
                            </span>
                        </div>

                        {status && (
                            <div
                                className={`rounded-[16px] border px-4 py-3 text-xs font-semibold backdrop-blur-xl ${
                                    isLight
                                        ? 'border-emerald-200 bg-emerald-50/90 text-emerald-700'
                                        : 'border-[#34d399]/35 bg-[#34d399]/15 text-[#34d399]'
                                }`}
                            >
                                {status}
                            </div>
                        )}

                        {/* Horizontal 5-Step Glassmorphic Stepper */}
                        <ol
                            aria-label="Registration steps"
                            className={`grid w-full min-w-0 grid-cols-5 gap-1.5 rounded-[20px] border p-2 backdrop-blur-xl sm:gap-2.5 sm:p-3.5 ${
                                isLight
                                    ? 'border-white/90 bg-white/65 shadow-[0_10px_40px_rgba(80,60,160,0.12)]'
                                    : 'border-white/[0.08] bg-[#0c0c12]/90 shadow-[0_10px_40px_rgba(0,0,0,0.55)]'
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
                                    <li key={step.id} className="min-w-0 list-none">
                                        <button
                                            type="button"
                                            disabled={!unlocked}
                                            onClick={() => goToStep(step.id)}
                                            className={`flex w-full min-w-0 flex-col items-center gap-1.5 overflow-hidden rounded-[14px] border px-1.5 py-2 text-center text-[10px] font-semibold transition sm:flex-row sm:gap-2.5 sm:px-3 sm:py-2.5 sm:text-left sm:text-[13px] ${
                                                active
                                                    ? isLight
                                                        ? 'border-[#4c46e5] bg-white/90 text-[#14163a] shadow-sm'
                                                        : 'border-[#ec4899]/70 bg-gradient-to-r from-[#a855f7]/20 to-[#ec4899]/15 text-[#f3f1f8] shadow-sm'
                                                    : unlocked
                                                      ? isLight
                                                          ? 'border-transparent text-[#14163a] hover:bg-white/60'
                                                          : 'border-transparent text-[#eef2ff] hover:bg-white/[0.08]'
                                                      : isLight
                                                        ? 'cursor-not-allowed border-transparent text-[#6b6f93]/70'
                                                        : 'cursor-not-allowed border-transparent text-[#a4abd0]/50'
                                            }`}
                                        >
                                            <span
                                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                                    active
                                                        ? isLight
                                                            ? 'bg-[#4c46e5] text-white'
                                                            : 'bg-gradient-to-br from-[#a855f7] to-[#ec4899] text-white'
                                                        : completed
                                                          ? isLight
                                                              ? 'bg-[#059669] text-white'
                                                              : 'bg-[#34d399] text-[#081230]'
                                                          : isLight
                                                            ? 'bg-[#7f7fc8]/15 text-[#6b6f93]'
                                                            : 'bg-white/15 text-[#a4abd0]'
                                                }`}
                                            >
                                                {completed && !active ? '✓' : step.id}
                                            </span>
                                            <span className="w-full min-w-0 truncate sm:w-auto sm:flex-1">
                                                {step.title}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ol>

                        {/* Active Step Glassmorphic Card */}
                        <section
                            className={`w-full min-w-0 rounded-[20px] border p-4 backdrop-blur-xl sm:p-7 ${
                                isLight
                                    ? 'border-white/90 bg-white/80 text-[#14163a] shadow-[0_10px_40px_rgba(80,60,160,0.14)]'
                                    : 'border-white/[0.08] bg-[#0c0c12]/92 text-[#f5f3fa] shadow-[0_10px_40px_rgba(0,0,0,0.55)]'
                            }`}
                        >
                            {activeStep === 1 && (
                                <StepPersonalDetails
                                    registration={registration}
                                    user={user}
                                    isLight={isLight}
                                />
                            )}
                            {activeStep === 2 && (
                                <StepAccompanying
                                    registration={registration}
                                    user={user}
                                    isLight={isLight}
                                    onGoToStep={goToStep}
                                />
                            )}
                            {activeStep === 3 && (
                                <StepPricing
                                    registration={registration}
                                    cloud9={cloud9}
                                    isLight={isLight}
                                    onGoToStep={goToStep}
                                />
                            )}
                            {activeStep === 4 && (
                                <StepSelectHotel
                                    registration={registration}
                                    cloud9={cloud9}
                                    isLight={isLight}
                                    onGoToStep={goToStep}
                                />
                            )}
                            {activeStep === 5 && (
                                <StepPayment
                                    registration={registration}
                                    isLight={isLight}
                                    onGoToStep={goToStep}
                                />
                            )}
                        </section>
                    </>
                )
                }
            </DelegateHubLayout>
        </>
    );
}
