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
        <div className="relative grid min-h-screen place-items-center overflow-x-hidden bg-[#2a1650] p-6 text-white">
            <Head title="Log in" />

            <JaipurScene />

            {/* Frosted Glass Login Card */}
            <main
                className="relative z-10 w-full max-w-[400px] rounded-[18px] border border-white/35 px-6 pb-6 pt-7 sm:px-8 sm:pb-7 sm:pt-8"
                style={{
                    background:
                        'linear-gradient(145deg, rgba(255,255,255,.18), rgba(255,255,255,.07))',
                    backdropFilter: 'blur(16px) saturate(140%)',
                    WebkitBackdropFilter: 'blur(16px) saturate(140%)',
                    boxShadow:
                        '0 24px 60px rgba(25,8,60,.45), inset 0 1px 0 rgba(255,255,255,.45)',
                }}
            >
                <h1 className="text-center text-3xl font-bold tracking-tight text-white">
                    Login
                </h1>
                <p className="mb-6 mt-1 text-center text-xs text-white/80">
                    {loginMode === 'otp'
                        ? 'Enter your email to receive a one-time password'
                        : 'Sign in with your email and password'}
                </p>

                {status && (
                    <div className="mb-4 rounded-2xl border border-white/40 bg-white/15 px-3.5 py-2.5 text-center text-xs font-medium text-white">
                        {status}
                    </div>
                )}

                {loginMode === 'otp' ? (
                    <form onSubmit={submitOtp}>
                        {/* Email Field */}
                        <div className="mb-5">
                            <div className="relative">
                                <label className="sr-only" htmlFor="email">
                                    Email
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    placeholder="Email"
                                    autoComplete="username"
                                    autoFocus
                                    onChange={(e) => {
                                        setData('email', e.target.value);
                                        clearErrors('email');
                                    }}
                                    className={`h-[50px] w-full rounded-full border bg-white/15 pl-5 pr-12 text-sm text-white placeholder-white/85 transition focus:border-white focus:bg-white/20 focus:outline-none focus:ring-4 focus:ring-white/20 ${
                                        errors.email
                                            ? 'border-[#ffe39a]'
                                            : 'border-white/35'
                                    }`}
                                />
                                <svg
                                    className="pointer-events-none absolute right-5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-white"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    aria-hidden="true"
                                >
                                    <circle cx="12" cy="8" r="4.2" />
                                    <path d="M4 21c.7-4.2 4-6.5 8-6.5s7.3 2.3 8 6.5z" />
                                </svg>
                            </div>
                            {errors.email && (
                                <p className="ml-5 mt-1.5 text-xs font-medium text-[#ffe39a]">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Continue Button */}
                        <button
                            type="submit"
                            disabled={processing}
                            className="h-[50px] w-full rounded-full bg-white text-[15px] font-semibold text-[#3a1a66] shadow-[0_10px_22px_rgba(25,8,60,.3)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(25,8,60,.38)] active:translate-y-0 disabled:cursor-progress disabled:opacity-75"
                        >
                            {processing ? 'Sending OTP...' : 'Continue'}
                        </button>

                        {/* Option: Login with password */}
                        <div className="mt-4 text-center">
                            <button
                                type="button"
                                onClick={() => switchMode('password')}
                                className="text-xs font-semibold text-white/95 underline-offset-4 transition hover:underline"
                            >
                                Login with password
                            </button>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={submitPassword}>
                        {/* Email Field */}
                        <div className="mb-4">
                            <div className="relative">
                                <label className="sr-only" htmlFor="email">
                                    Email
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    placeholder="Email"
                                    autoComplete="username"
                                    autoFocus
                                    onChange={(e) => {
                                        setData('email', e.target.value);
                                        clearErrors('email');
                                    }}
                                    className={`h-[50px] w-full rounded-full border bg-white/15 pl-5 pr-12 text-sm text-white placeholder-white/85 transition focus:border-white focus:bg-white/20 focus:outline-none focus:ring-4 focus:ring-white/20 ${
                                        errors.email
                                            ? 'border-[#ffe39a]'
                                            : 'border-white/35'
                                    }`}
                                />
                                <svg
                                    className="pointer-events-none absolute right-5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-white"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    aria-hidden="true"
                                >
                                    <circle cx="12" cy="8" r="4.2" />
                                    <path d="M4 21c.7-4.2 4-6.5 8-6.5s7.3 2.3 8 6.5z" />
                                </svg>
                            </div>
                            {errors.email && (
                                <p className="ml-5 mt-1.5 text-xs font-medium text-[#ffe39a]">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Password Field */}
                        <div className="mb-4">
                            <div className="relative">
                                <label className="sr-only" htmlFor="password">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={data.password}
                                    placeholder="Password"
                                    autoComplete="current-password"
                                    onChange={(e) => {
                                        setData('password', e.target.value);
                                        clearErrors('password');
                                    }}
                                    className={`h-[50px] w-full rounded-full border bg-white/15 pl-5 pr-24 text-sm text-white placeholder-white/85 transition focus:border-white focus:bg-white/20 focus:outline-none focus:ring-4 focus:ring-white/20 ${
                                        errors.password
                                            ? 'border-[#ffe39a]'
                                            : 'border-white/35'
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    aria-pressed={showPassword}
                                    className="absolute right-11 top-2 h-[34px] rounded-full px-2 text-xs font-semibold text-white transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white"
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                                <svg
                                    className="pointer-events-none absolute right-5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-white"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    aria-hidden="true"
                                >
                                    <path d="M7 10V7.5a5 5 0 0 1 10 0V10h.5A2.5 2.5 0 0 1 20 12.5v7a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 19.5v-7A2.5 2.5 0 0 1 6.5 10zm2 0h6V7.5a3 3 0 0 0-6 0z" />
                                </svg>
                            </div>
                            {errors.password && (
                                <p className="ml-5 mt-1.5 text-xs font-medium text-[#ffe39a]">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Remember & Forgot Password */}
                        <div className="mb-5 flex items-center justify-between gap-3 text-xs">
                            <label className="flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    name="remember"
                                    checked={data.remember}
                                    onChange={(e) =>
                                        setData('remember', e.target.checked)
                                    }
                                    className="h-3.5 w-3.5 rounded border-white/50 bg-white/10 text-[#3a1a66] accent-white focus:ring-white"
                                />
                                <span>Remember me</span>
                            </label>

                            {canResetPassword && (
                                <Link
                                    href={route('password.request')}
                                    className="text-white hover:underline hover:underline-offset-4"
                                >
                                    Forgot password?
                                </Link>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={processing}
                            className="h-[50px] w-full rounded-full bg-white text-[15px] font-semibold text-[#3a1a66] shadow-[0_10px_22px_rgba(25,8,60,.3)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(25,8,60,.38)] active:translate-y-0 disabled:cursor-progress disabled:opacity-75"
                        >
                            {processing ? 'Signing in...' : 'Login'}
                        </button>

                        {/* Option: Login with OTP */}
                        <div className="mt-4 text-center">
                            <button
                                type="button"
                                onClick={() => switchMode('otp')}
                                className="text-xs font-semibold text-white/95 underline-offset-4 transition hover:underline"
                            >
                                Login with OTP instead
                            </button>
                        </div>
                    </form>
                )}

                <p className="mt-5 text-center text-xs text-white/90">
                    Don&apos;t have an account?{' '}
                    <Link
                        href={route('home')}
                        className="font-bold text-white hover:underline hover:underline-offset-4"
                    >
                        Register
                    </Link>
                </p>
            </main>
        </div>
    );
}
