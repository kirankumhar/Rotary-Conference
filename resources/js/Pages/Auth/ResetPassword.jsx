import GlowButton from '@/Components/GlowButton';
import InputError from '@/Components/InputError';
import TechnologyPartner from '@/Components/TechnologyPartner';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function ResetPassword({ token, email }) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    const inputClass =
        'h-12 w-full rounded-xl border border-[#ddd4f5] bg-white pl-10 pr-11 text-sm text-[#251e45] placeholder:text-[#9c92bf] shadow-sm transition focus:border-[#7c3aed] focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15';

    return (
        <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br from-[#e2e8ff] via-[#f4e8ff] to-[#fde4ee] px-4 py-6 text-[#251e45] sm:px-6 lg:px-8">
            <Head title="Reset Password" />

            {/* Ambient pastel orbs matching Login & ForgotPassword */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#c4b5fd]/50 blur-[100px]" />
                <div className="absolute -bottom-24 -right-24 h-[440px] w-[440px] rounded-full bg-[#fbcfe8]/60 blur-[100px]" />
                <div className="absolute right-[18%] top-[15%] h-[360px] w-[360px] rounded-full bg-[#fed7aa]/40 blur-[100px]" />
            </div>

            {/* Top Floating Header */}
            <header className="relative z-10 mx-auto flex w-full max-w-[960px] items-center justify-between gap-3 pb-5">
                <Link href={route('home')} className="flex items-center gap-3">
                    <div className="flex h-12 items-center justify-center rounded-2xl border border-white/90 bg-white px-2.5 py-1.5 shadow-[0_10px_28px_rgba(124,58,237,0.12)] sm:h-14 sm:px-3">
                        <img
                            src="/images/Cloud%209%20Logo.png"
                            alt="Cloud 9 Logo"
                            className="h-9 w-auto object-contain sm:h-11"
                        />
                    </div>
                    <div className="hidden sm:block">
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
                    className="group inline-flex items-center gap-1.5 rounded-full border border-white/95 bg-white/85 px-4 py-2 text-xs font-semibold text-[#4c1d95] shadow-[0_8px_24px_rgba(124,58,237,0.1)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_12px_28px_rgba(124,58,237,0.18)]"
                >
                    <span className="inline-block transition-transform duration-300 group-hover:-translate-x-0.5">
                        ←
                    </span>
                    Back to login
                </Link>
            </header>

            {/* Main Split Glass Card */}
            <main className="relative z-10 mx-auto my-auto w-full max-w-[960px]">
                <div className="overflow-hidden rounded-[28px] border border-white/95 bg-white/85 p-3 shadow-[0_24px_64px_rgba(124,58,237,0.14)] backdrop-blur-xl">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                        {/* Left Editorial Panel */}
                        <div className="hidden flex-col justify-between rounded-[22px] bg-gradient-to-br from-[#2d1b69] via-[#6d28d9] to-[#c026d3] p-8 text-white shadow-[0_14px_34px_rgba(109,40,217,0.24)] md:col-span-5 md:flex">
                            <div>
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#ffd86b]">
                                    <span className="h-2 w-2 rounded-full bg-[#9af0d0]" />
                                    SECURE RESET
                                </div>

                                <h2 className="mt-5 text-[28px] font-bold leading-tight tracking-tight text-white">
                                    Create a strong new password
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed text-white/75">
                                    Choose a fresh password for your Cloud 9
                                    delegate account to keep your registration
                                    and payment details safe.
                                </p>
                            </div>

                            <div className="mt-8 space-y-3">
                                {[
                                    {
                                        title: 'At least 8 characters',
                                        desc: 'Longer passwords are much harder to guess.',
                                    },
                                    {
                                        title: 'Mix letters & numbers',
                                        desc: 'Combine uppercase, lowercase, digits, and symbols.',
                                    },
                                    {
                                        title: 'Keep it unique',
                                        desc: 'Avoid reusing passwords from other sites.',
                                    },
                                ].map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5"
                                    >
                                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ffd86b] text-xs font-extrabold text-[#2d1b69]">
                                            ✓
                                        </span>
                                        <div>
                                            <p className="text-xs font-semibold text-white">
                                                {item.title}
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-white/70">
                                                {item.desc}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Form Panel */}
                        <div className="flex flex-col justify-center p-5 sm:p-8 md:col-span-7">
                            <div className="mx-auto w-full max-w-[400px]">
                                <div className="mb-6">
                                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ede9fe] to-[#fae8ff] text-[#6d28d9] shadow-sm ring-1 ring-[#ddd6fe]">
                                        <svg
                                            className="h-6 w-6"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                        >
                                            <circle cx="8" cy="15" r="4" />
                                            <path
                                                d="m10.85 12.15 8.15-8.15M16 7l3 3M19 4l2 2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </div>

                                    <h1 className="text-2xl font-bold tracking-tight text-[#251e45]">
                                        Reset your password
                                    </h1>
                                    <p className="mt-2 text-sm leading-relaxed text-[#6c648f]">
                                        Enter your new password below and
                                        confirm it to regain access to your
                                        account.
                                    </p>
                                </div>

                                <form onSubmit={submit} className="space-y-4">
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c4270]"
                                        >
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8b7fb3]">
                                                <svg
                                                    className="h-4 w-4"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                >
                                                    <rect
                                                        x="3"
                                                        y="5"
                                                        width="18"
                                                        height="14"
                                                        rx="2.5"
                                                    />
                                                    <path
                                                        d="m3 7 9 6 9-6"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </span>
                                            <input
                                                id="email"
                                                type="email"
                                                name="email"
                                                value={data.email}
                                                autoComplete="username"
                                                required
                                                placeholder="you@example.com"
                                                onChange={(e) =>
                                                    setData(
                                                        'email',
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-12 w-full rounded-xl border border-[#ddd4f5] bg-white pl-10 pr-4 text-sm text-[#251e45] placeholder:text-[#9c92bf] shadow-sm transition focus:border-[#7c3aed] focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15"
                                            />
                                        </div>
                                        <InputError
                                            message={errors.email}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="password"
                                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c4270]"
                                        >
                                            New Password
                                        </label>
                                        <div className="relative">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8b7fb3]">
                                                <svg
                                                    className="h-4 w-4"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                >
                                                    <rect
                                                        x="3"
                                                        y="11"
                                                        width="18"
                                                        height="10"
                                                        rx="2.5"
                                                    />
                                                    <path
                                                        d="M7 11V7a5 5 0 0 1 10 0v4"
                                                        strokeLinecap="round"
                                                    />
                                                </svg>
                                            </span>
                                            <input
                                                id="password"
                                                type={
                                                    showPassword
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                name="password"
                                                value={data.password}
                                                autoComplete="new-password"
                                                autoFocus
                                                required
                                                placeholder="Enter new password"
                                                onChange={(e) =>
                                                    setData(
                                                        'password',
                                                        e.target.value,
                                                    )
                                                }
                                                className={inputClass}
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword((v) => !v)
                                                }
                                                aria-label={
                                                    showPassword
                                                        ? 'Hide password'
                                                        : 'Show password'
                                                }
                                                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#8b7fb3] transition hover:text-[#6d28d9]"
                                            >
                                                {showPassword ? (
                                                    <svg
                                                        className="h-4 w-4"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                    >
                                                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                                                        <line
                                                            x1="1"
                                                            y1="1"
                                                            x2="23"
                                                            y2="23"
                                                        />
                                                    </svg>
                                                ) : (
                                                    <svg
                                                        className="h-4 w-4"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                    >
                                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                        <circle
                                                            cx="12"
                                                            cy="12"
                                                            r="3"
                                                        />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                        <InputError
                                            message={errors.password}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="password_confirmation"
                                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#4c4270]"
                                        >
                                            Confirm Password
                                        </label>
                                        <div className="relative">
                                            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8b7fb3]">
                                                <svg
                                                    className="h-4 w-4"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                >
                                                    <path
                                                        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </span>
                                            <input
                                                id="password_confirmation"
                                                type={
                                                    showConfirmPassword
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                name="password_confirmation"
                                                value={
                                                    data.password_confirmation
                                                }
                                                autoComplete="new-password"
                                                required
                                                placeholder="Re-enter new password"
                                                onChange={(e) =>
                                                    setData(
                                                        'password_confirmation',
                                                        e.target.value,
                                                    )
                                                }
                                                className={inputClass}
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowConfirmPassword(
                                                        (v) => !v,
                                                    )
                                                }
                                                aria-label={
                                                    showConfirmPassword
                                                        ? 'Hide confirm password'
                                                        : 'Show confirm password'
                                                }
                                                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#8b7fb3] transition hover:text-[#6d28d9]"
                                            >
                                                {showConfirmPassword ? (
                                                    <svg
                                                        className="h-4 w-4"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                    >
                                                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                                                        <line
                                                            x1="1"
                                                            y1="1"
                                                            x2="23"
                                                            y2="23"
                                                        />
                                                    </svg>
                                                ) : (
                                                    <svg
                                                        className="h-4 w-4"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                    >
                                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                        <circle
                                                            cx="12"
                                                            cy="12"
                                                            r="3"
                                                        />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                        <InputError
                                            message={
                                                errors.password_confirmation
                                            }
                                            className="mt-2"
                                        />
                                    </div>

                                    <div className="pt-1">
                                        <GlowButton
                                            loading={processing}
                                            loadingText="Resetting password..."
                                        >
                                            Reset Password
                                        </GlowButton>
                                    </div>
                                </form>

                                <p className="mt-6 border-t border-[#efe9fb] pt-5 text-center text-xs text-[#6c648f]">
                                    Remembered your password?{' '}
                                    <Link
                                        href={`${route('login')}?mode=password`}
                                        className="font-bold text-[#7c3aed] hover:text-[#c026d3] hover:underline hover:underline-offset-4"
                                    >
                                        Sign in
                                    </Link>
                                </p>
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
