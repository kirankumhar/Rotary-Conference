import GlowButton from '@/Components/GlowButton';
import JaipurScene from '@/Components/JaipurScene';
import TechnologyPartner from '@/Components/TechnologyPartner';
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
        <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br from-[#e2e8ff] via-[#f4e8ff] to-[#fde4ee] px-4 py-6 text-[#251e45] sm:px-6 lg:px-8">
            <Head title="Log in" />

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

                <div className="flex items-center gap-2.5">
                    <Link
                        href={route('guide')}
                        className="inline-flex items-center gap-2 rounded-full border border-white/95 bg-white/85 px-4 py-2 text-xs font-semibold text-[#4c1d95] shadow-[0_8px_24px_rgba(124,58,237,0.1)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_12px_28px_rgba(124,58,237,0.18)]"
                    >
                        Guide
                    </Link>
                    <Link
                        href={route('register')}
                        className="group relative inline-flex items-center gap-2 rounded-full border border-white/95 bg-white/85 px-4 py-2 text-xs font-medium text-[#6c648f] shadow-[0_8px_24px_rgba(124,58,237,0.1)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_12px_28px_rgba(124,58,237,0.18)]"
                    >
                        <span>New delegate?</span>
                        <span className="font-bold text-[#7c3aed]">
                            Register{' '}
                            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                                →
                            </span>
                        </span>
                    </Link>
                </div>
            </header>

            {/* Main Split Glass Card */}
            <main className="relative z-10 mx-auto my-auto w-full max-w-[960px]">
                <div className="overflow-hidden rounded-[28px] border border-white/95 bg-white/85 p-3 shadow-[0_24px_64px_rgba(124,58,237,0.14)] backdrop-blur-xl">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                        {/* Left Editorial Panel */}
                        <div className="hidden flex-col justify-between rounded-[22px] bg-gradient-to-br from-[#2d1b69] via-[#6d28d9] to-[#c026d3] p-8 text-white shadow-[0_14px_34px_rgba(109,40,217,0.24)] md:col-span-5 md:flex">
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
                        <div className="flex flex-col justify-center rounded-[22px] bg-white p-6 text-[#251e45] sm:p-9 md:col-span-7">
                            <div className="mx-auto w-full max-w-[380px]">
                                {/* Segmented Mode Switcher */}
                                <div className="mb-6 grid grid-cols-2 rounded-xl border border-[#e4dcf7] bg-[#f5f1ff] p-1">
                                    <button
                                        type="button"
                                        onClick={() => switchMode('otp')}
                                        className={`rounded-lg py-2 text-xs font-semibold transition ${
                                            loginMode === 'otp'
                                                ? 'bg-gradient-to-r from-[#6d28d9] to-[#c026d3] text-white shadow-sm'
                                                : 'text-[#6c648f] hover:text-[#251e45]'
                                        }`}
                                    >
                                        Email OTP
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => switchMode('password')}
                                        className={`rounded-lg py-2 text-xs font-semibold transition ${
                                            loginMode === 'password'
                                                ? 'bg-gradient-to-r from-[#6d28d9] to-[#c026d3] text-white shadow-sm'
                                                : 'text-[#6c648f] hover:text-[#251e45]'
                                        }`}
                                    >
                                        Password
                                    </button>
                                </div>

                                <h1 className="text-2xl font-bold tracking-tight text-[#251e45] sm:text-[26px]">
                                    {loginMode === 'otp'
                                        ? 'Sign in with OTP'
                                        : 'Sign in with Password'}
                                </h1>
                                <p className="mt-1 text-xs text-[#6c648f]">
                                    {loginMode === 'otp'
                                        ? 'Enter your registered email to continue.'
                                        : 'Enter your email and password to access your account.'}
                                </p>

                                {status && (
                                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                                        {status}
                                    </div>
                                )}

                                {loginMode === 'otp' ? (
                                    <form
                                        method="post"
                                        onSubmit={submitOtp}
                                        className="mt-6 space-y-4"
                                    >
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
                                                    className={`h-11 w-full rounded-xl border bg-[#faf8ff] pl-10 pr-3.5 text-sm text-[#251e45] placeholder-[#9b93b8] transition focus:border-[#7c3aed] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15 ${
                                                        errors.email
                                                            ? 'border-rose-400'
                                                            : 'border-[#e4dcf7]'
                                                    }`}
                                                />
                                            </div>
                                            {errors.email && (
                                                <p className="mt-1.5 text-xs font-medium text-rose-600">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>

                                        <GlowButton
                                            loading={processing}
                                            loadingText="Sending OTP..."
                                        >
                                            Continue
                                        </GlowButton>

                                        <div className="pt-1 text-center">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    switchMode('password')
                                                }
                                                className="text-xs font-semibold text-[#6d28d9] underline-offset-4 transition hover:text-[#c026d3] hover:underline"
                                            >
                                                Login with password
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <form
                                        method="post"
                                        onSubmit={submitPassword}
                                        className="mt-6 space-y-4"
                                    >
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
                                                    className={`h-11 w-full rounded-xl border bg-[#faf8ff] pl-10 pr-3.5 text-sm text-[#251e45] placeholder-[#9b93b8] transition focus:border-[#7c3aed] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15 ${
                                                        errors.email
                                                            ? 'border-rose-400'
                                                            : 'border-[#e4dcf7]'
                                                    }`}
                                                />
                                            </div>
                                            {errors.email && (
                                                <p className="mt-1.5 text-xs font-medium text-rose-600">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="password"
                                                className="mb-1.5 block text-xs font-semibold text-[#4c4270]"
                                            >
                                                Password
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
                                                    className={`h-11 w-full rounded-xl border bg-[#faf8ff] pl-10 pr-14 text-sm text-[#251e45] placeholder-[#9b93b8] transition focus:border-[#7c3aed] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15 ${
                                                        errors.password
                                                            ? 'border-rose-400'
                                                            : 'border-[#e4dcf7]'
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
                                                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#6c648f] transition hover:bg-purple-100/70 hover:text-[#6d28d9]"
                                                >
                                                    {showPassword
                                                        ? 'Hide'
                                                        : 'Show'}
                                                </button>
                                            </div>
                                            {errors.password && (
                                                <p className="mt-1.5 text-xs font-medium text-rose-600">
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
                                                    className="h-3.5 w-3.5 rounded border-[#d6cbf2] accent-[#7c3aed] focus:ring-[#7c3aed]"
                                                />
                                                <span className="text-[#4c4270]">
                                                    Remember me
                                                </span>
                                            </label>

                                            {canResetPassword && (
                                                <Link
                                                    href={route(
                                                        'password.request',
                                                    )}
                                                    className="font-medium text-[#6d28d9] transition hover:text-[#c026d3] hover:underline hover:underline-offset-4"
                                                >
                                                    Forgot password?
                                                </Link>
                                            )}
                                        </div>

                                        <GlowButton
                                            loading={processing}
                                            loadingText="Signing in..."
                                        >
                                            Login
                                        </GlowButton>

                                        <div className="pt-1 text-center">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    switchMode('otp')
                                                }
                                                className="text-xs font-semibold text-[#6d28d9] underline-offset-4 transition hover:text-[#c026d3] hover:underline"
                                            >
                                                Login with OTP instead
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {/* Google Sign-In Divider & Button */}
                                <div className="my-5 flex items-center gap-3">
                                    <span className="h-px flex-1 bg-[#e4dcf7]" />
                                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#8e84b3]">
                                        or
                                    </span>
                                    <span className="h-px flex-1 bg-[#e4dcf7]" />
                                </div>

                                <a
                                    href={route('google.redirect')}
                                    className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#e4dcf7] bg-white text-xs font-semibold text-[#251e45] shadow-sm transition hover:border-[#c8b8f0] hover:bg-[#faf8ff] focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15"
                                >
                                    <svg
                                        className="h-4 w-4 shrink-0"
                                        viewBox="0 0 24 24"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fill="#4285F4"
                                            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                                        />
                                        <path
                                            fill="#34A853"
                                            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                                        />
                                        <path
                                            fill="#FBBC05"
                                            d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                                        />
                                        <path
                                            fill="#EA4335"
                                            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                                        />
                                    </svg>
                                    <span>Continue with Google</span>
                                </a>

                                <p className="mt-6 border-t border-[#efe9fb] pt-4 text-center text-xs text-[#6c648f]">
                                    Don&apos;t have an account?{' '}
                                    <Link
                                        href={route('register')}
                                        className="font-bold text-[#7c3aed] hover:text-[#c026d3] hover:underline hover:underline-offset-4"
                                    >
                                        Register
                                    </Link>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="relative z-10 mx-auto flex w-full max-w-[960px] flex-col items-center justify-between gap-2.5 pt-5 text-center text-[11px] text-[#6c648f] sm:flex-row">
                <span>Rotary Cloud9 Delegate Portalortal</span>
                <TechnologyPartner variant="light" />
            </footer>
        </div>
    );
}
