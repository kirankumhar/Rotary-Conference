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
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#23cdb0] via-[#5d47c8] to-[#b867d4] p-4 sm:p-8">
            <Head title="Admin Log in" />

            {/* Subtle ambient glow accents matching Dashboard */}
            <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#23cdb0]/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#b867d4]/35 blur-3xl" />

            {/* Main Floating Window matching Admin/Dashboard */}
            <div className="relative w-full max-w-[960px] rounded-[28px] bg-white p-3 shadow-[0_30px_80px_rgba(29,17,72,0.32)]">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {/* Left Panel: Purple Editorial Slider */}
                    <div
                        className="group relative hidden min-h-[580px] overflow-hidden rounded-[22px] bg-[#2a1a5e] md:block"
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

                        {/* Deep Indigo-Purple Overlay for Dashboard Harmony */}
                        <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                                background:
                                    'linear-gradient(180deg, rgba(73,50,138,0.45) 0%, rgba(42,26,94,0.35) 45%, rgba(29,17,72,0.88) 100%)',
                            }}
                        />

                        {/* Top Badge */}
                        <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#1d1148]/55 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                            <span className="h-2 w-2 rounded-full bg-[#23cdb0]" />
                            Rotary Conference • Admin
                        </div>

                        {/* Hover Prev / Next Controls */}
                        <button
                            type="button"
                            onClick={goToPrev}
                            aria-label="Previous slide"
                            className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#1d1148]/55 text-white opacity-0 backdrop-blur-md transition hover:bg-[#49328a] group-hover:opacity-100"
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
                            className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#1d1148]/55 text-white opacity-0 backdrop-blur-md transition hover:bg-[#49328a] group-hover:opacity-100"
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

                        {/* Bottom Glassmorphic Badge + Slide Dots */}
                        <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3">
                            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#1d1148]/60 px-4 py-3 text-white backdrop-blur-md">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#23cdb0] to-[#6c4ed9] text-white shadow-sm">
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

                            <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#1d1148]/60 px-2.5 py-2 backdrop-blur-md">
                                {SLIDES.map((slide, index) => (
                                    <button
                                        key={slide.image}
                                        type="button"
                                        onClick={() => setActiveSlide(index)}
                                        aria-label={`Go to slide ${index + 1}`}
                                        className={`h-1.5 rounded-full transition-all duration-300 ${
                                            activeSlide === index
                                                ? 'w-4 bg-[#23cdb0]'
                                                : 'w-1.5 bg-white/40 hover:bg-white/75'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Panel: Crisp White Form matching Dashboard Cards */}
                    <div className="flex min-h-[540px] flex-col justify-between rounded-[22px] bg-white px-6 py-8 sm:px-12 sm:py-10 md:min-h-[580px]">
                        {/* Top-right subtle link */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 md:hidden">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#23cdb0]" />
                                <span className="text-xs font-semibold text-[#49328a]">
                                    Rotary Conference
                                </span>
                            </div>
                            <Link
                                href="/"
                                className="ms-auto text-xs font-medium text-slate-500 transition hover:text-[#49328a]"
                            >
                                Back to{' '}
                                <span className="font-semibold text-[#49328a]">
                                    Conference Site
                                </span>
                            </Link>
                        </div>

                        {/* Form Container */}
                        <div className="mx-auto my-auto w-full max-w-[350px] py-6">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#49328a]/10 px-3 py-1 text-[11px] font-semibold text-[#49328a]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#6c4ed9]" />
                                Administrator Access
                            </span>

                            <h1 className="mt-3 text-[30px] font-bold tracking-tight text-[#1d1148]">
                                Admin Portal
                            </h1>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                                Sign in to manage Rotary Conference delegates
                                and registrations.
                            </p>

                            {status && (
                                <div className="mt-4 rounded-xl border border-[#23cdb0]/30 bg-[#23cdb0]/10 px-3.5 py-2.5 text-xs font-medium text-[#1b7a9c]">
                                    {status}
                                </div>
                            )}

                            <form onSubmit={submit} className="mt-7 space-y-4">
                                {/* Email Field */}
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                                    >
                                        Email Address
                                    </label>
                                    <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 transition focus-within:border-[#6c4ed9] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#6c4ed9]/10">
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
                                                setData('email', e.target.value)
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
                                    <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 transition focus-within:border-[#6c4ed9] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#6c4ed9]/10">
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
                                                setShowPassword(!showPassword)
                                            }
                                            aria-label={
                                                showPassword
                                                    ? 'Hide password'
                                                    : 'Show password'
                                            }
                                            className="shrink-0 text-slate-400 transition hover:text-[#49328a]"
                                        >
                                            {showPassword ? (
                                                <svg
                                                    className="h-4 w-4"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                >
                                                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                                                    <circle
                                                        cx="12"
                                                        cy="12"
                                                        r="3"
                                                    />
                                                </svg>
                                            ) : (
                                                <svg
                                                    className="h-4 w-4"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                >
                                                    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                                                    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                                                    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                                                    <line
                                                        x1="2"
                                                        x2="22"
                                                        y1="2"
                                                        y2="22"
                                                    />
                                                </svg>
                                            )}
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
                                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#49328a] to-[#6c4ed9] px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_25px_rgba(73,50,138,0.3)] transition hover:from-[#3d2976] hover:to-[#5b3ec7] focus:outline-none focus:ring-4 focus:ring-[#6c4ed9]/25 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <span>
                                        {processing ? 'Signing in...' : 'Sign In'}
                                    </span>
                                    <svg
                                        className="h-4 w-4"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M5 12h14" />
                                        <path d="m12 5 7 7-7 7" />
                                    </svg>
                                </button>
                            </form>
                        </div>

                        {/* Bottom Footer */}
                        <p className="text-center text-xs text-slate-400">
                            Authorized Rotary Conference administrators only.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
