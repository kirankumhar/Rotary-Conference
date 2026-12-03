import JaipurScene from '@/Components/JaipurScene';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Login({ status, canResetPassword }) {
    const params =
        typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search)
            : null;
    const initialMode = params?.get('mode') === 'password' ? 'password' : 'otp';
    const initialEmail = params?.get('email') || '';

    const [loginMode, setLoginMode] = useState(initialMode);
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            email: initialEmail,
            password: '',
            remember: false,
        });

    const submitOtp = (e) => {
        e.preventDefault();

        post(route('login.otp.send'));
    };

    const submitPassword = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const switchMode = (mode) => {
        clearErrors();
        setLoginMode(mode);
    };

    return (
        <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-[#2a1650] px-4 py-6 text-white sm:px-6 lg:px-8">
            <Head title="Log in" />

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
                    href={route('home')}
                    className="glass-gradient-btn group relative inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-medium text-white shadow-[0_8px_24px_rgba(18,7,48,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/25 hover:shadow-[0_12px_30px_rgba(255,216,107,0.32)]"
                >
                    <span className="text-white/85">New delegate?</span>
                    <span className="font-semibold text-[#ffd86b]">
                        Register{' '}
                        <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                            →
                        </span>
                    </span>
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
                        {/* Left Editorial Panel */}
                        <div className="hidden flex-col justify-between rounded-[22px] border border-white/15 bg-[#1b0d3e]/55 p-8 md:col-span-5 md:flex">
                            <div>
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#ffd86b]">
                                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#9af0d0]" />
                                    DELEGATE SIGN IN
                                </div>

                                <h2 className="mt-5 text-[28px] font-bold leading-tight tracking-tight text-white">
                                    Welcome Back to the Conference
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed text-white/75">
                                    Sign in quickly with a one-time email code
                                    or use your account password.
                                </p>
                            </div>

                            <div className="mt-8 space-y-3">
                                <div
                                    className={`flex items-start gap-3 rounded-2xl border p-3.5 transition ${
                                        loginMode === 'otp'
                                            ? 'border-[#ffd86b]/40 bg-[#ffd86b]/10'
                                            : 'border-white/15 bg-white/5'
                                    }`}
                                >
                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/15 text-xs font-bold text-[#ffd86b]">
                                        1
                                    </span>
                                    <div>
                                        <p className="text-xs font-semibold text-white">
                                            Passwordless OTP Login
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-white/70">
                                            Enter your email to receive a
                                            6-digit login code.
                                        </p>
                                    </div>
                                </div>

                                <div
                                    className={`flex items-start gap-3 rounded-2xl border p-3.5 transition ${
                                        loginMode === 'password'
                                            ? 'border-[#ffd86b]/40 bg-[#ffd86b]/10'
                                            : 'border-white/15 bg-white/5'
                                    }`}
                                >
                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/15 text-xs font-bold text-[#9af0d0]">
                                        2
                                    </span>
                                    <div>
                                        <p className="text-xs font-semibold text-white">
                                            Or Sign In with Password
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-white/70">
                                            Switch anytime using the mode
                                            toggle.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 border-t border-white/15 pt-4 text-[11px] text-white/65">
                                Need to update your profile or registration
                                details? Sign in to access your dashboard.
                            </div>
                        </div>

                        {/* Right Form Panel */}
                        <div className="flex flex-col justify-center rounded-[22px] border border-white/15 bg-white/[0.08] p-6 sm:p-9 md:col-span-7">
                            <div className="mx-auto w-full max-w-[380px]">
                                {/* Segmented Mode Switcher */}
                                <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/15 bg-[#1b0d3e]/50 p-1">
                                    <button
                                        type="button"
                                        onClick={() => switchMode('otp')}
                                        className={`rounded-lg py-2 text-xs font-semibold transition ${
                                            loginMode === 'otp'
                                                ? 'bg-white text-[#2a1650] shadow-sm'
                                                : 'text-white/75 hover:text-white'
                                        }`}
                                    >
                                        Email OTP
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => switchMode('password')}
                                        className={`rounded-lg py-2 text-xs font-semibold transition ${
                                            loginMode === 'password'
                                                ? 'bg-white text-[#2a1650] shadow-sm'
                                                : 'text-white/75 hover:text-white'
                                        }`}
                                    >
                                        Password
                                    </button>
                                </div>

                                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[26px]">
                                    {loginMode === 'otp'
                                        ? 'Sign in with OTP'
                                        : 'Sign in with Password'}
                                </h1>
                                <p className="mt-1 text-xs text-white/75">
                                    {loginMode === 'otp'
                                        ? 'Enter your registered email to continue.'
                                        : 'Enter your email and password to access your account.'}
                                </p>

                                {status && (
                                    <div className="mt-4 rounded-xl border border-emerald-300/35 bg-emerald-400/15 px-3.5 py-2.5 text-xs font-medium text-[#9af0d0]">
                                        {status}
                                    </div>
                                )}

                                {loginMode === 'otp' ? (
                                    <form
                                        onSubmit={submitOtp}
                                        className="mt-6 space-y-4"
                                    >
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
                                                    placeholder="you@example.com"
                                                    autoComplete="username"
                                                    autoFocus
                                                    onChange={(e) => {
                                                        setData(
                                                            'email',
                                                            e.target.value,
                                                        );
                                                        clearErrors('email');
                                                    }}
                                                    className={`h-11 w-full rounded-xl border bg-white/[0.12] pl-10 pr-3.5 text-sm text-white placeholder-white/60 transition focus:border-white focus:bg-white/[0.2] focus:outline-none focus:ring-4 focus:ring-white/15 ${
                                                        errors.email
                                                            ? 'border-[#ffe39a]'
                                                            : 'border-white/25'
                                                    }`}
                                                />
                                            </div>
                                            {errors.email && (
                                                <p className="mt-1.5 text-xs font-medium text-[#ffe39a]">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-white via-[#fff6dc] to-[#ffd86b] text-sm font-bold text-[#2a1650] shadow-[0_14px_30px_rgba(18,7,48,0.4)] transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-progress disabled:opacity-75"
                                        >
                                            <span>
                                                {processing
                                                    ? 'Sending OTP...'
                                                    : 'Continue'}
                                            </span>
                                            <span>→</span>
                                        </button>

                                        <div className="pt-1 text-center">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    switchMode('password')
                                                }
                                                className="text-xs font-semibold text-white/90 underline-offset-4 transition hover:text-[#ffd86b] hover:underline"
                                            >
                                                Login with password
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <form
                                        onSubmit={submitPassword}
                                        className="mt-6 space-y-4"
                                    >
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
                                                    placeholder="you@example.com"
                                                    autoComplete="username"
                                                    autoFocus
                                                    onChange={(e) => {
                                                        setData(
                                                            'email',
                                                            e.target.value,
                                                        );
                                                        clearErrors('email');
                                                    }}
                                                    className={`h-11 w-full rounded-xl border bg-white/[0.12] pl-10 pr-3.5 text-sm text-white placeholder-white/60 transition focus:border-white focus:bg-white/[0.2] focus:outline-none focus:ring-4 focus:ring-white/15 ${
                                                        errors.email
                                                            ? 'border-[#ffe39a]'
                                                            : 'border-white/25'
                                                    }`}
                                                />
                                            </div>
                                            {errors.email && (
                                                <p className="mt-1.5 text-xs font-medium text-[#ffe39a]">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="password"
                                                className="mb-1.5 block text-xs font-medium text-white/90"
                                            >
                                                Password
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
                                                        width="18"
                                                        height="11"
                                                        x="3"
                                                        y="11"
                                                        rx="2"
                                                    />
                                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                                </svg>
                                                <input
                                                    id="password"
                                                    type={
                                                        showPassword
                                                            ? 'text'
                                                            : 'password'
                                                    }
                                                    name="password"
                                                    value={data.password}
                                                    placeholder="Enter your password"
                                                    autoComplete="current-password"
                                                    onChange={(e) => {
                                                        setData(
                                                            'password',
                                                            e.target.value,
                                                        );
                                                        clearErrors('password');
                                                    }}
                                                    className={`h-11 w-full rounded-xl border bg-white/[0.12] pl-10 pr-14 text-sm text-white placeholder-white/60 transition focus:border-white focus:bg-white/[0.2] focus:outline-none focus:ring-4 focus:ring-white/15 ${
                                                        errors.password
                                                            ? 'border-[#ffe39a]'
                                                            : 'border-white/25'
                                                    }`}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowPassword(
                                                            !showPassword,
                                                        )
                                                    }
                                                    aria-pressed={showPassword}
                                                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-[11px] font-semibold text-white/90 transition hover:bg-white/15"
                                                >
                                                    {showPassword
                                                        ? 'Hide'
                                                        : 'Show'}
                                                </button>
                                            </div>
                                            {errors.password && (
                                                <p className="mt-1.5 text-xs font-medium text-[#ffe39a]">
                                                    {errors.password}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between gap-3 text-xs">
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

                                            {canResetPassword && (
                                                <Link
                                                    href={route(
                                                        'password.request',
                                                    )}
                                                    className="text-white/85 transition hover:text-[#ffd86b] hover:underline hover:underline-offset-4"
                                                >
                                                    Forgot password?
                                                </Link>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-white via-[#fff6dc] to-[#ffd86b] text-sm font-bold text-[#2a1650] shadow-[0_14px_30px_rgba(18,7,48,0.4)] transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-progress disabled:opacity-75"
                                        >
                                            <span>
                                                {processing
                                                    ? 'Signing in...'
                                                    : 'Login'}
                                            </span>
                                            <span>→</span>
                                        </button>

                                        <div className="pt-1 text-center">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    switchMode('otp')
                                                }
                                                className="text-xs font-semibold text-white/90 underline-offset-4 transition hover:text-[#ffd86b] hover:underline"
                                            >
                                                Login with OTP instead
                                            </button>
                                        </div>
                                    </form>
                                )}

                                <p className="mt-6 border-t border-white/15 pt-4 text-center text-xs text-white/80">
                                    Don&apos;t have an account?{' '}
                                    <Link
                                        href={route('home')}
                                        className="font-bold text-[#ffd86b] hover:underline hover:underline-offset-4"
                                    >
                                        Register
                                    </Link>
                                </p>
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
