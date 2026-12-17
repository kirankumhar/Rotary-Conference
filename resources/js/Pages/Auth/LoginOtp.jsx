import GlowButton from '@/Components/GlowButton';
import JaipurScene from '@/Components/JaipurScene';
import TechnologyPartner from '@/Components/TechnologyPartner';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

export default function LoginOtp({ email, status }) {
    const [resendSeconds, setResendSeconds] = useState(30);
    const [resending, setResending] = useState(false);
    const [focusedIndex, setFocusedIndex] = useState(0);
    const otpRefs = useRef([]);
    const lastSubmittedOtpRef = useRef('');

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
        lastSubmittedOtpRef.current = data.otp;
        post(route('login.otp.verify'));
    };

    useEffect(() => {
        if (data.otp.length < 6) {
            lastSubmittedOtpRef.current = '';
            return;
        }

        if (
            /^\d{6}$/.test(data.otp) &&
            !processing &&
            !errors.otp &&
            lastSubmittedOtpRef.current !== data.otp
        ) {
            lastSubmittedOtpRef.current = data.otp;
            post(route('login.otp.verify'));
        }
    }, [data.otp, processing, errors.otp]);

    const handleResend = () => {
        setResending(true);
        router.post(
            route('login.otp.send'),
            { email: data.email },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setResendSeconds(30);
                    lastSubmittedOtpRef.current = '';
                    setData('otp', '');
                    clearErrors('otp');
                    otpRefs.current[0]?.focus();
                },
                onFinish: () => setResending(false),
            },
        );
    };

    const otpDigits = Array.from({ length: 6 }, (_, i) => data.otp[i] || '');

    const updateOtpAt = (index, rawValue) => {
        const cleaned = rawValue.replace(/\D/g, '');
        if (!cleaned) {
            const next = [...otpDigits];
            next[index] = '';
            setData('otp', next.join(''));
            clearErrors('otp');
            return;
        }

        const next = [...otpDigits];
        if (cleaned.length > 1) {
            const start = cleaned.length >= 6 ? 0 : index;
            for (let i = 0; i < cleaned.length && start + i < 6; i++) {
                next[start + i] = cleaned[i];
            }
            setData('otp', next.join(''));
            clearErrors('otp');
            const nextFocus = Math.min(start + cleaned.length, 5);
            otpRefs.current[nextFocus]?.focus();
            return;
        }

        next[index] = cleaned;
        setData('otp', next.join(''));
        clearErrors('otp');
        if (index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace') {
            if (otpDigits[index]) {
                const next = [...otpDigits];
                next[index] = '';
                setData('otp', next.join(''));
                clearErrors('otp');
                e.preventDefault();
            } else if (index > 0) {
                const next = [...otpDigits];
                next[index - 1] = '';
                setData('otp', next.join(''));
                clearErrors('otp');
                otpRefs.current[index - 1]?.focus();
                e.preventDefault();
            }
        } else if (e.key === 'ArrowLeft' && index > 0) {
            e.preventDefault();
            otpRefs.current[index - 1]?.focus();
        } else if (e.key === 'ArrowRight' && index < 5) {
            e.preventDefault();
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpPaste = (index, e) => {
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
        if (!pasted) return;
        e.preventDefault();
        updateOtpAt(index, pasted.slice(0, 6));
    };

    return (
        <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br from-[#e2e8ff] via-[#f4e8ff] to-[#fde4ee] px-4 py-6 text-[#251e45] sm:px-6 lg:px-8">
            <Head title="Verify Login OTP" />

            {/* Ambient pastel orbs matching Dashboard */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#c4b5fd]/50 blur-[100px]" />
                <div className="absolute -bottom-24 -right-24 h-[440px] w-[440px] rounded-full bg-[#fbcfe8]/60 blur-[100px]" />
                <div className="absolute right-[18%] top-[15%] h-[360px] w-[360px] rounded-full bg-[#fed7aa]/40 blur-[100px]" />
            </div>

            {/* Top Floating Header */}
            <header className="relative z-10 mx-auto flex w-full max-w-[960px] items-center justify-between pb-5">
                <Link href={route('home')} className="flex items-center gap-3">
                    <div className="flex h-14 items-center justify-center rounded-2xl border border-white/90 bg-white px-3 py-1.5 shadow-[0_10px_28px_rgba(124,58,237,0.12)]">
                        <img
                            src="/images/Cloud%209%20Logo.png"
                            alt="Cloud 9 Logo"
                            className="h-11 w-auto object-contain"
                        />
                    </div>
                    <div>
                        <p className="text-sm font-bold tracking-tight text-[#251e45]">
                            Rotary Conference
                        </p>
                        <p className="text-[11px] font-medium text-[#6c648f]">
                            Delegate Portal
                        </p>
                    </div>
                </Link>

                <Link
                    href={route('login')}
                    className="group relative inline-flex items-center gap-1.5 rounded-full border border-white/95 bg-white/85 px-4 py-2 text-xs font-semibold text-[#4c1d95] shadow-[0_8px_24px_rgba(124,58,237,0.1)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_12px_28px_rgba(124,58,237,0.18)]"
                >
                    <span className="inline-block text-[#9333ea] transition-transform duration-300 group-hover:-translate-x-1">
                        ←
                    </span>
                    <span>Back to Login</span>
                </Link>
            </header>

            {/* Main Split Glass Card */}
            <main className="relative z-10 mx-auto my-auto w-full max-w-[960px]">
                <div className="overflow-hidden rounded-[28px] border border-white/95 bg-white/85 p-3 shadow-[0_24px_64px_rgba(124,58,237,0.14)] backdrop-blur-xl">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                        {/* Left Info Panel */}
                        <div className="hidden flex-col justify-between rounded-[22px] bg-gradient-to-br from-[#2d1b69] via-[#6d28d9] to-[#c026d3] p-8 text-white shadow-[0_14px_34px_rgba(109,40,217,0.24)] md:col-span-5 md:flex">
                            <div>
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#ffd86b]">
                                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#9af0d0]" />
                                    STEP 2 OF 2
                                </div>

                                <h2 className="mt-5 text-[28px] font-bold leading-tight tracking-tight text-white">
                                    Check Your Email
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
                        <div className="flex flex-col justify-center rounded-[22px] bg-white p-6 text-[#251e45] sm:p-9 md:col-span-7">
                            <div className="mx-auto w-full max-w-[380px]">
                                <h1 className="text-2xl font-bold tracking-tight text-[#251e45] sm:text-[26px]">
                                    Verify Login OTP
                                </h1>
                                <p className="mt-1 text-xs text-[#6c648f]">
                                    Enter the 6-digit code sent to your email address.
                                </p>

                                {status && (
                                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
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
                                            className="mb-1.5 block text-xs font-semibold text-[#4c4270]"
                                        >
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <svg
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e84b3]"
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
                                                className="h-11 w-full cursor-not-allowed rounded-xl border border-[#e4dcf7] bg-[#f7f4ff] pl-10 pr-20 text-sm text-[#4c4270] focus:outline-none"
                                            />
                                            <Link
                                                href={route('login')}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#7c3aed] transition hover:bg-purple-100/70"
                                            >
                                                Change
                                            </Link>
                                        </div>
                                        {errors.email && (
                                            <p className="mt-1.5 text-xs font-medium text-rose-600">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    {/* OTP Field - 6 Individual Digit Boxes with Animated Gradient Border */}
                                    <div>
                                        <div className="mb-2 flex items-center justify-between">
                                            <label
                                                htmlFor="otp-0"
                                                className="block text-xs font-semibold text-[#4c4270]"
                                            >
                                                OTP Verification Code
                                            </label>
                                            <button
                                                type="button"
                                                onClick={handleResend}
                                                disabled={
                                                    resending ||
                                                    resendSeconds > 0
                                                }
                                                className="rounded-lg px-2 py-0.5 text-[11px] font-semibold text-[#7c3aed] transition hover:bg-purple-100/70 disabled:cursor-not-allowed disabled:opacity-55"
                                            >
                                                {resending
                                                    ? 'Sending...'
                                                    : resendSeconds > 0
                                                      ? `Resend in ${resendSeconds}s`
                                                      : 'Resend OTP'}
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
                                            {otpDigits.map((digit, index) => {
                                                const isFocused =
                                                    focusedIndex === index;
                                                const isFilled =
                                                    digit !== '';

                                                return (
                                                    <div
                                                        key={index}
                                                        className={`animate-gradient-border rounded-xl p-[2px] transition-all duration-300 ${
                                                            errors.otp
                                                                ? 'bg-gradient-to-r from-[#ffd86b] via-[#ff8a65] to-[#ffe39a] shadow-[0_0_16px_rgba(255,216,107,0.35)]'
                                                                : isFocused
                                                                  ? 'scale-[1.04] bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#f97316] shadow-[0_0_18px_rgba(236,72,153,0.45)]'
                                                                  : isFilled
                                                                    ? 'bg-gradient-to-r from-[#23cdb0] via-[#7c3aed] to-[#ec4899]'
                                                                    : 'bg-gradient-to-r from-[#7c3aed]/70 via-[#ec4899]/70 to-[#f97316]/70'
                                                        }`}
                                                    >
                                                        <input
                                                            ref={(el) => {
                                                                otpRefs.current[
                                                                    index
                                                                ] = el;
                                                            }}
                                                            id={`otp-${index}`}
                                                            type="text"
                                                            inputMode="numeric"
                                                            maxLength={6}
                                                            value={digit}
                                                            autoComplete={
                                                                index === 0
                                                                    ? 'one-time-code'
                                                                    : 'off'
                                                            }
                                                            autoFocus={
                                                                index === 0
                                                            }
                                                            aria-label={`OTP digit ${index + 1}`}
                                                            onFocus={(e) => {
                                                                setFocusedIndex(
                                                                    index,
                                                                );
                                                                e.target.select();
                                                            }}
                                                            onBlur={() =>
                                                                setFocusedIndex(
                                                                    -1,
                                                                )
                                                            }
                                                            onChange={(e) =>
                                                                updateOtpAt(
                                                                    index,
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            onKeyDown={(e) =>
                                                                handleOtpKeyDown(
                                                                    index,
                                                                    e,
                                                                )
                                                            }
                                                            onPaste={(e) =>
                                                                handleOtpPaste(
                                                                    index,
                                                                    e,
                                                                )
                                                            }
                                                            className="h-12 w-full min-w-0 rounded-[10px] bg-white p-0 text-center font-mono text-base font-bold text-[#251e45] caret-[#7c3aed] transition focus:bg-[#faf8ff] focus:outline-none sm:text-lg"
                                                        />
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {errors.otp && (
                                            <p className="mt-1.5 text-xs font-medium text-rose-600">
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
                                                className="h-3.5 w-3.5 rounded border-[#d6cbf2] accent-[#7c3aed] focus:ring-[#7c3aed]"
                                            />
                                            <span className="text-[#4c4270]">
                                                Remember me
                                            </span>
                                        </label>
                                    </div>

                                     {/* Verify & Login Button */}
                                    <GlowButton
                                        loading={processing}
                                        loadingText="Checking OTP..."
                                    >
                                        Verify &amp; Login
                                    </GlowButton>
                                </form>

                                <div className="mt-5 border-t border-[#efe9fb] pt-4 text-center">
                                    <Link
                                        href={route('login', {
                                            mode: 'password',
                                            phone: data.phone,
                                        })}
                                        className="text-xs font-semibold text-[#6d28d9] underline-offset-4 transition hover:text-[#c026d3] hover:underline"
                                    >
                                        Login with password
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="relative z-10 mx-auto flex w-full max-w-[960px] flex-col items-center justify-between gap-2.5 pt-5 text-center text-[11px] text-[#6c648f] sm:flex-row">
                <span>Rotary Conference Delegate Portal</span>
                <TechnologyPartner variant="light" />
            </footer>
        </div>
    );
}
