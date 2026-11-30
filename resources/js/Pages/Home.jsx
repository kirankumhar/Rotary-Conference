import JaipurScene from '@/Components/JaipurScene';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState } from 'react';

const COUNTRIES = [
    'India',
    'United States',
    'United Kingdom',
    'Australia',
    'Canada',
    'Germany',
    'France',
    'Singapore',
    'United Arab Emirates',
    'Nepal',
    'Bangladesh',
    'Sri Lanka',
    'Other',
];

export default function Home({ canLogin, captchaQuestion: initialCaptcha }) {
    const { auth } = usePage().props;

    const [captchaQuestion, setCaptchaQuestion] = useState(initialCaptcha);
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [otpSending, setOtpSending] = useState(false);
    const [otpVerifying, setOtpVerifying] = useState(false);
    const [resendSeconds, setResendSeconds] = useState(0);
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

    useEffect(() => {
        if (resendSeconds <= 0) return;

        const timer = setInterval(() => {
            setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, [resendSeconds]);

    const handleEmailChange = (value) => {
        setData('email', value);
        clearErrors('email');
        setEmailOtpError('');
        setOtpError('');
        setOtpMessage('');
        if (otpVerified || otpSent) {
            setOtpVerified(false);
            setOtpSent(false);
            setResendSeconds(0);
            setData((prev) => ({ ...prev, email: value, otp: '' }));
        }
    };

    const handleSendOtp = async () => {
        if (!data.email) {
            setEmailOtpError('Enter a valid email address.');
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
            setResendSeconds(30);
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

    const handleVerifyOtp = async (otpCode = data.otp) => {
        if (!otpCode || otpCode.length !== 6 || otpVerifying) {
            return;
        }

        setOtpVerifying(true);
        setOtpError('');
        setOtpMessage('');

        try {
            const response = await axios.post(route('home.otp.verify'), {
                email: data.email,
                otp: otpCode,
            });
            if (response.data.verified) {
                setOtpVerified(true);
                setResendSeconds(0);
                setOtpMessage(response.data.message);
            }
        } catch (error) {
            const validationErrors = error.response?.data?.errors;
            setOtpError(
                validationErrors?.otp?.[0] ||
                    error.response?.data?.message ||
                    'Incorrect OTP. Try again.',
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
        <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[#2a1650] px-4 py-8 text-white">
            <Head title="Conference Registration" />

            <JaipurScene />

            {/* Frosted Glass Registration Card */}
            <main
                className="relative z-10 w-full max-w-[560px] rounded-[20px] border border-white/35 px-5 pb-6 pt-7 sm:px-9 sm:pb-7 sm:pt-9"
                style={{
                    background:
                        'linear-gradient(145deg, rgba(255,255,255,.17), rgba(255,255,255,.06)), rgba(30,12,70,.28)',
                    backdropFilter: 'blur(18px) saturate(140%)',
                    WebkitBackdropFilter: 'blur(18px) saturate(140%)',
                    boxShadow:
                        '0 24px 60px rgba(25,8,60,.5), inset 0 1px 0 rgba(255,255,255,.4)',
                }}
            >
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[1.75rem]">
                            Conference Registration
                        </h1>
                        <p className="mt-1.5 text-sm leading-relaxed text-white/85">
                            Register with your basic details and verify your
                            email to get started.
                        </p>
                    </div>

                    {auth.user ? (
                        <Link
                            href={route('dashboard')}
                            className="rounded-xl border border-white/35 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
                        >
                            Dashboard
                        </Link>
                    ) : (
                        canLogin && (
                            <Link
                                href={route('login')}
                                className="rounded-xl border border-white/35 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
                            >
                                Log in
                            </Link>
                        )
                    )}
                </div>

                <form onSubmit={submit} className="mt-6 space-y-[18px]">
                    {/* 1. Country */}
                    <div>
                        <label
                            htmlFor="country"
                            className="mb-1.5 block text-xs font-medium text-white"
                        >
                            Country
                        </label>
                        <select
                            id="country"
                            name="country"
                            value={data.country}
                            onChange={(e) => setData('country', e.target.value)}
                            className={`h-12 w-full appearance-none rounded-[14px] border bg-white/[0.13] px-4 pr-10 text-sm text-white transition focus:border-white focus:bg-white/[0.22] focus:outline-none focus:ring-4 focus:ring-white/15 ${
                                errors.country
                                    ? 'border-[#ffe39a]'
                                    : 'border-white/35'
                            }`}
                            style={{
                                backgroundImage:
                                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")",
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'right 16px center',
                            }}
                        >
                            {COUNTRIES.map((country) => (
                                <option
                                    key={country}
                                    value={country}
                                    className="bg-[#3a1a66] text-white"
                                >
                                    {country}
                                </option>
                            ))}
                        </select>
                        {errors.country && (
                            <p className="ml-1 mt-1.5 text-xs font-medium text-[#ffe39a]">
                                {errors.country}
                            </p>
                        )}
                    </div>

                    {/* 2. Full Name */}
                    <div>
                        <label
                            htmlFor="name"
                            className="mb-1.5 block text-xs font-medium text-white"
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
                            onChange={(e) => {
                                setData('name', e.target.value);
                                clearErrors('name');
                            }}
                            className={`h-12 w-full rounded-[14px] border bg-white/[0.13] px-4 text-sm text-white placeholder-white/70 transition focus:border-white focus:bg-white/[0.22] focus:outline-none focus:ring-4 focus:ring-white/15 ${
                                errors.name
                                    ? 'border-[#ffe39a]'
                                    : 'border-white/35'
                            }`}
                        />
                        {errors.name && (
                            <p className="ml-1 mt-1.5 text-xs font-medium text-[#ffe39a]">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    {/* 3. Email ID + Verify */}
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-1.5 block text-xs font-medium text-white"
                        >
                            Email ID
                        </label>
                        <div className="flex gap-2.5">
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                placeholder="you@example.com"
                                autoComplete="email"
                                readOnly={otpVerified}
                                onChange={(e) =>
                                    handleEmailChange(e.target.value)
                                }
                                className={`h-12 w-full rounded-[14px] border bg-white/[0.13] px-4 text-sm text-white placeholder-white/70 transition focus:border-white focus:bg-white/[0.22] focus:outline-none focus:ring-4 focus:ring-white/15 read-only:cursor-not-allowed read-only:opacity-70 ${
                                    emailOtpError || errors.email
                                        ? 'border-[#ffe39a]'
                                        : 'border-white/35'
                                }`}
                            />
                            <button
                                type="button"
                                onClick={handleSendOtp}
                                disabled={
                                    otpSending ||
                                    otpVerified ||
                                    resendSeconds > 0
                                }
                                className="h-12 shrink-0 rounded-[14px] border border-white/20 bg-[#2a1650] px-5 text-xs font-semibold text-white transition hover:bg-[#3a2070] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {otpVerified
                                    ? 'Verified'
                                    : otpSending
                                      ? 'Sending...'
                                      : resendSeconds > 0
                                        ? `Resend in ${resendSeconds}s`
                                        : otpSent
                                          ? 'Resend'
                                          : 'Verify'}
                            </button>
                        </div>
                        {(emailOtpError || errors.email) && (
                            <p className="ml-1 mt-1.5 text-xs font-medium text-[#ffe39a]">
                                {emailOtpError || errors.email}
                            </p>
                        )}
                        {otpMessage && (
                            <p
                                className={`ml-1 mt-1.5 text-xs font-medium ${
                                    otpVerified
                                        ? 'text-[#9af0d0]'
                                        : 'text-white/90'
                                }`}
                            >
                                {otpMessage}
                            </p>
                        )}
                    </div>

                    {/* 4. OTP Verification Code (shown after Verify clicked, hidden once verified) */}
                    {otpSent && !otpVerified && (
                        <div>
                            <label
                                htmlFor="otp"
                                className="mb-1.5 block text-xs font-medium text-white"
                            >
                                OTP Verification Code
                            </label>
                            <div className="relative">
                                <input
                                    id="otp"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    name="otp"
                                    value={data.otp}
                                    disabled={otpVerifying}
                                    placeholder="Enter 6-digit OTP"
                                    autoComplete="one-time-code"
                                    autoFocus
                                    onChange={(e) => {
                                        const cleaned = e.target.value
                                            .replace(/\D/g, '')
                                            .slice(0, 6);
                                        setData('otp', cleaned);
                                        setOtpError('');
                                        if (cleaned.length === 6) {
                                            handleVerifyOtp(cleaned);
                                        }
                                    }}
                                    className={`h-12 w-full rounded-[14px] border bg-white/[0.13] px-4 pr-24 text-sm tracking-widest text-white placeholder-white/70 transition focus:border-white focus:bg-white/[0.22] focus:outline-none focus:ring-4 focus:ring-white/15 disabled:cursor-not-allowed disabled:opacity-60 ${
                                        otpError
                                            ? 'border-[#ffe39a]'
                                            : 'border-white/35'
                                    }`}
                                />
                                {otpVerifying && (
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-white/85">
                                        Checking...
                                    </span>
                                )}
                            </div>
                            {otpError && (
                                <p className="ml-1 mt-1.5 text-xs font-medium text-[#ffe39a]">
                                    {otpError}
                                </p>
                            )}
                        </div>
                    )}

                    {/* 5, 6, 7 & 8. Passwords, Captcha & Submit (shown only after OTP is verified) */}
                    {otpVerified && (
                        <>
                            {/* 5 & 6. Password & Confirm Password */}
                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="password"
                                        className="mb-1.5 block text-xs font-medium text-white"
                                    >
                                        Password
                                    </label>
                                    <div className="relative">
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
                                            onChange={(e) => {
                                                setData(
                                                    'password',
                                                    e.target.value,
                                                );
                                                clearErrors('password');
                                            }}
                                            className={`h-12 w-full rounded-[14px] border bg-white/[0.13] pl-4 pr-16 text-sm text-white placeholder-white/70 transition focus:border-white focus:bg-white/[0.22] focus:outline-none focus:ring-4 focus:ring-white/15 ${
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
                                            className="absolute right-1.5 top-[7px] h-[34px] rounded-[10px] px-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                                        >
                                            {showPassword ? 'Hide' : 'Show'}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="ml-1 mt-1.5 text-xs font-medium text-[#ffe39a]">
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="password_confirmation"
                                        className="mb-1.5 block text-xs font-medium text-white"
                                    >
                                        Confirm Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="password_confirmation"
                                            type={
                                                showConfirmPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            name="password_confirmation"
                                            value={data.password_confirmation}
                                            placeholder="Re-enter password"
                                            autoComplete="new-password"
                                            onChange={(e) => {
                                                setData(
                                                    'password_confirmation',
                                                    e.target.value,
                                                );
                                                clearErrors(
                                                    'password_confirmation',
                                                );
                                            }}
                                            className={`h-12 w-full rounded-[14px] border bg-white/[0.13] pl-4 pr-16 text-sm text-white placeholder-white/70 transition focus:border-white focus:bg-white/[0.22] focus:outline-none focus:ring-4 focus:ring-white/15 ${
                                                errors.password_confirmation
                                                    ? 'border-[#ffe39a]'
                                                    : 'border-white/35'
                                            }`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowConfirmPassword(
                                                    !showConfirmPassword,
                                                )
                                            }
                                            aria-pressed={showConfirmPassword}
                                            className="absolute right-1.5 top-[7px] h-[34px] rounded-[10px] px-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                                        >
                                            {showConfirmPassword
                                                ? 'Hide'
                                                : 'Show'}
                                        </button>
                                    </div>
                                    {errors.password_confirmation && (
                                        <p className="ml-1 mt-1.5 text-xs font-medium text-[#ffe39a]">
                                            {errors.password_confirmation}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* 7. Security Captcha */}
                            <div>
                                <label
                                    htmlFor="captcha"
                                    className="mb-1.5 block text-xs font-medium text-white"
                                >
                                    Security Captcha
                                </label>
                                <div className="flex gap-2.5">
                                    <div className="flex h-12 shrink-0 items-center gap-2.5 rounded-[14px] border border-white/20 bg-[#2a1650] px-4 text-sm font-bold text-[#ffd86b]">
                                        <span>{captchaQuestion}</span>
                                        <button
                                            type="button"
                                            onClick={handleRefreshCaptcha}
                                            aria-label="New captcha"
                                            className="rounded-full p-0.5 text-white transition hover:bg-white/15"
                                        >
                                            <svg
                                                className="h-[18px] w-[18px]"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.4"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />
                                            </svg>
                                        </button>
                                    </div>
                                    <input
                                        id="captcha"
                                        type="text"
                                        inputMode="numeric"
                                        name="captcha"
                                        value={data.captcha}
                                        placeholder="Enter answer"
                                        autoComplete="off"
                                        onChange={(e) => {
                                            setData('captcha', e.target.value);
                                            clearErrors('captcha');
                                        }}
                                        className={`h-12 w-full rounded-[14px] border bg-white/[0.13] px-4 text-sm text-white placeholder-white/70 transition focus:border-white focus:bg-white/[0.22] focus:outline-none focus:ring-4 focus:ring-white/15 ${
                                            errors.captcha
                                                ? 'border-[#ffe39a]'
                                                : 'border-white/35'
                                        }`}
                                    />
                                </div>
                                {errors.captcha && (
                                    <p className="ml-1 mt-1.5 text-xs font-medium text-[#ffe39a]">
                                        {errors.captcha}
                                    </p>
                                )}
                            </div>

                            {/* 8. Submit */}
                            <div className="pt-1">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="h-[52px] w-full rounded-[14px] bg-white text-[15px] font-semibold text-[#3a1a66] shadow-[0_10px_22px_rgba(25,8,60,.3)] transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-white/30 disabled:text-white/80 disabled:shadow-none"
                                >
                                    {processing
                                        ? 'Creating account...'
                                        : 'Submit & Register →'}
                                </button>
                            </div>
                        </>
                    )}
                </form>
            </main>
        </div>
    );
}
