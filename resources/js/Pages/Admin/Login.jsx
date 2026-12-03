import InputError from '@/Components/InputError';
import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const SLIDES = [
    {
        image: '/images/admin-login-hero.jpg',
        title: 'Lead with purpose.',
        subtitle: 'Rotary Conference Admin.',
    },
    {
        image: '/images/admin-login-slide-2.jpg',
        title: 'Connect communities.',
        subtitle: 'Track delegates and clubs effortlessly.',
    },
    {
        image: '/images/admin-login-slide-3.jpg',
        title: 'Plan every session.',
        subtitle: 'Manage schedules, passes, and guests.',
    },
];

export default function Login({ status }) {
    const [showPassword, setShowPassword] = useState(false);
    const [activeSlide, setActiveSlide] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        if (isPaused) return;

        const timer = setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % SLIDES.length);
        }, 4500);

        return () => clearInterval(timer);
    }, [isPaused]);

    const goToPrev = () => {
        setActiveSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
    };

    const goToNext = () => {
        setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('admin.login.store'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="relative flex min-h-screen flex-col justify-between bg-gradient-to-br from-[#23cdb0] via-[#5d47c8] to-[#b867d4] px-4 py-4 sm:px-6 lg:px-8">
            <Head title="Admin Log in" />

            {/* Subtle ambient glow accents matching Admin Dashboard */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#23cdb0]/35 blur-3xl" />
                <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#b867d4]/40 blur-3xl" />
            </div>

            {/* Top Floating Header */}
            <header className="relative z-10 mx-auto flex w-full max-w-[1000px] items-center justify-between pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#49328a] text-white shadow-lg ring-1 ring-white/25">
                        <svg
                            className="h-5 w-5 text-[#23cdb0]"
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
                    <div className="text-white">
                        <p className="text-sm font-bold tracking-tight">
                            Rotary Conference
                        </p>
                        <p className="text-[11px] text-white/80">
                            Administration Portal
                        </p>
                    </div>
                </div>

                <Link
                    href={route('home')}
                    className="glass-gradient-btn group relative inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(29,17,72,0.28),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/25 hover:shadow-[0_12px_30px_rgba(35,205,176,0.38)]"
                >
                    <span className="inline-block text-[#23cdb0] transition-transform duration-300 group-hover:-translate-x-1">
                        ←
                    </span>
                    <span>Back to Conference Site</span>
                </Link>
            </header>

            {/* Main Floating Split Window */}
            <main className="relative z-10 mx-auto my-auto w-full max-w-[1000px]">
                <div className="rounded-[28px] bg-white/95 p-3 shadow-[0_32px_90px_rgba(29,17,72,0.36)] backdrop-blur-xl">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                        {/* Left Panel: Purple Editorial Slider */}
                        <div
                            className="group relative hidden min-h-[520px] overflow-hidden rounded-[22px] bg-[#1d1148] md:col-span-5 md:block"
                            onMouseEnter={() => setIsPaused(true)}
                            onMouseLeave={() => setIsPaused(false)}
                        >
                            <div
                                className="flex h-full w-full transition-transform duration-700 ease-out"
                                style={{
                                    transform: `translateX(-${activeSlide * 100}%)`,
                                }}
                            >
                                {SLIDES.map((slide, index) => (
                                    <div
                                        key={slide.image}
                                        className="relative h-full w-full shrink-0"
                                    >
                                        <img
                                            src={slide.image}
                                            alt={`Rotary Conference slide ${index + 1}`}
                                            className="h-full w-full object-cover opacity-75"
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Deep Indigo-Purple Overlay */}
                            <div
                                className="pointer-events-none absolute inset-0"
                                style={{
                                    background:
                                        'linear-gradient(180deg, rgba(73,50,138,0.45) 0%, rgba(29,17,72,0.35) 45%, rgba(29,17,72,0.92) 100%)',
                                }}
                            />

                            {/* Top Bar inside Slider */}
                            <div className="absolute left-5 right-5 top-5 flex items-center justify-between">
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#1d1148]/60 px-3.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md">
                                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#23cdb0]" />
                                    Admin Console
                                </div>
                                <span className="rounded-full border border-white/15 bg-[#1d1148]/60 px-2.5 py-1 text-[11px] font-semibold text-white/85 backdrop-blur-md">
                                    0{activeSlide + 1} / 0{SLIDES.length}
                                </span>
                            </div>

                            {/* Hover Prev / Next Controls */}
                            <button
                                type="button"
                                onClick={goToPrev}
                                aria-label="Previous slide"
                                className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#1d1148]/60 text-white opacity-0 backdrop-blur-md transition hover:bg-[#49328a] group-hover:opacity-100"
                            >
                                <svg
                                    className="h-4 w-4"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="m15 18-6-6 6-6" />
                                </svg>
                            </button>
                            <button
                                type="button"
                                onClick={goToNext}
                                aria-label="Next slide"
                                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#1d1148]/60 text-white opacity-0 backdrop-blur-md transition hover:bg-[#49328a] group-hover:opacity-100"
                            >
                                <svg
                                    className="h-4 w-4"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </button>

                            {/* Bottom Glassmorphic Caption + Slide Dots */}
                            <div className="absolute bottom-5 left-5 right-5 space-y-3">
                                <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#1d1148]/65 px-4 py-3.5 text-white backdrop-blur-md">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#23cdb0] to-[#6c4ed9] text-white shadow-sm">
                                        <svg
                                            className="h-4 w-4"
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
                                    <div className="text-xs leading-snug text-white/90">
                                        <p className="font-semibold text-white">
                                            {SLIDES[activeSlide].title}
                                        </p>
                                        <p className="text-white/75">
                                            {SLIDES[activeSlide].subtitle}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-center gap-1.5">
                                    {SLIDES.map((slide, index) => (
                                        <button
                                            key={slide.image}
                                            type="button"
                                            onClick={() =>
                                                setActiveSlide(index)
                                            }
                                            aria-label={`Go to slide ${index + 1}`}
                                            className={`h-1.5 rounded-full transition-all duration-300 ${
                                                activeSlide === index
                                                    ? 'w-6 bg-[#23cdb0]'
                                                    : 'w-1.5 bg-white/40 hover:bg-white/75'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right Panel: Crisp White Executive Login Form */}
                        <div className="flex min-h-[480px] flex-col justify-between rounded-[22px] bg-white px-6 py-7 sm:px-12 sm:py-8 md:col-span-7 md:min-h-[520px]">
                            {/* Top Status Row */}
                            <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#49328a]/10 px-3 py-1 text-[11px] font-semibold text-[#49328a]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#6c4ed9]" />
                                    Administrator Access
                                </span>

                                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                                    <svg
                                        className="h-3.5 w-3.5 text-[#23cdb0]"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                    </svg>
                                    Protected Guard
                                </span>
                            </div>

                            {/* Form Container */}
                            <div className="mx-auto my-auto w-full max-w-[380px] py-6">
                                <h1 className="text-2xl font-bold tracking-tight text-[#1d1148] sm:text-[30px]">
                                    Welcome back, Admin
                                </h1>
                                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                                    Sign in to manage Rotary Conference
                                    delegates, registrations, and sessions.
                                </p>

                                {status && (
                                    <div className="mt-4 rounded-xl border border-[#23cdb0]/35 bg-[#23cdb0]/10 px-3.5 py-2.5 text-xs font-medium text-[#1b7a9c]">
                                        {status}
                                    </div>
                                )}

                                <form
                                    onSubmit={submit}
                                    className="mt-7 space-y-4"
                                >
                                    {/* Email Field */}
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="mb-1.5 block text-xs font-semibold text-slate-700"
                                        >
                                            Admin Email
                                        </label>
                                        <div className="flex h-12 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 transition focus-within:border-[#6c4ed9] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#6c4ed9]/10">
                                            <svg
                                                className="h-4 w-4 shrink-0 text-slate-400"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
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
                                                placeholder="admin@rotaryconference.com"
                                                autoComplete="username"
                                                autoFocus
                                                onChange={(e) =>
                                                    setData(
                                                        'email',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 placeholder-slate-400 focus:ring-0"
                                            />
                                        </div>
                                        <InputError
                                            message={errors.email}
                                            className="mt-1.5"
                                        />
                                    </div>

                                    {/* Password Field */}
                                    <div>
                                        <label
                                            htmlFor="password"
                                            className="mb-1.5 block text-xs font-semibold text-slate-700"
                                        >
                                            Password
                                        </label>
                                        <div className="flex h-12 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 transition focus-within:border-[#6c4ed9] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#6c4ed9]/10">
                                            <svg
                                                className="h-4 w-4 shrink-0 text-slate-400"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <rect
                                                    width="18"
                                                    height="11"
                                                    x="3"
                                                    y="11"
                                                    rx="2"
                                                    ry="2"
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
                                                onChange={(e) =>
                                                    setData(
                                                        'password',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 placeholder-slate-400 focus:ring-0"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword(
                                                        !showPassword,
                                                    )
                                                }
                                                aria-label={
                                                    showPassword
                                                        ? 'Hide password'
                                                        : 'Show password'
                                                }
                                                className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-200/70 hover:text-[#49328a]"
                                            >
                                                {showPassword ? 'Hide' : 'Show'}
                                            </button>
                                        </div>
                                        <InputError
                                            message={errors.password}
                                            className="mt-1.5"
                                        />
                                    </div>

                                    {/* Remember Me */}
                                    <div className="flex items-center justify-between pt-0.5">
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
                                                className="h-4 w-4 rounded border-slate-300 text-[#49328a] focus:ring-[#6c4ed9]"
                                            />
                                            <span className="text-xs font-medium text-slate-600">
                                                Keep me signed in
                                            </span>
                                        </label>
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#49328a] via-[#5d47c8] to-[#6c4ed9] px-5 text-sm font-semibold text-white shadow-[0_14px_28px_rgba(73,50,138,0.35)] transition hover:-translate-y-0.5 hover:from-[#3d2976] hover:to-[#5b3ec7] focus:outline-none focus:ring-4 focus:ring-[#6c4ed9]/25 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <span>
                                            {processing
                                                ? 'Signing in...'
                                                : 'Sign In to Dashboard'}
                                        </span>
                                        <span>→</span>
                                    </button>
                                </form>
                            </div>

                            {/* Bottom Footer */}
                            <p className="border-t border-slate-100 pt-4 text-center text-xs text-slate-400">
                                Authorized Rotary Conference administrators
                                only.
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="relative z-10 mx-auto w-full max-w-[1000px] pt-5 text-center text-[11px] text-white/75">
                Rotary Conference Administration
            </footer>
        </div>
    );
}
