export default function OnboardingHero({
    basicInfoDone,
    otpVerified,
    securityDone,
}) {
    return (
        <div className="flex flex-col justify-between rounded-[22px] bg-gradient-to-br from-[#2d1b69] via-[#6d28d9] to-[#c026d3] p-6 text-white shadow-[0_14px_34px_rgba(109,40,217,0.24)] sm:p-8 lg:col-span-5">
            <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#ffd86b]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#9af0d0]" />
                    DELEGATE ONBOARDING
                </div>

                <h1 className="mt-5 text-2xl font-bold leading-tight tracking-tight text-white sm:text-[32px]">
                    Begin Your Conference Journey
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-white/75">
                    Create your attendee account in under a minute with instant
                    email OTP verification.
                </p>
            </div>

            {/* Live 3-Step Tracker */}
            <div className="mt-7 space-y-3">
                <div
                    className={`flex items-start gap-3.5 rounded-2xl border p-3.5 transition ${
                        basicInfoDone
                            ? 'border-emerald-300/40 bg-emerald-400/10'
                            : 'border-white/15 bg-white/5'
                    }`}
                >
                    <div
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                            basicInfoDone
                                ? 'bg-emerald-400 text-[#1b0d3e]'
                                : 'bg-white/15 text-white'
                        }`}
                    >
                        {basicInfoDone ? '✓' : '1'}
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-white">
                            Basic Profile
                        </p>
                        <p className="mt-0.5 text-[11px] text-white/70">
                            Select your country and enter your full name.
                        </p>
                    </div>
                </div>

                <div
                    className={`flex items-start gap-3.5 rounded-2xl border p-3.5 transition ${
                        otpVerified
                            ? 'border-emerald-300/40 bg-emerald-400/10'
                            : 'border-white/15 bg-white/5'
                    }`}
                >
                    <div
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                            otpVerified
                                ? 'bg-emerald-400 text-[#1b0d3e]'
                                : 'bg-white/15 text-white'
                        }`}
                    >
                        {otpVerified ? '✓' : '2'}
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-white">
                            Email OTP Verification
                        </p>
                        <p className="mt-0.5 text-[11px] text-white/70">
                            {otpVerified
                                ? 'Your email is verified and ready.'
                                : 'Verify your email with a 6-digit code.'}
                        </p>
                    </div>
                </div>

                <div
                    className={`flex items-start gap-3.5 rounded-2xl border p-3.5 transition ${
                        securityDone
                            ? 'border-emerald-300/40 bg-emerald-400/10'
                            : 'border-white/15 bg-white/5'
                    }`}
                >
                    <div
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                            securityDone
                                ? 'bg-emerald-400 text-[#1b0d3e]'
                                : 'bg-white/15 text-white'
                        }`}
                    >
                        {securityDone ? '✓' : '3'}
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-white">
                            Password &amp; Security Check
                        </p>
                        <p className="mt-0.5 text-[11px] text-white/70">
                            Set a strong password and solve the captcha.
                        </p>
                    </div>
                </div>
            </div>

            <div className="mt-7 hidden border-t border-white/15 pt-4 text-[11px] text-white/65 lg:block">
                After registration, log in to complete your conference details
                and download your pass.
            </div>
        </div>
    );
}
