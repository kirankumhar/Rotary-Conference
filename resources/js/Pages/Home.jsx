import InputError from '@/Components/InputError';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useState } from 'react';

const COUNTRIES = [
    'India',
    'United States',
    'United Kingdom',
    'Canada',
    'Australia',
    'Singapore',
    'United Arab Emirates',
    'Germany',
    'France',
    'Japan',
    'Nepal',
    'Sri Lanka',
    'Bangladesh',
    'Other',
];

export default function Home({ canLogin, captchaQuestion: initialCaptcha }) {
    const { auth } = usePage().props;

    const [captchaQuestion, setCaptchaQuestion] = useState(initialCaptcha);
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [otpSending, setOtpSending] = useState(false);
    const [otpVerifying, setOtpVerifying] = useState(false);
    const [otpMessage, setOtpMessage] = useState('');
    const [otpError, setOtpError] = useState('');
    const [emailOtpError, setEmailOtpError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            country: 'India',
            name: '',
            email: '',
            otp: '',
            password: '',
            password_confirmation: '',
            captcha: '',
        });

    const handleEmailChange = (value) => {
        setData('email', value);
        clearErrors('email');
        setEmailOtpError('');
        setOtpError('');
        setOtpMessage('');
        if (otpVerified || otpSent) {
            setOtpVerified(false);
            setOtpSent(false);
            setData((prev) => ({ ...prev, email: value, otp: '' }));
        }
    };

    const handleSendOtp = async () => {
        if (!data.email) {
            setEmailOtpError('Please enter your email address first.');
            return;
        }

        setOtpSending(true);
        setEmailOtpError('');
        setOtpError('');
        setOtpMessage('');

        try {
            const response = await axios.post(route('home.otp.send'), {
                email: data.email,
            });
            setOtpSent(true);
            setOtpVerified(false);
            setOtpMessage(response.data.message);
        } catch (error) {
            const validationErrors = error.response?.data?.errors;
            setEmailOtpError(
                validationErrors?.email?.[0] ||
                    error.response?.data?.message ||
                    'Could not send OTP. Please try again.',
            );
        } finally {
            setOtpSending(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (!data.otp) {
            setOtpError('Please enter the 6-digit OTP.');
            return;
        }

        setOtpVerifying(true);
        setOtpError('');
        setOtpMessage('');

        try {
            const response = await axios.post(route('home.otp.verify'), {
                email: data.email,
                otp: data.otp,
            });
            if (response.data.verified) {
                setOtpVerified(true);
                setOtpMessage(response.data.message);
            }
        } catch (error) {
            const validationErrors = error.response?.data?.errors;
            setOtpError(
                validationErrors?.otp?.[0] ||
                    error.response?.data?.message ||
                    'Invalid OTP. Please try again.',
            );
        } finally {
            setOtpVerifying(false);
        }
    };

    const handleRefreshCaptcha = async () => {
        try {
            const response = await axios.get(route('home.captcha.refresh'));
            setCaptchaQuestion(response.data.captchaQuestion);
            setData('captcha', '');
            clearErrors('captcha');
        } catch {
            // Keep current captcha if refresh fails
        }
    };

    const submit = (e) => {
        e.preventDefault();

        post(route('home.register'), {
            onError: async (formErrors) => {
                if (formErrors.captcha) {
                    await handleRefreshCaptcha();
                }
            },
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div
            className="relative flex min-h-screen flex-col justify-between overflow-hidden px-4 py-6 sm:px-8"
            style={{
                background:
                    'radial-gradient(circle at 18% 18%, #f9efe5 0%, #efe3d5 48%, #e2d1be 100%)',
            }}
        >
            <Head title="Rotary Conference — Registration" />

            {/* Subtle ambient glow accents */}
            <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-amber-300/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-orange-300/25 blur-3xl" />

            {/* Top Navigation Bar */}
            <header className="relative z-10 mx-auto flex w-full max-w-[1040px] items-center justify-between pb-6">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0b0a09] text-amber-300 shadow-sm">
                        <svg
                            className="h-5 w-5"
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
                    <div>
                        <p className="text-sm font-semibold tracking-tight text-[#0b0a09]">
                            Rotary Conference
                        </p>
                        <p className="text-[11px] text-[#5e5246]">
                            Attendee Registration Portal
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {auth.user ? (
                        <Link
                            href={route('dashboard')}
                            className="rounded-xl bg-[#0b0a09] px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-[#1e1c1a]"
                        >
                            Go to Dashboard
                        </Link>
                    ) : (
                        canLogin && (
                            <Link
                                href={route('login')}
                                className="rounded-xl border border-[#111111]/15 bg-white/50 px-4 py-2 text-xs font-medium text-[#0b0a09] backdrop-blur-sm transition hover:bg-white/80"
                            >
                                Already registered?{' '}
                                <span className="font-semibold">Log in</span>
                            </Link>
                        )
                    )}
                </div>
            </header>

            {/* Main Split Card */}
            <main className="relative z-10 mx-auto my-auto w-full max-w-[1040px]">
                <div className="rounded-[28px] bg-[#0b0a09] p-3 shadow-[0_28px_70px_-15px_rgba(15,23,42,0.32)]">
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                        {/* Left Info / Hero Panel */}
                        <div className="relative hidden overflow-hidden rounded-[20px] bg-[#1a1410] lg:col-span-5 lg:block">
                            <img
                                src="/images/admin-login-hero.jpg"
                                alt="Rotary Conference"
                                className="h-full w-full object-cover opacity-85"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20" />

                            <div className="absolute inset-0 flex flex-col justify-between p-8 text-white">
                                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-1.5 text-xs font-medium text-amber-200 backdrop-blur-md">
                                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                                    Delegate Registration Open
                                </div>

                                <div>
                                    <h2 className="text-2xl font-semibold leading-snug tracking-tight">
                                        Join fellow Rotarians for an inspiring
                                        conference.
                                    </h2>
                                    <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                                        Create your attendee account with basic
                                        details and instant email OTP
                                        verification.
                                    </p>

                                    <div className="mt-6 space-y-2.5 rounded-2xl border border-white/15 bg-black/45 p-4 text-xs text-white/85 backdrop-blur-md">
                                        <div className="flex items-center gap-2.5">
                                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-[11px] font-semibold text-amber-300">
                                                1
                                            </span>
                                            <span>
                                                Enter country, full name &amp;
                                                email
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-[11px] font-semibold text-amber-300">
                                                2
                                            </span>
                                            <span>
                                                Verify email via 6-digit OTP
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-[11px] font-semibold text-amber-300">
                                                3
                                            </span>
                                            <span>
                                                Set password &amp; complete
                                                signup
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Registration Form Panel */}
                        <div
                            className="rounded-[20px] px-6 py-7 sm:px-10 sm:py-9 lg:col-span-7"
                            style={{
                                background:
                                    'radial-gradient(circle at 18% 15%, #f7efe8 0%, #f4dec7 45%, #f1be8a 82%, #eda667 100%)',
                            }}
                        >
                            <div className="mx-auto max-w-[460px]">
                                <h1 className="text-2xl font-semibold tracking-tight text-[#111111] sm:text-[28px]">
                                    Conference Registration
                                </h1>
                                <p className="mt-1 text-sm text-[#5e5246]">
                                    Register with your basic details and verify
                                    your email to get started.
                                </p>

                                <form
                                    onSubmit={submit}
                                    className="mt-6 space-y-4"
                                >
                                    {/* 1. Country */}
                                    <div>
                                        <label
                                            htmlFor="country"
                                            className="mb-1 block text-xs font-medium text-[#3b332b]"
                                        >
                                            Country
                                        </label>
                                        <select
                                            id="country"
                                            name="country"
                                            value={data.country}
                                            onChange={(e) =>
                                                setData(
                                                    'country',
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-xl border border-[#111111]/15 bg-white/35 px-3.5 py-2.5 text-sm text-[#111111] transition focus:border-[#111111]/45 focus:bg-white/60 focus:ring-0"
                                        >
                                            {COUNTRIES.map((country) => (
                                                <option
                                                    key={country}
                                                    value={country}
                                                >
                                                    {country}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.country}
                                            className="mt-1"
                                        />
                                    </div>

                                    {/* 2. Full Name */}
                                    <div>
                                        <label
                                            htmlFor="name"
                                            className="mb-1 block text-xs font-medium text-[#3b332b]"
                                        >
                                            Full Name
                                        </label>
                                        <input
                                            id="name"
                                            type="text"
                                            name="name"
                                            value={data.name}
                                            placeholder="Enter your full name"
                                            autoComplete="name"
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                            className="w-full rounded-xl border border-[#111111]/15 bg-white/35 px-3.5 py-2.5 text-sm text-[#111111] placeholder-[#7a6c5d] transition focus:border-[#111111]/45 focus:bg-white/60 focus:ring-0"
                                        />
                                        <InputError
                                            message={errors.name}
                                            className="mt-1"
                                        />
                                    </div>

                                    {/* 3. Email ID + Verify (Send OTP) */}
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="mb-1 block text-xs font-medium text-[#3b332b]"
                                        >
                                            Email ID
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                id="email"
                                                type="email"
                                                name="email"
                                                value={data.email}
                                                placeholder="you@example.com"
                                                autoComplete="email"
                                                onChange={(e) =>
                                                    handleEmailChange(
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full rounded-xl border border-[#111111]/15 bg-white/35 px-3.5 py-2.5 text-sm text-[#111111] placeholder-[#7a6c5d] transition focus:border-[#111111]/45 focus:bg-white/60 focus:ring-0"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleSendOtp}
                                                disabled={
                                                    otpSending || otpVerified
                                                }
                                                className="shrink-0 rounded-xl bg-[#0b0a09] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#1e1c1a] disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {otpVerified
                                                    ? 'Verified ✓'
                                                    : otpSending
                                                      ? 'Sending...'
                                                      : otpSent
                                                        ? 'Resend OTP'
                                                        : 'Verify'}
                                            </button>
                                        </div>
                                        <InputError
                                            message={
                                                emailOtpError || errors.email
                                            }
                                            className="mt-1"
                                        />
                                        {otpMessage && (
                                            <p
                                                className={`mt-1 text-xs font-medium ${
                                                    otpVerified
                                                        ? 'text-emerald-800'
                                                        : 'text-[#3b332b]'
                                                }`}
                                            >
                                                {otpMessage}
                                            </p>
                                        )}
                                    </div>

                                    {/* 4. OTP Field */}
                                    <div>
                                        <label
                                            htmlFor="otp"
                                            className="mb-1 block text-xs font-medium text-[#3b332b]"
                                        >
                                            OTP Verification Code
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                id="otp"
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={6}
                                                name="otp"
                                                value={data.otp}
                                                disabled={
                                                    !otpSent || otpVerified
                                                }
                                                placeholder={
                                                    otpSent
                                                        ? 'Enter 6-digit OTP'
                                                        : 'Click Verify above to get OTP'
                                                }
                                                onChange={(e) => {
                                                    setData(
                                                        'otp',
                                                        e.target.value.replace(
                                                            /\D/g,
                                                            '',
                                                        ),
                                                    );
                                                    setOtpError('');
                                                }}
                                                className="w-full rounded-xl border border-[#111111]/15 bg-white/35 px-3.5 py-2.5 text-sm tracking-widest text-[#111111] placeholder-[#7a6c5d] transition focus:border-[#111111]/45 focus:bg-white/60 focus:ring-0 disabled:cursor-not-allowed disabled:opacity-60"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleVerifyOtp}
                                                disabled={
                                                    !otpSent ||
                                                    otpVerified ||
                                                    otpVerifying
                                                }
                                                className="shrink-0 rounded-xl border border-[#111111]/20 bg-white/60 px-4 py-2.5 text-xs font-semibold text-[#0b0a09] transition hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {otpVerified
                                                    ? 'Verified'
                                                    : otpVerifying
                                                      ? 'Checking...'
                                                      : 'Verify OTP'}
                                            </button>
                                        </div>
                                        <InputError
                                            message={otpError}
                                            className="mt-1"
                                        />
                                    </div>

                                    {/* 5 & 6. Password & Confirm Password */}
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div>
                                            <label
                                                htmlFor="password"
                                                className="mb-1 block text-xs font-medium text-[#3b332b]"
                                            >
                                                Password
                                            </label>
                                            <div className="flex items-center rounded-xl border border-[#111111]/15 bg-white/35 px-3.5 py-2.5 focus-within:border-[#111111]/45 focus-within:bg-white/60">
                                                <input
                                                    id="password"
                                                    type={
                                                        showPassword
                                                            ? 'text'
                                                            : 'password'
                                                    }
                                                    name="password"
                                                    value={data.password}
                                                    placeholder="Min 8 characters"
                                                    autoComplete="new-password"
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
                                                        setShowPassword(
                                                            !showPassword,
                                                        )
                                                    }
                                                    aria-label={
                                                        showPassword
                                                            ? 'Hide password'
                                                            : 'Show password'
                                                    }
                                                    className="ms-2 text-xs text-[#5e5246] hover:text-[#111111]"
                                                >
                                                    {showPassword
                                                        ? 'Hide'
                                                        : 'Show'}
                                                </button>
                                            </div>
                                            <InputError
                                                message={errors.password}
                                                className="mt-1"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="password_confirmation"
                                                className="mb-1 block text-xs font-medium text-[#3b332b]"
                                            >
                                                Confirm Password
                                            </label>
                                            <div className="flex items-center rounded-xl border border-[#111111]/15 bg-white/35 px-3.5 py-2.5 focus-within:border-[#111111]/45 focus-within:bg-white/60">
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
                                                    placeholder="Re-enter password"
                                                    autoComplete="new-password"
                                                    onChange={(e) =>
                                                        setData(
                                                            'password_confirmation',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full border-0 bg-transparent p-0 text-sm text-[#111111] placeholder-[#7a6c5d] focus:ring-0"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowConfirmPassword(
                                                            !showConfirmPassword,
                                                        )
                                                    }
                                                    aria-label={
                                                        showConfirmPassword
                                                            ? 'Hide confirm password'
                                                            : 'Show confirm password'
                                                    }
                                                    className="ms-2 text-xs text-[#5e5246] hover:text-[#111111]"
                                                >
                                                    {showConfirmPassword
                                                        ? 'Hide'
                                                        : 'Show'}
                                                </button>
                                            </div>
                                            <InputError
                                                message={
                                                    errors.password_confirmation
                                                }
                                                className="mt-1"
                                            />
                                        </div>
                                    </div>

                                    {/* 7. Captcha */}
                                    <div>
                                        <label
                                            htmlFor="captcha"
                                            className="mb-1 block text-xs font-medium text-[#3b332b]"
                                        >
                                            Security Captcha
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[#111111]/15 bg-[#0b0a09] px-3.5 py-2.5 text-sm font-semibold tracking-wide text-amber-200">
                                                <span>{captchaQuestion}</span>
                                                <button
                                                    type="button"
                                                    onClick={
                                                        handleRefreshCaptcha
                                                    }
                                                    title="Refresh captcha"
                                                    aria-label="Refresh captcha"
                                                    className="text-white/70 transition hover:text-white"
                                                >
                                                    ↻
                                                </button>
                                            </div>
                                            <input
                                                id="captcha"
                                                type="text"
                                                inputMode="numeric"
                                                name="captcha"
                                                value={data.captcha}
                                                placeholder="Enter answer"
                                                onChange={(e) =>
                                                    setData(
                                                        'captcha',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full rounded-xl border border-[#111111]/15 bg-white/35 px-3.5 py-2.5 text-sm text-[#111111] placeholder-[#7a6c5d] transition focus:border-[#111111]/45 focus:bg-white/60 focus:ring-0"
                                            />
                                        </div>
                                        <InputError
                                            message={errors.captcha}
                                            className="mt-1"
                                        />
                                    </div>

                                    {/* 8. Submit */}
                                    <div className="pt-1">
                                        <button
                                            type="submit"
                                            disabled={
                                                processing || !otpVerified
                                            }
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b0a09] px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#1e1c1a] focus:outline-none focus:ring-2 focus:ring-[#0b0a09]/40 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <span>
                                                {processing
                                                    ? 'Creating account...'
                                                    : 'Submit & Register'}
                                            </span>
                                            <span>→</span>
                                        </button>
                                        {!otpVerified && (
                                            <p className="mt-1.5 text-center text-[11px] text-[#5e5246]">
                                                Verify your email with OTP
                                                above to enable Submit.
                                            </p>
                                        )}
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="relative z-10 mx-auto w-full max-w-[1040px] pt-5 text-center text-xs text-[#5e5246]">
                Rotary Conference Registration Portal
            </footer>
        </div>
    );
}
