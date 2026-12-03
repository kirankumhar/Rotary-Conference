import JaipurScene from '@/Components/JaipurScene';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function LoginOtp({ email, status }) {
    const [resendSeconds, setResendSeconds] = useState(30);
    const [resending, setResending] = useState(false);

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        email: email || '',
        otp: '',
        remember: false,
    });

    useEffect(() => {
        if (resendSeconds <= 0) return;

        const timer = setInterval(() => {
            setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, [resendSeconds]);

    const submit = (e) => {
        e.preventDefault();

        post(route('login.otp.verify'));
    };

    const handleResend = () => {
        setResending(true);
        router.post(
            route('login.otp.send'),
            { email: data.email },
            {
                preserveScroll: true,
                onSuccess: () => setResendSeconds(30),
                onFinish: () => setResending(false),
            },
        );
    };

    return (
        <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-[#2a1650] px-4 py-6 text-white sm:px-6 lg:px-8">
            <Head title="Verify Login OTP" />

            <JaipurScene />

            {/* Top Floating Header */}
            <header className="relative z-10 mx-auto flex w-full max-w-[960px] items-center justify-between pb-5">
                <Link href={route('home')} className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-lg backdrop-blur-md">
                        <svg
                            className="h-5 w-5 text-[#ffd86b]"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.636 5.636l2.121 2.121m8.486 8.486 2.121 2.121M5.636 18.364l2.121-2.121m8.486-8.486 2.121-2.121" />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-sm font-bold tracking-tight text-white">
                            Rotary Conference
                        </p>
                        <p className="text-[11px] text-white/75">
                            Delegate Portal
                        </p>
                    </div>
                </Link>

                <Link
                    href={route('login')}
                    className="glass-gradient-btn group relative inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(18,7,48,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/25 hover:shadow-[0_12px_30px_rgba(255,216,107,0.32)]"
                >
                    <span className="inline-block text-[#ffd86b] transition-transform duration-300 group-hover:-translate-x-1">
                        ←
                    </span>
                    <span>Back to Login</span>
                </Link>
            </header>

            {/* Main Split Glass Card */}
            <main className="relative z-10 mx-auto my-auto w-full max-w-[960px]">
                <div
                    className="overflow-hidden rounded-[28px] border border-white/30 p-3 shadow-[0_32px_90px_rgba(18,7,48,0.65)]"
                    style={{
                        background:
                            'linear-gradient(145deg, rgba(255,255,255,0.16), rgba(255,255,255,0.05)), rgba(28,12,64,0.42)',
                        backdropFilter: 'blur(22px) saturate(150%)',
                        WebkitBackdropFilter: 'blur(22px) saturate(150%)',
                    }}
                >
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                        {/* Left Info Panel */}
                        <div className="hidden flex-col justify-between rounded-[22px] border border-white/15 bg-[#1b0d3e]/55 p-8 md:col-span-5 md:flex">
                            <div>
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#ffd86b]">
                                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#9af0d0]" />
                                    STEP 2 OF 2
                                </div>

                                <h2 className="mt-5 text-[28px] font-bold leading-tight tracking-tight text-white">
                                    Check Your Email Inbox
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed text-white/75">
                                    We sent a 6-digit verification code to your
                                    email. It expires in 10 minutes.
                                </p>
                            </div>

                            <div className="mt-8 space-y-3">
                                <div className="flex items-start gap-3 rounded-2xl border border-emerald-300/40 bg-emerald-400/10 p-3.5">
                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-400 text-xs font-bold text-[#1b0d3e]">
                                        ✓
                                    </span>
                                    <div>
                                        <p className="text-xs font-semibold text-white">
                                            Email Confirmed
                                        </p>
                                        <p className="mt-0.5 truncate text-[11px] text-white/75">
                                            {data.email}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 rounded-2xl border border-[#ffd86b]/40 bg-[#ffd86b]/10 p-3.5">
                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/15 text-xs font-bold text-[#ffd86b]">
                                        2
                                    </span>
                                    <div>
                                        <p className="text-xs font-semibold text-white">
                                            Enter 6-Digit OTP
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-white/70">
                                            Verify to access your attendee
                                            dashboard.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 border-t border-white/15 pt-4 text-[11px] text-white/65">
                                Prefer using your password? Click &ldquo;Login
                                with password&rdquo; anytime.
                            </div>
                        </div>

                        {/* Right OTP Verification Panel */}
                        <div className="flex flex-col justify-center rounded-[22px] border border-white/15 bg-white/[0.08] p-6 sm:p-9 md:col-span-7">
                            <div className="mx-auto w-full max-w-[380px]">
                                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[26px]">
                                    Verify Login OTP
                                </h1>
                                <p className="mt-1 text-xs text-white/75">
                                    Enter the 6-digit code sent to your email.
                                </p>

                                {status && (
                                    <div className="mt-4 rounded-xl border border-emerald-300/35 bg-emerald-400/15 px-3.5 py-2.5 text-xs font-medium text-[#9af0d0]">
                                        {status}
                                    </div>
                                )}

                                <form
                                    onSubmit={submit}
                                    className="mt-6 space-y-4"
                                >
                                    {/* Email Field */}
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="mb-1.5 block text-xs font-medium text-white/90"
                                        >
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <svg
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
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
                                            <input
                                                id="email"
                                                type="email"
                                                name="email"
                                                value={data.email}
                                                readOnly
                                                className="h-11 w-full cursor-not-allowed rounded-xl border border-white/25 bg-white/[0.08] pl-10 pr-20 text-sm text-white/85 focus:outline-none"
                                            />
                                            <Link
                                                href={route('login')}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#ffd86b] transition hover:bg-white/10"
                                            >
                                                Change
                                            </Link>
                                        </div>
                                        {errors.email && (
                                            <p className="mt-1.5 text-xs font-medium text-[#ffe39a]">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    {/* OTP Field */}
                                    <div>
                                        <label
                                            htmlFor="otp"
                                            className="mb-1.5 block text-xs font-medium text-white/90"
                                        >
                                            OTP Verification Code
                                        </label>
                                        <div className="relative">
                                            <svg
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                            >
                                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                                <path d="m9 12 2 2 4-4" />
                                            </svg>
                                            <input
                                                id="otp"
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={6}
                                                name="otp"
                                                value={data.otp}
                                                placeholder="Enter 6-digit OTP"
                                                autoComplete="one-time-code"
                                                autoFocus
                                                onChange={(e) => {
                                                    setData(
                                                        'otp',
                                                        e.target.value.replace(
                                                            /\D/g,
                                                            '',
                                                        ),
                                                    );
                                                    clearErrors('otp');
                                                }}
                                                className={`h-11 w-full rounded-xl border bg-white/[0.12] pl-10 pr-24 text-sm tracking-[0.2em] text-white placeholder-white/60 placeholder:tracking-normal transition focus:border-white focus:bg-white/[0.2] focus:outline-none focus:ring-4 focus:ring-white/15 ${
                                                    errors.otp
                                                        ? 'border-[#ffe39a]'
                                                        : 'border-white/25'
                                                }`}
                                            />
                                            <button
                                                type="button"
                                                onClick={handleResend}
                                                disabled={
                                                    resending ||
                                                    resendSeconds > 0
                                                }
                                                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-55"
                                            >
                                                {resending
                                                    ? 'Sending...'
                                                    : resendSeconds > 0
                                                      ? `${resendSeconds}s`
                                                      : 'Resend'}
                                            </button>
                                        </div>
                                        {errors.otp && (
                                            <p className="mt-1.5 text-xs font-medium text-[#ffe39a]">
                                                {errors.otp}
                                            </p>
                                        )}
                                    </div>

                                    {/* Remember me */}
                                    <div className="flex items-center justify-between text-xs">
                                        <label className="flex cursor-pointer items-center gap-2">
                                            <input
                                                type="checkbox"
                                                name="remember"
                                                checked={data.remember}
                                                onChange={(e) =>
                                                    setData(
                                                        'remember',
                                                        e.target.checked,
                                                    )
                                                }
                                                className="h-3.5 w-3.5 rounded border-white/50 bg-white/10 accent-[#ffd86b] focus:ring-white"
                                            />
                                            <span className="text-white/85">
                                                Remember me
                                            </span>
                                        </label>
                                    </div>

                                    {/* Verify & Login Button */}
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-white via-[#fff6dc] to-[#ffd86b] text-sm font-bold text-[#2a1650] shadow-[0_14px_30px_rgba(18,7,48,0.4)] transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-progress disabled:opacity-75"
                                    >
                                        <span>
                                            {processing
                                                ? 'Verifying...'
                                                : 'Verify & Login'}
                                        </span>
                                        <span>→</span>
                                    </button>
                                </form>

                                <div className="mt-5 border-t border-white/15 pt-4 text-center">
                                    <Link
                                        href={route('login', {
                                            mode: 'password',
                                            email: data.email,
                                        })}
                                        className="text-xs font-semibold text-[#ffd86b] underline-offset-4 transition hover:underline"
                                    >
                                        Login with password
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="relative z-10 mx-auto w-full max-w-[960px] pt-5 text-center text-[11px] text-white/65">
                Rotary Conference Delegate Portal
            </footer>
        </div>
    );
}
