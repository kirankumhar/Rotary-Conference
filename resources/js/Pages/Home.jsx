import CountrySelect from '@/Components/CountrySelect';
import GlowButton from '@/Components/GlowButton';
import JaipurScene from '@/Components/JaipurScene';
import OnboardingHero from '@/Components/OnboardingHero';
import TechnologyPartner from '@/Components/TechnologyPartner';
import { toast } from '@/Components/Toaster';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';

const FALLBACK_COUNTRIES = [
    'India',
    'United States',
    'United Kingdom',
    'Australia',
    'Canada',
    'Singapore',
    'United Arab Emirates',
    'Other',
];

function getPasswordStrength(pw = '') {
    if (!pw) return { score: 0, label: '', color: 'bg-white/15' };
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-400' };
    if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-300' };
    if (score === 3) return { score: 3, label: 'Good', color: 'bg-sky-300' };
    return { score: 4, label: 'Strong', color: 'bg-emerald-400' };
}

export default function Home({ canLogin, captchaQuestion: initialCaptcha, cloud9 }) {
    const { auth } = usePage().props;

    const [captchaQuestion, setCaptchaQuestion] = useState(initialCaptcha);

    useEffect(() => {
        setCaptchaQuestion(initialCaptcha);
    }, [initialCaptcha]);
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [otpSending, setOtpSending] = useState(false);
    const [otpVerifying, setOtpVerifying] = useState(false);
    const [resendSeconds, setResendSeconds] = useState(0);
    const [otpMessage, setOtpMessage] = useState('');
    const [otpError, setOtpError] = useState('');
    const [emailOtpError, setEmailOtpError] = useState('');
    const [phoneOtpError, setPhoneOtpError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [previewError, setPreviewError] = useState('');

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            role: 'delegate',
            club_name: '',
            club_id: '',
            country: 'India',
            name: '',
            email: '',
            phone: '',
            verification_channel: 'email',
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

    const strength = useMemo(
        () => getPasswordStrength(data.password),
        [data.password],
    );

    const basicInfoDone = Boolean(data.country && data.name.trim().length >= 2);
    const securityDone = Boolean(
        data.password.length >= 8 &&
            data.password === data.password_confirmation &&
            data.captcha.trim().length > 0,
    );
    const completionPercent = useMemo(() => {
        let done = 0;
        if (data.country) done += 15;
        if (data.name.trim().length >= 2) done += 20;
        if (otpVerified) done += 35;
        if (
            data.password.length >= 8 &&
            data.password === data.password_confirmation
        ) {
            done += 20;
        }
        if (data.captcha.trim().length > 0) done += 10;
        return done;
    }, [
        data.country,
        data.name,
        otpVerified,
        data.password,
        data.password_confirmation,
        data.captcha,
    ]);

    const handleEmailChange = (value) => {
        setData('email', value);
        clearErrors('email');
        setEmailOtpError('');
        setOtpError('');
        setOtpMessage('');
        if (data.verification_channel === 'email' && (otpVerified || otpSent)) {
            setOtpVerified(false);
            setOtpSent(false);
            setResendSeconds(0);
            setData((prev) => ({ ...prev, email: value, otp: '' }));
        }
    };

    const handlePhoneChange = (value) => {
        setData('phone', value);
        clearErrors('phone');
        setPhoneOtpError('');
        setOtpError('');
        setOtpMessage('');
        if (data.verification_channel === 'phone' && (otpVerified || otpSent)) {
            setOtpVerified(false);
            setOtpSent(false);
            setResendSeconds(0);
            setData((prev) => ({ ...prev, phone: value, otp: '' }));
        }
    };

    const handleChannelChange = (channel) => {
        if (data.verification_channel === channel) return;
        setOtpVerified(false);
        setOtpSent(false);
        setResendSeconds(0);
        setOtpError('');
        setOtpMessage('');
        setEmailOtpError('');
        setPhoneOtpError('');
        setData((prev) => ({
            ...prev,
            verification_channel: channel,
            otp: '',
        }));
    };

    const handleSendOtp = async () => {
        const isPhone = data.verification_channel === 'phone';
        if (isPhone && !data.phone) {
            setPhoneOtpError('Enter a valid 10-digit mobile number.');
            return;
        }
        if (!isPhone && !data.email) {
            setEmailOtpError('Enter a valid email address.');
            return;
        }

        setOtpSending(true);
        setEmailOtpError('');
        setPhoneOtpError('');
        setOtpError('');
        setOtpMessage('');

        try {
            const payload = isPhone
                ? { channel: 'phone', phone: data.phone }
                : { channel: 'email', email: data.email };
            const response = await axios.post(route('home.otp.send'), payload);
            setOtpSent(true);
            setOtpVerified(false);
            setResendSeconds(30);
            setOtpMessage(response.data.message);
            toast.info(response.data.message, 'OTP Sent');
        } catch (error) {
            const validationErrors = error.response?.data?.errors;
            const errMsg =
                (isPhone
                    ? validationErrors?.phone?.[0]
                    : validationErrors?.email?.[0]) ||
                error.response?.data?.message ||
                'Could not send OTP. Please try again.';
            if (isPhone) {
                setPhoneOtpError(errMsg);
            } else {
                setEmailOtpError(errMsg);
            }
            toast.error(errMsg);
        } finally {
            setOtpSending(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (!data.otp) {
            setOtpError('Enter the 6-digit OTP.');
            return;
        }

        const isPhone = data.verification_channel === 'phone';
        setOtpVerifying(true);
        setOtpError('');
        setOtpMessage('');

        try {
            const payload = isPhone
                ? { channel: 'phone', phone: data.phone, otp: data.otp }
                : { channel: 'email', email: data.email, otp: data.otp };
            const response = await axios.post(
                route('home.otp.verify'),
                payload,
            );
            if (response.data.verified) {
                setOtpVerified(true);
                setResendSeconds(0);
                setOtpMessage(response.data.message);
                toast.success(response.data.message);
            }
        } catch (error) {
            const validationErrors = error.response?.data?.errors;
            const errMsg =
                validationErrors?.otp?.[0] ||
                error.response?.data?.message ||
                'Incorrect OTP. Try again.';
            setOtpError(errMsg);
            toast.error(errMsg);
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

    const handleOpenPreview = (e) => {
        e.preventDefault();
        setPreviewError('');

        if (!data.country) {
            const msg = 'Please select your country.';
            setPreviewError(msg);
            toast.error(msg);
            return;
        }
        if (data.name.trim().length < 2) {
            const msg = 'Please enter your full name.';
            setPreviewError(msg);
            toast.error(msg);
            return;
        }
        if (!otpVerified) {
            const msg = 'Please verify your email with OTP first.';
            setPreviewError(msg);
            toast.error(msg);
            return;
        }
        if (data.password.length < 8) {
            const msg = 'Password must be at least 8 characters.';
            setPreviewError(msg);
            toast.error(msg);
            return;
        }
        if (data.password !== data.password_confirmation) {
            const msg = 'Password and confirmation do not match.';
            setPreviewError(msg);
            toast.error(msg);
            return;
        }
        if (!data.captcha.trim()) {
            const msg = 'Please enter the security captcha code.';
            setPreviewError(msg);
            toast.error(msg);
            return;
        }

        setShowPreview(true);
    };

    const submit = (e) => {
        e.preventDefault();

        post(route('home.register'), {
            onError: async (formErrors) => {
                setShowPreview(false);
                if (formErrors.captcha) {
                    await handleRefreshCaptcha();
                }
            },
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br from-[#e2e8ff] via-[#f4e8ff] to-[#fde4ee] px-4 py-6 text-[#251e45] sm:px-6 lg:px-8">
            <Head title="Conference Registration" />

            {/* Ambient pastel orbs matching Dashboard */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#c4b5fd]/50 blur-[100px]" />
                <div className="absolute -bottom-24 -right-24 h-[440px] w-[440px] rounded-full bg-[#fbcfe8]/60 blur-[100px]" />
                <div className="absolute right-[18%] top-[15%] h-[360px] w-[360px] rounded-full bg-[#fed7aa]/40 blur-[100px]" />
            </div>

            {/* Top Floating Header */}
            <header className="relative z-10 mx-auto flex w-full max-w-[1060px] items-center justify-between gap-2 pb-5">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <div className="flex h-12 shrink-0 items-center justify-center rounded-2xl border border-white/90 bg-white px-2.5 py-1.5 shadow-[0_10px_28px_rgba(124,58,237,0.12)] sm:h-14 sm:px-3">
                        <img
                            src="/images/Cloud%209%20Logo.png"
                            alt="Cloud 9 Logo"
                            className="h-9 w-auto object-contain sm:h-11"
                        />
                    </div>
                    <div className="min-w-0">
                        <p className="truncate text-xs font-bold tracking-tight text-[#251e45] sm:text-sm">
                            Rotary Conference
                        </p>
                        <p className="truncate text-[10px] font-medium text-[#6c648f] sm:text-[11px]">
                            Delegate Registration Portal
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
                    <Link
                        href={route('guide')}
                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/95 bg-white/85 px-3.5 py-2 text-xs font-semibold text-[#4c1d95] shadow-[0_8px_24px_rgba(124,58,237,0.1)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_12px_28px_rgba(124,58,237,0.18)] sm:px-4"
                    >
                        Guide
                    </Link>
                    {auth.user ? (
                        <Link
                            href={route('dashboard')}
                            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#6d28d9] to-[#c026d3] px-3.5 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(124,58,237,0.28)] transition hover:-translate-y-0.5 sm:px-4"
                        >
                            Go to Dashboard
                            <span>→</span>
                        </Link>
                    ) : (
                        canLogin && (
                            <Link
                                href={route('login')}
                                className="group relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#c026d3] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(124,58,237,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(124,58,237,0.4)] sm:border sm:border-white/95 sm:bg-white/85 sm:bg-none sm:font-medium sm:text-[#6c648f] sm:shadow-[0_8px_24px_rgba(124,58,237,0.1)] sm:backdrop-blur-xl sm:hover:bg-white sm:hover:shadow-[0_12px_28px_rgba(124,58,237,0.18)]"
                            >
                                <span className="hidden sm:inline">
                                    Already registered?
                                </span>
                                <span className="font-bold text-white sm:text-[#7c3aed]">
                                    Log in{' '}
                                    <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                                        →
                                    </span>
                                </span>
                            </Link>
                        )
                    )}
                </div>
            </header>
            {/* Main Split Glass Container */}
            <main className="relative z-10 mx-auto my-auto w-full max-w-[1060px]">
                <div className="overflow-hidden rounded-[28px] border border-white/95 bg-white/85 p-3 shadow-[0_24px_64px_rgba(124,58,237,0.14)] backdrop-blur-xl">
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                        {/* Left Editorial & Live Progress Panel */}
                        <OnboardingHero
                            basicInfoDone={basicInfoDone}
                            otpVerified={otpVerified}
                            securityDone={securityDone}
                        />

                        {/* Right Registration Form Panel */}
                        <div className="rounded-[22px] bg-white p-5 text-[#251e45] sm:p-8 lg:col-span-7">
                            {/* Form Progress Bar */}
                            <div className="mb-6">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-bold text-[#251e45]">
                                        {showPreview
                                            ? 'Review & Final Submit'
                                            : 'Conference Registration'}
                                    </span>
                                    <span className="font-bold text-[#7c3aed]">
                                        {showPreview
                                            ? 'Step 2 of 2 · Preview'
                                            : `${completionPercent}% complete`}
                                    </span>
                                </div>
                                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#efe9fb]">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-[#6d28d9] via-[#9333ea] to-[#ec4899] transition-all duration-500"
                                        style={{
                                            width: `${showPreview ? 100 : completionPercent}%`,
                                        }}
                                    />
                                </div>
                            </div>

                            {showPreview ? (
                                <form onSubmit={submit} className="space-y-4">
                                    <div className="rounded-2xl border border-[#e4dcf7] bg-[#faf8ff] p-5">
                                        <div className="flex items-center justify-between gap-2 border-b border-[#e9e2f8] pb-3">
                                            <div>
                                                <h2 className="text-base font-bold text-[#251e45]">
                                                    Preview Your Details
                                                </h2>
                                                <p className="mt-0.5 text-xs text-[#6c648f]">
                                                    Please review your
                                                    information before final
                                                    submission.
                                                </p>
                                            </div>
                                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                                                Ready to Submit
                                            </span>
                                        </div>

                                        <dl className="mt-4 space-y-2.5 text-xs">
                                            <div className="flex items-center justify-between rounded-xl border border-[#e9e2f8] bg-white px-3.5 py-2.5">
                                                <dt className="text-[#6c648f]">
                                                    Country
                                                </dt>
                                                <dd className="font-semibold text-[#251e45]">
                                                    {data.country}
                                                </dd>
                                            </div>
                                            <div className="flex items-center justify-between rounded-xl border border-[#e9e2f8] bg-white px-3.5 py-2.5">
                                                <dt className="text-[#6c648f]">
                                                    Full Name
                                                </dt>
                                                <dd className="font-semibold text-[#251e45]">
                                                    {data.name}
                                                </dd>
                                            </div>
                                            <div className="flex items-center justify-between rounded-xl border border-[#e9e2f8] bg-white px-3.5 py-2.5">
                                                <dt className="text-[#6c648f]">
                                                    Email Address
                                                </dt>
                                                <dd className="flex items-center gap-2 font-semibold text-[#251e45]">
                                                    <span>{data.email}</span>
                                                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                                        Verified ✓
                                                    </span>
                                                </dd>
                                            </div>
                                            <div className="flex items-center justify-between rounded-xl border border-[#e9e2f8] bg-white px-3.5 py-2.5">
                                                <dt className="text-[#6c648f]">
                                                    Password
                                                </dt>
                                                <dd className="font-mono text-[#4c4270]">
                                                    ••••••••
                                                </dd>
                                            </div>
                                            <div className="flex items-center justify-between rounded-xl border border-[#e9e2f8] bg-white px-3.5 py-2.5">
                                                <dt className="text-[#6c648f]">
                                                    Security Captcha
                                                </dt>
                                                <dd className="font-mono font-semibold text-[#7c3aed]">
                                                    {data.captcha}
                                                </dd>
                                            </div>
                                        </dl>
                                    </div>

                                    <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPreview(false)
                                            }
                                            disabled={processing}
                                            className="flex h-12 shrink-0 items-center justify-center rounded-full border border-[#dfd6f5] bg-[#faf8ff] px-6 text-xs font-semibold text-[#4c1d95] transition hover:bg-purple-50 disabled:opacity-50"
                                        >
                                            ← Edit Details
                                        </button>
                                        <GlowButton
                                            loading={processing}
                                            loadingText="Submitting registration..."
                                        >
                                            Final Submit &amp; Register
                                        </GlowButton>
                                    </div>
                                </form>
                            ) : (
                                <form
                                    onSubmit={handleOpenPreview}
                                    className="space-y-4"
                                >
                                {/* 1 & 2. Country & Full Name */}
                                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="country"
                                            className="mb-1.5 block text-xs font-semibold text-[#4c4270]"
                                        >
                                            Country
                                        </label>
                                        <CountrySelect
                                            id="country"
                                            value={data.country}
                                            onChange={(val) =>
                                                setData('country', val)
                                            }
                                            hasError={Boolean(errors.country)}
                                            variant="light"
                                            gradientBorder
                                        />
                                        {errors.country && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.country}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="name"
                                            className="mb-1.5 block text-xs font-semibold text-[#4c4270]"
                                        >
                                            Full Name
                                        </label>
                                        <div className="relative">
                                            <svg
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e84b3]"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                            >
                                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                                <circle cx="12" cy="7" r="4" />
                                            </svg>
                                            <input
                                                id="name"
                                                type="text"
                                                name="name"
                                                value={data.name}
                                                placeholder="Enter your full name"
                                                autoComplete="name"
                                                onChange={(e) => {
                                                    setData(
                                                        'name',
                                                        e.target.value.replace(/[0-9]/g, ''),
                                                    );
                                                    clearErrors('name');
                                                }}
                                                className={`h-11 w-full rounded-xl border bg-[#faf8ff] pl-10 pr-3.5 text-sm text-[#251e45] placeholder-[#9b93b8] transition focus:border-[#7c3aed] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15 ${
                                                    errors.name
                                                        ? 'border-rose-400'
                                                        : 'border-[#e4dcf7]'
                                                }`}
                                            />
                                        </div>
                                        {errors.name && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* 3. Email ID + Verify */}
                                <div>
                                    <div className="mb-1.5 flex items-center justify-between">
                                    <div className="mb-2 flex items-center justify-between">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-[#4b4372]">
                                            Verify OTP Via
                                        </span>
                                        <div className="inline-flex rounded-lg border border-[#e4dcf7] bg-[#faf8ff] p-0.5">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleChannelChange('email')
                                                }
                                                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                                                    data.verification_channel ===
                                                    'email'
                                                        ? 'bg-gradient-to-r from-[#6d28d9] to-[#c026d3] text-white shadow-sm'
                                                        : 'text-[#6c648f] hover:text-[#251e45]'
                                                }`}
                                            >
                                                Email
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleChannelChange('phone')
                                                }
                                                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                                                    data.verification_channel ===
                                                    'phone'
                                                        ? 'bg-gradient-to-r from-[#6d28d9] to-[#c026d3] text-white shadow-sm'
                                                        : 'text-[#6c648f] hover:text-[#251e45]'
                                                }`}
                                            >
                                                Mobile
                                            </button>
                                        </div>
                                    </div>
                                        <label
                                            htmlFor="email"
                                            className="block text-xs font-semibold text-[#4c4270]"
                                        >
                                            Email ID
                                        </label>
                                        {otpVerified && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                                ✓ Verified
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        <div className="relative flex-1">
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
                                                autoComplete="email"
                                                readOnly={
                                                    data.verification_channel ===
                                                        'email' && otpVerified
                                                }
                                                onChange={(e) =>
                                                    handleEmailChange(
                                                        e.target.value,
                                                    )
                                                }
                                                className={`h-11 w-full rounded-xl border bg-[#faf8ff] pl-10 pr-3.5 text-sm text-[#251e45] placeholder-[#9b93b8] transition focus:border-[#7c3aed] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15 read-only:cursor-not-allowed read-only:opacity-75 ${
                                                    emailOtpError ||
                                                    errors.email
                                                        ? 'border-rose-400'
                                                        : 'border-[#e4dcf7]'
                                                }`}
                                            />
                                        </div>
                                        {data.verification_channel ===
                                            'email' && (
                                            <button
                                                type="button"
                                                onClick={handleSendOtp}
                                                disabled={
                                                    otpSending ||
                                                    otpVerified ||
                                                    resendSeconds > 0
                                                }
                                                className="h-11 shrink-0 rounded-xl bg-gradient-to-r from-[#6d28d9] to-[#c026d3] px-4 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {otpVerified
                                                    ? 'Verified'
                                                    : otpSending
                                                      ? 'Sending...'
                                                      : resendSeconds > 0
                                                        ? `${resendSeconds}s`
                                                        : otpSent
                                                          ? 'Resend'
                                                          : 'Verify'}
                                            </button>
                                        )}
                                    </div>
                                    {(emailOtpError || errors.email) && (
                                        <p className="mt-1 text-xs font-medium text-rose-600">
                                            {emailOtpError || errors.email}
                                        </p>
                                    )}
                                    {data.verification_channel === 'email' &&
                                        otpMessage && (
                                            <p
                                                className={`mt-1 text-xs font-medium ${
                                                    otpVerified
                                                        ? 'text-emerald-700'
                                                        : 'text-[#6c648f]'
                                                }`}
                                            >
                                                {otpMessage}
                                            </p>
                                        )}
                                </div>

                                {/* 3b. Mobile Number */}
                                <div>
                                    <label
                                        htmlFor="phone"
                                        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4b4372]"
                                    >
                                        Mobile Number
                                    </label>
                                    <div className="flex gap-2">
                                        <div className="relative flex-1">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9b93b8]"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <rect
                                                    width="14"
                                                    height="20"
                                                    x="5"
                                                    y="2"
                                                    rx="2"
                                                    ry="2"
                                                />
                                                <path d="M12 18h.01" />
                                            </svg>
                                            <input
                                                id="phone"
                                                type="tel"
                                                name="phone"
                                                value={data.phone}
                                                placeholder="10-digit mobile number"
                                                autoComplete="tel"
                                                inputMode="numeric"
                                                maxLength={10}
                                                readOnly={
                                                    data.verification_channel ===
                                                        'phone' && otpVerified
                                                }
                                                onChange={(e) =>
                                                    handlePhoneChange(
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                className={`h-11 w-full rounded-xl border bg-[#faf8ff] pl-10 pr-3.5 text-sm text-[#251e45] placeholder-[#9b93b8] transition focus:border-[#7c3aed] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15 read-only:cursor-not-allowed read-only:opacity-75 ${
                                                    phoneOtpError ||
                                                    errors.phone
                                                        ? 'border-rose-400'
                                                        : 'border-[#e4dcf7]'
                                                }`}
                                            />
                                        </div>
                                        {data.verification_channel ===
                                            'phone' && (
                                            <button
                                                type="button"
                                                onClick={handleSendOtp}
                                                disabled={
                                                    otpSending ||
                                                    otpVerified ||
                                                    resendSeconds > 0
                                                }
                                                className="h-11 shrink-0 rounded-xl bg-gradient-to-r from-[#6d28d9] to-[#c026d3] px-4 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {otpVerified
                                                    ? 'Verified'
                                                    : otpSending
                                                      ? 'Sending...'
                                                      : resendSeconds > 0
                                                        ? `${resendSeconds}s`
                                                        : otpSent
                                                          ? 'Resend'
                                                          : 'Verify'}
                                            </button>
                                        )}
                                    </div>
                                    {(phoneOtpError || errors.phone) && (
                                        <p className="mt-1 text-xs font-medium text-rose-600">
                                            {phoneOtpError || errors.phone}
                                        </p>
                                    )}
                                    {data.verification_channel === 'phone' &&
                                        otpMessage && (
                                            <p
                                                className={`mt-1 text-xs font-medium ${
                                                    otpVerified
                                                        ? 'text-emerald-700'
                                                        : 'text-[#6c648f]'
                                                }`}
                                            >
                                                {otpMessage}
                                            </p>
                                        )}
                                </div>

                                {/* 4. OTP Verification Code */}
                                <div>
                                    <label
                                        htmlFor="otp"
                                        className="mb-1.5 block text-xs font-semibold text-[#4c4270]"
                                    >
                                        OTP Verification Code
                                    </label>
                                    <div className="flex gap-2">
                                        <div className="relative flex-1">
                                            <svg
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e84b3]"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                            >
                                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                                <path d="m9 12 2 2 4-4" />
                                            </svg>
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
                                                readOnly={
                                                    data.verification_channel ===
                                                        'email' && otpVerified
                                                }
                                                placeholder={
                                                    otpSent
                                                        ? 'Enter 6-digit OTP'
                                                        : 'Click Verify above to get OTP'
                                                }
                                                autoComplete="one-time-code"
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
                                                className={`h-11 w-full rounded-xl border bg-[#faf8ff] pl-10 pr-3.5 text-sm tracking-[0.2em] text-[#251e45] placeholder-[#9b93b8] placeholder:tracking-normal transition focus:border-[#7c3aed] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15 disabled:cursor-not-allowed disabled:opacity-55 ${
                                                    otpError
                                                        ? 'border-rose-400'
                                                        : 'border-[#e4dcf7]'
                                                }`}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleVerifyOtp}
                                            disabled={
                                                !otpSent ||
                                                otpVerified ||
                                                otpVerifying
                                            }
                                            className="h-11 shrink-0 rounded-xl border border-[#dfd6f5] bg-[#f5f1ff] px-4 text-xs font-semibold text-[#5b21b6] transition hover:bg-[#ebe3ff] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {otpVerified
                                                ? 'Verified ✓'
                                                : otpVerifying
                                                  ? 'Checking...'
                                                  : 'Verify OTP'}
                                        </button>
                                    </div>
                                    {otpError && (
                                        <p className="mt-1 text-xs font-medium text-rose-600">
                                            {otpError}
                                        </p>
                                    )}
                                </div>

                                {/* 5 & 6. Password & Confirm Password */}
                                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
                                                placeholder="Min 8 characters"
                                                autoComplete="new-password"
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
                                                {showPassword ? 'Hide' : 'Show'}
                                            </button>
                                        </div>
                                        {data.password && (
                                            <div className="mt-1.5 flex items-center gap-2">
                                                <div className="grid flex-1 grid-cols-4 gap-1">
                                                    {[1, 2, 3, 4].map((bar) => (
                                                        <span
                                                            key={bar}
                                                            className={`h-1 rounded-full transition-all ${
                                                                strength.score >=
                                                                bar
                                                                    ? strength.color
                                                                    : 'bg-slate-200'
                                                            }`}
                                                        />
                                                    ))}
                                                </div>
                                                <span className="text-[10px] font-medium text-[#6c648f]">
                                                    {strength.label}
                                                </span>
                                            </div>
                                        )}
                                        {errors.password && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="password_confirmation"
                                            className="mb-1.5 block text-xs font-semibold text-[#4c4270]"
                                        >
                                            Confirm Password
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
                                                onChange={(e) => {
                                                    setData(
                                                        'password_confirmation',
                                                        e.target.value,
                                                    );
                                                    clearErrors(
                                                        'password_confirmation',
                                                    );
                                                }}
                                                className={`h-11 w-full rounded-xl border bg-[#faf8ff] pl-10 pr-14 text-sm text-[#251e45] placeholder-[#9b93b8] transition focus:border-[#7c3aed] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15 ${
                                                    errors.password_confirmation
                                                        ? 'border-rose-400'
                                                        : 'border-[#e4dcf7]'
                                                }`}
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowConfirmPassword(
                                                        !showConfirmPassword,
                                                    )
                                                }
                                                aria-pressed={
                                                    showConfirmPassword
                                                }
                                                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#6c648f] transition hover:bg-purple-100/70 hover:text-[#6d28d9]"
                                            >
                                                {showConfirmPassword
                                                    ? 'Hide'
                                                    : 'Show'}
                                            </button>
                                        </div>
                                        {errors.password_confirmation && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.password_confirmation}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* 7. Security Captcha */}
                                <div>
                                    <div className="mb-1.5 flex items-center justify-between">
                                        <label
                                            htmlFor="captcha"
                                            className="block text-xs font-semibold text-[#4c4270]"
                                        >
                                            Security Captcha
                                        </label>
                                        <span className="text-[11px] font-medium text-[#6c648f]">
                                            Case-sensitive
                                        </span>
                                    </div>
                                    <div className="flex gap-2">
                                        <div className="flex h-11 shrink-0 items-center gap-2.5 rounded-xl border border-[#dfd6f5] bg-gradient-to-r from-[#2d1b69] to-[#6d28d9] px-3.5 text-sm font-bold text-[#fde68a]">
                                            <span className="select-none font-mono text-base tracking-[0.2em]">
                                                {captchaQuestion}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={handleRefreshCaptcha}
                                                aria-label="New captcha"
                                                className="rounded-lg p-1 text-white/80 transition hover:bg-white/15 hover:text-white"
                                            >
                                                <svg
                                                    className="h-4 w-4"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2.2"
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
                                            name="captcha"
                                            value={data.captcha}
                                            placeholder="Enter code (case-sensitive)"
                                            autoComplete="off"
                                            autoCapitalize="none"
                                            spellCheck={false}
                                            onChange={(e) => {
                                                setData(
                                                    'captcha',
                                                    e.target.value,
                                                );
                                                clearErrors('captcha');
                                            }}
                                            className={`h-11 w-full rounded-xl border bg-[#faf8ff] px-3.5 text-sm text-[#251e45] placeholder-[#9b93b8] transition focus:border-[#7c3aed] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15 ${
                                                errors.captcha
                                                    ? 'border-rose-400'
                                                    : 'border-[#e4dcf7]'
                                            }`}
                                        />
                                    </div>
                                    {errors.captcha && (
                                        <p className="mt-1 text-xs font-medium text-rose-600">
                                            {errors.captcha}
                                        </p>
                                    )}
                                </div>

                                {/* 8. Preview Button */}
                                <div className="pt-1.5">
                                    {previewError && (
                                        <p className="mb-2 text-center text-xs font-medium text-rose-600">
                                            {previewError}
                                        </p>
                                    )}
                                    <GlowButton
                                        loading={processing}
                                        loadingText="Creating account..."
                                        disabled={!otpVerified}
                                    >
                                        Preview &amp; Continue
                                    </GlowButton>
                                    <p className="mt-2.5 text-center text-[11px] text-[#6c648f]">
                                        {otpVerified
                                            ? 'Review your details on the next step before final submit.'
                                            : 'Verify your email with OTP above to unlock Preview.'}
                                    </p>
                                </div>
                            </form>
                            )}
                        </div>
                    </div>
                </div>

                {/* Registration Charges & Hotel Options (Final Rates) */}
                {cloud9 && (
                    <section className="mt-6 rounded-[28px] border border-white/95 bg-white/85 p-5 shadow-[0_24px_64px_rgba(124,58,237,0.12)] backdrop-blur-xl sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7c3aed]">
                                    Cloud 9 · 7–9 Jan 2028 · Birla Auditorium, Jaipur
                                </p>
                                <h2 className="mt-1 text-lg font-bold tracking-tight text-[#251e45] sm:text-xl">
                                    Registration Charges &amp; Hotel Options
                                </h2>
                            </div>
                            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800">
                                Hotel booking is optional
                            </span>
                        </div>

                        {/* Registration Charges Table */}
                        <div className="mt-4 overflow-x-auto rounded-2xl border border-[#e4dcf7]">
                            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                                <thead>
                                    <tr className="bg-[#1b1448] text-white">
                                        <th className="px-3.5 py-2.5 font-bold uppercase tracking-wide">
                                            Registration Type
                                        </th>
                                        {(cloud9.phases || []).map((phase, idx) => (
                                            <th
                                                key={phase.key}
                                                className={`px-3.5 py-2.5 text-center ${
                                                    idx === 0 ? 'bg-[#f59e0b] text-[#1b1448]' : ''
                                                }`}
                                            >
                                                <div className="font-extrabold uppercase">{phase.label}</div>
                                                <div className="mt-0.5 text-[10px] font-medium opacity-90">
                                                    {phase.subtitle}
                                                </div>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#e4dcf7] bg-white">
                                    {(cloud9.registration_types || []).map((type) => (
                                        <tr key={type.key} className="hover:bg-[#faf8ff]">
                                            <td className="px-3.5 py-2.5 font-semibold text-[#251e45]">
                                                {type.label}
                                            </td>
                                            {(cloud9.phases || []).map((phase, idx) => {
                                                const amt = Number(type.prices?.[phase.key] ?? 0);
                                                return (
                                                    <td
                                                        key={phase.key}
                                                        className={`px-3.5 py-2.5 text-center font-bold ${
                                                            idx === 0
                                                                ? 'bg-amber-50/70 text-[#251e45]'
                                                                : 'text-[#4c4270]'
                                                        }`}
                                                    >
                                                        {amt === 0
                                                            ? 'Free'
                                                            : `Rs ${amt.toLocaleString('en-IN')}`}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="mt-2 text-[11px] text-[#6c648f]">
                            ◆ Rotarian + Spouse applies to a Rotarian with a non-Rotarian spouse, or a couple who are both Rotarians.
                        </p>

                        {/* Hotel Options Table */}
                        <div className="mt-5 overflow-x-auto rounded-2xl border border-rose-200/80">
                            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                                <thead>
                                    <tr className="bg-[#be185d] text-white">
                                        <th className="px-3.5 py-2.5 font-bold uppercase tracking-wide">
                                            Hotel (Stay 7–9 Jan 2028, 2 nights)
                                        </th>
                                        <th className="px-3.5 py-2.5 font-bold uppercase">Dist.</th>
                                        <th className="px-3.5 py-2.5 font-bold uppercase">Per Room / Night</th>
                                        <th className="px-3.5 py-2.5 text-right font-bold uppercase">
                                            Total / Room (incl. GST)
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-rose-100 bg-white">
                                    {(cloud9.hotels || []).map((hotel) => (
                                        <tr key={hotel.key} className="hover:bg-rose-50/40">
                                            <td className="px-3.5 py-2.5 font-semibold text-[#251e45]">
                                                {hotel.name}
                                            </td>
                                            <td className="px-3.5 py-2.5 text-[#6c648f]">
                                                {hotel.distance}
                                            </td>
                                            <td className="px-3.5 py-2.5 text-[#4c4270]">
                                                {hotel.per_night_label}
                                            </td>
                                            <td className="px-3.5 py-2.5 text-right font-bold text-[#be185d]">
                                                Rs {Number(hotel.total_per_room || 0).toLocaleString('en-IN')}
                                            </td>
                                        </tr>
                                    ))}
                                    <tr className="bg-slate-50/80">
                                        <td colSpan={3} className="px-3.5 py-2.5 font-semibold text-[#4c4270]">
                                            Hotel not required (Own arrangement)
                                        </td>
                                        <td className="px-3.5 py-2.5 text-right font-bold text-emerald-700">
                                            Rs 0
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}
            </main>

            <footer className="relative z-10 mx-auto flex w-full max-w-[1060px] flex-col items-center justify-between gap-2.5 pt-5 text-center text-[11px] text-[#6c648f] sm:flex-row">
                <span>Rotary Conference Delegate Portal</span>
                <TechnologyPartner variant="light" />
            </footer>
        </div>
    );
}
