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
        <div
            className="relative flex min-h-screen items-center justify-center overflow-hidden p-4 sm:p-8"
            style={{
                background:
                    'radial-gradient(circle at 20% 20%, #f9efe5 0%, #efe3d5 48%, #e2d1be 100%)',
            }}
        >
            <Head title="Admin Log in" />

            {/* Subtle ambient glow accents */}
            <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-amber-300/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-orange-300/25 blur-3xl" />

            {/* Outer dark rounded frame */}
            <div className="relative w-full max-w-[960px] rounded-[28px] bg-[#0b0a09] p-3 shadow-[0_28px_70px_-15px_rgba(15,23,42,0.35)]">
                <div className="relative grid grid-cols-1 gap-3 md:grid-cols-2">
                    {/* Left Panel: Editorial Image Slider */}
                    <div
                        className="group relative hidden min-h-[580px] overflow-hidden rounded-[20px] bg-[#1a1410] md:block"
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
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

                        {/* Hover Prev / Next Controls */}
                        <button
                            type="button"
                            onClick={goToPrev}
                            aria-label="Previous slide"
                            className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white opacity-0 backdrop-blur-md transition hover:bg-black/65 group-hover:opacity-100"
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
                            className="absolute right-4 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white opacity-0 backdrop-blur-md transition hover:bg-black/65 group-hover:opacity-100"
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

                        {/* Bottom-left glassmorphic badge */}
                        <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-white/15 bg-black/45 px-4 py-3 text-white backdrop-blur-md">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-amber-300">
                                <svg
                                    className="h-4 w-4"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.636 5.636l2.121 2.121m8.486 8.486 2.121 2.121M5.636 18.364l2.121-2.121m8.486-8.486 2.121-2.121" />
                                    <circle cx="12" cy="12" r="3" />
                                </svg>
                            </div>
                            <div className="text-xs leading-snug text-white/90">
                                <p className="font-medium text-white">
                                    {SLIDES[activeSlide].title}
                                </p>
                                <p className="text-white/75">
                                    {SLIDES[activeSlide].subtitle}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Center 4-pointed concave star bridge */}
                    <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center md:flex">
                        <svg
                            width="132"
                            height="132"
                            viewBox="0 0 132 132"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="drop-shadow-sm"
                        >
                            <path
                                d="M66 0C66 36.4508 95.5492 66 132 66C95.5492 66 66 95.5492 66 132C66 95.5492 36.4508 66 0 66C36.4508 66 66 36.4508 66 0Z"
                                fill="#0b0a09"
                            />
                        </svg>
                        <div className="pointer-events-auto absolute flex items-center gap-1.5">
                            {SLIDES.map((slide, index) => (
                                <button
                                    key={slide.image}
                                    type="button"
                                    onClick={() => setActiveSlide(index)}
                                    aria-label={`Go to slide ${index + 1}`}
                                    className={`h-1.5 rounded-full transition-all duration-300 ${
                                        activeSlide === index
                                            ? 'w-4 bg-white'
                                            : 'w-1.5 bg-white/35 hover:bg-white/60'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Right Panel: Warm Gradient Login Form */}
                    <div
                        className="relative flex min-h-[540px] flex-col justify-between overflow-hidden rounded-[20px] px-7 py-8 sm:px-12 sm:py-10 md:min-h-[580px]"
                        style={{
                            background:
                                'radial-gradient(circle at 18% 15%, #f7efe8 0%, #f4dec7 40%, #f1be8a 78%, #eda667 100%)',
                        }}
                    >
                        {/* Top-right subtle link */}
                        <div className="flex justify-end">
                            <Link
                                href="/"
                                className="text-xs text-[#5e5246] transition hover:text-[#0b0a09]"
                            >
                                Back to{' '}
                                <span className="font-semibold text-[#0b0a09]">
                                    Conference Site
                                </span>
                            </Link>
                        </div>

                        {/* Form Container */}
                        <div className="mx-auto my-auto w-full max-w-[340px] py-6">
                            <h1 className="text-[30px] font-semibold tracking-tight text-[#111111]">
                                Admin Portal
                            </h1>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#5e5246]">
                                Sign in to manage Rotary Conference
                                registrations and attendees.
                            </p>

                            {status && (
                                <div className="mt-4 rounded-xl border border-emerald-700/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
                                    {status}
                                </div>
                            )}

                            <form onSubmit={submit} className="mt-7 space-y-3.5">
                                {/* Email Field */}
                                <div>
                                    <div className="flex items-center gap-2.5 rounded-xl border border-[#111111]/15 bg-white/25 px-3.5 py-2.5 transition focus-within:border-[#111111]/45 focus-within:bg-white/40">
                                        <svg
                                            className="h-4 w-4 shrink-0 text-[#6b5e51]"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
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
                                            placeholder="Email Address"
                                            autoComplete="username"
                                            autoFocus
                                            onChange={(e) =>
                                                setData('email', e.target.value)
                                            }
                                            className="w-full border-0 bg-transparent p-0 text-sm text-[#111111] placeholder-[#7a6c5d] focus:ring-0"
                                        />
                                    </div>
                                    <InputError
                                        message={errors.email}
                                        className="mt-1.5"
                                    />
                                </div>

                                {/* Password Field */}
                                <div>
                                    <div className="flex items-center gap-2.5 rounded-xl border border-[#111111]/15 bg-white/25 px-3.5 py-2.5 transition focus-within:border-[#111111]/45 focus-within:bg-white/40">
                                        <svg
                                            className="h-4 w-4 shrink-0 text-[#6b5e51]"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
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
                                            placeholder="Password"
                                            autoComplete="current-password"
                                            onChange={(e) =>
                                                setData(
                                                    'password',
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full border-0 bg-transparent p-0 text-sm text-[#111111] placeholder-[#7a6c5d] focus:ring-0"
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
                                            className="shrink-0 text-[#6b5e51] transition hover:text-[#111111]"
                                        >
                                            {showPassword ? (
                                                <svg
                                                    className="h-4 w-4"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.7"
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
                                                    strokeWidth="1.7"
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
                                            className="h-3.5 w-3.5 rounded border-[#111111]/25 bg-white/30 text-[#0b0a09] focus:ring-[#0b0a09]/30"
                                        />
                                        <span className="text-xs text-[#5e5246]">
                                            Keep me signed in
                                        </span>
                                    </label>
                                </div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b0a09] px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#1e1c1a] focus:outline-none focus:ring-2 focus:ring-[#0b0a09]/40 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <span>
                                        {processing ? 'Signing in...' : 'Sign In'}
                                    </span>
                                    <svg
                                        className="h-4 w-4"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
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
                        <p className="text-center text-xs text-[#6b5e51]">
                            Authorized Rotary Conference administrators only.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
