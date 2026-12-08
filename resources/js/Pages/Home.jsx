import CountrySelect from '@/Components/CountrySelect';
import GlowButton from '@/Components/GlowButton';
import JaipurScene from '@/Components/JaipurScene';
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

export default function Home({ canLogin, captchaQuestion: initialCaptcha }) {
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
            toast.info(response.data.message, 'OTP Sent');
        } catch (error) {
            const validationErrors = error.response?.data?.errors;
            const errMsg =
                validationErrors?.email?.[0] ||
                error.response?.data?.message ||
                'Could not send OTP. Please try again.';
            setEmailOtpError(errMsg);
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
        <div className="relative flex min-h-screen flex-col justify-between bg-[#2a1650] px-4 py-6 text-white sm:px-6 lg:px-8">
            <Head title="Conference Registration" />

            <JaipurScene />

            {/* Top Floating Header */}
            <header className="relative z-10 mx-auto flex w-full max-w-[1060px] items-center justify-between pb-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-14 items-center justify-center rounded-2xl border border-white/25 bg-white/95 px-3 py-1.5 shadow-lg backdrop-blur-md">
                        <img
                            src="/images/Cloud%209%20Logo.png"
                            alt="Cloud 9 Logo"
                            className="h-11 w-auto object-contain"
                        />
                    </div>
                    <div>
                        <p className="text-sm font-bold tracking-tight text-white">
                            Rotary Conference
                        </p>
                        <p className="text-[11px] text-white/75">
                            Delegate Registration Portal
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    {auth.user ? (
                        <Link
                            href={route('dashboard')}
                            className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white px-4 py-2 text-xs font-semibold text-[#2a1650] shadow-lg transition hover:-translate-y-0.5"
                        >
                            Go to Dashboard
                            <span>→</span>
                        </Link>
                    ) : (
                        canLogin && (
                            <Link
                                href={route('login')}
                                className="glass-gradient-btn group relative inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-medium text-white shadow-[0_8px_24px_rgba(18,7,48,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/25 hover:shadow-[0_12px_30px_rgba(255,216,107,0.32)]"
                            >
                                <span className="text-white/85">
                                    Already registered?
                                </span>
                                <span className="font-semibold text-[#ffd86b]">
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
                <div
                    className="overflow-hidden rounded-[28px] border border-white/30 p-3 shadow-[0_32px_90px_rgba(18,7,48,0.65)]"
                    style={{
                        background:
                            'linear-gradient(145deg, rgba(255,255,255,0.16), rgba(255,255,255,0.05)), rgba(28,12,64,0.42)',
                        backdropFilter: 'blur(22px) saturate(150%)',
                        WebkitBackdropFilter: 'blur(22px) saturate(150%)',
                    }}
                >
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                        {/* Left Editorial & Live Progress Panel */}
                        <div className="flex flex-col justify-between rounded-[22px] border border-white/15 bg-[#1b0d3e]/55 p-6 sm:p-8 lg:col-span-5">
                            <div>
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#ffd86b]">
                                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#9af0d0]" />
                                    DELEGATE ONBOARDING
                                </div>

                                <h1 className="mt-5 text-2xl font-bold leading-tight tracking-tight text-white sm:text-[32px]">
                                    Begin Your Conference Journey
                                </h1>
                                <p className="mt-3 text-sm leading-relaxed text-white/75">
                                    Create your attendee account in under a
                                    minute with instant email OTP verification.
                                </p>
                            </div>

                            {/* Live 3-Step Tracker */}
                            <div className="mt-7 space-y-3">
                                <div
                                    className={`flex items-start gap-3.5 rounded-2xl border p-3.5 transition ${
                                        basicInfoDone
                                            ? 'border-emerald-300/40 bg-emerald-400/10'
                                            : 'border-white/15 bg-white/5'
                                    }`}
                                >
                                    <div
                                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                                            basicInfoDone
                                                ? 'bg-emerald-400 text-[#1b0d3e]'
                                                : 'bg-white/15 text-white'
                                        }`}
                                    >
                                        {basicInfoDone ? '✓' : '1'}
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-white">
                                            Basic Profile
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-white/70">
                                            Select your country and enter your
                                            full name.
                                        </p>
                                    </div>
                                </div>

                                <div
                                    className={`flex items-start gap-3.5 rounded-2xl border p-3.5 transition ${
                                        otpVerified
                                            ? 'border-emerald-300/40 bg-emerald-400/10'
                                            : 'border-white/15 bg-white/5'
                                    }`}
                                >
                                    <div
                                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                                            otpVerified
                                                ? 'bg-emerald-400 text-[#1b0d3e]'
                                                : 'bg-white/15 text-white'
                                        }`}
                                    >
                                        {otpVerified ? '✓' : '2'}
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-white">
                                            Email OTP Verification
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-white/70">
                                            {otpVerified
                                                ? 'Your email is verified and ready.'
                                                : 'Verify your email with a 6-digit code.'}
                                        </p>
                                    </div>
                                </div>

                                <div
                                    className={`flex items-start gap-3.5 rounded-2xl border p-3.5 transition ${
                                        securityDone
                                            ? 'border-emerald-300/40 bg-emerald-400/10'
                                            : 'border-white/15 bg-white/5'
                                    }`}
                                >
                                    <div
                                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                                            securityDone
                                                ? 'bg-emerald-400 text-[#1b0d3e]'
                                                : 'bg-white/15 text-white'
                                        }`}
                                    >
                                        {securityDone ? '✓' : '3'}
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-white">
                                            Password &amp; Security Check
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-white/70">
                                            Set a strong password and solve the
                                            captcha.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-7 hidden border-t border-white/15 pt-4 text-[11px] text-white/65 lg:block">
                                After registration, log in to complete your
                                conference details and download your pass.
                            </div>
                        </div>

                        {/* Right Registration Form Panel */}
                        <div className="rounded-[22px] border border-white/15 bg-white/[0.08] p-5 sm:p-8 lg:col-span-7">
                            {/* Form Progress Bar */}
                            <div className="mb-6">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-semibold text-white">
                                        {showPreview
                                            ? 'Review & Final Submit'
                                            : 'Conference Registration'}
                                    </span>
                                    <span className="font-medium text-[#ffd86b]">
                                        {showPreview
                                            ? 'Step 2 of 2 · Preview'
                                            : `${completionPercent}% complete`}
                                    </span>
                                </div>
                                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-[#ffd86b] via-[#f3a79b] to-[#9af0d0] transition-all duration-500"
                                        style={{
                                            width: `${showPreview ? 100 : completionPercent}%`,
                                        }}
                                    />
                                </div>
                            </div>

                            {showPreview ? (
                                <form onSubmit={submit} className="space-y-4">
                                    <div className="rounded-2xl border border-[#ffd86b]/35 bg-[#1b0d3e]/65 p-5">
                                        <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
                                            <div>
                                                <h2 className="text-base font-bold text-white">
                                                    Preview Your Details
                                                </h2>
                                                <p className="mt-0.5 text-xs text-white/70">
                                                    Please review your
                                                    information before final
                                                    submission.
                                                </p>
                                            </div>
                                            <span className="rounded-full border border-emerald-300/40 bg-emerald-400/15 px-3 py-1 text-[11px] font-semibold text-[#9af0d0]">
                                                Ready to Submit
                                            </span>
                                        </div>

                                        <dl className="mt-4 space-y-2.5 text-xs">
                                            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                                                <dt className="text-white/65">
                                                    Account Type
                                                </dt>
                                                <dd className="font-semibold uppercase text-[#ffd86b]">
                                                    {data.role === 'club' ? 'Club' : 'Delegate'}
                                                </dd>
                                            </div>
                                            {data.role === 'club' && (
                                                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                                                    <dt className="text-white/65">
                                                        Club Name
                                                    </dt>
                                                    <dd className="font-semibold text-white">
                                                        {data.club_name}
                                                        {data.club_id ? ` (${data.club_id})` : ''}
                                                    </dd>
                                                </div>
                                            )}
                                            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                                                <dt className="text-white/65">
                                                    Country
                                                </dt>
                                                <dd className="font-semibold text-white">
                                                    {data.country}
                                                </dd>
                                            </div>
                                            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                                                <dt className="text-white/65">
                                                    Full Name
                                                </dt>
                                                <dd className="font-semibold text-white">
                                                    {data.name}
                                                </dd>
                                            </div>
                                            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                                                <dt className="text-white/65">
                                                    Email Address
                                                </dt>
                                                <dd className="flex items-center gap-2 font-semibold text-white">
                                                    <span>{data.email}</span>
                                                    <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-[#9af0d0]">
                                                        Verified ✓
                                                    </span>
                                                </dd>
                                            </div>
                                            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                                                <dt className="text-white/65">
                                                    Password
                                                </dt>
                                                <dd className="font-mono text-white/85">
                                                    ••••••••
                                                </dd>
                                            </div>
                                            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                                                <dt className="text-white/65">
                                                    Security Captcha
                                                </dt>
                                                <dd className="font-mono font-semibold text-[#ffd86b]">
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
                                            className="flex h-12 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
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
                                {/* Account Type: Delegate vs Club */}
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-[#4c4270]">
                                        Register As
                                    </label>
                                    <div className="grid grid-cols-2 rounded-xl border border-[#e4dcf7] bg-[#f5f1ff] p-1">
                                        {[
                                            { key: 'delegate', label: 'Delegate' },
                                            { key: 'club', label: 'Club' },
                                        ].map((item) => (
                                            <button
                                                key={item.key}
                                                type="button"
                                                onClick={() => {
                                                    setData('role', item.key);
                                                    clearErrors('club_name');
                                                }}
                                                className={`rounded-lg py-2 text-xs font-semibold transition ${
                                                    data.role === item.key
                                                        ? 'bg-gradient-to-r from-[#6d28d9] to-[#c026d3] text-white shadow-sm'
                                                        : 'text-[#6c648f] hover:text-[#251e45]'
                                                }`}
                                            >
                                                {item.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {data.role === 'club' && (
                                    <div className="grid grid-cols-1 gap-3.5 rounded-2xl border border-[#e4dcf7] bg-[#faf8ff] p-3.5 sm:grid-cols-2">
                                        <div>
                                            <label
                                                htmlFor="club_name"
                                                className="mb-1.5 block text-xs font-semibold text-[#4c4270]"
                                            >
                                                Rotary / Rotaract Club Name <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                id="club_name"
                                                type="text"
                                                value={data.club_name}
                                                onChange={(e) => {
                                                    setData('club_name', e.target.value);
                                                    clearErrors('club_name');
                                                }}
                                                placeholder="Enter Club name"
                                                className="h-11 w-full rounded-xl border border-[#e4dcf7] bg-white px-3.5 text-sm text-[#251e45] placeholder-[#9b93b8] focus:border-[#7c3aed] focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15"
                                            />
                                            {errors.club_name && (
                                                <p className="mt-1 text-xs font-medium text-rose-600">
                                                    {errors.club_name}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label
                                                htmlFor="club_id"
                                                className="mb-1.5 block text-xs font-semibold text-[#4c4270]"
                                            >
                                                Rotary Club ID
                                            </label>
                                            <input
                                                id="club_id"
                                                type="text"
                                                value={data.club_id}
                                                onChange={(e) => setData('club_id', e.target.value)}
                                                placeholder="Optional Club ID"
                                                className="h-11 w-full rounded-xl border border-[#e4dcf7] bg-white px-3.5 text-sm text-[#251e45] placeholder-[#9b93b8] focus:border-[#7c3aed] focus:outline-none focus:ring-4 focus:ring-[#7c3aed]/15"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* 1 & 2. Country & Full Name */}
                                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="country"
                                            className="mb-1.5 block text-xs font-medium text-white/90"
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
                                            variant="glass"
                                            gradientBorder
                                        />
                                        {errors.country && (
                                            <p className="mt-1 text-xs font-medium text-[#ffe39a]">
                                                {errors.country}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="name"
                                            className="mb-1.5 block text-xs font-medium text-white/90"
                                        >
                                            Full Name
                                        </label>
                                        <div className="relative">
                                            <svg
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70"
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
                                                        e.target.value,
                                                    );
                                                    clearErrors('name');
                                                }}
                                                className={`h-11 w-full rounded-xl border bg-white/[0.12] pl-10 pr-3.5 text-sm text-white placeholder-white/60 transition focus:border-white focus:bg-white/[0.2] focus:outline-none focus:ring-4 focus:ring-white/15 ${
                                                    errors.name
                                                        ? 'border-[#ffe39a]'
                                                        : 'border-white/25'
                                                }`}
                                            />
                                        </div>
                                        {errors.name && (
                                            <p className="mt-1 text-xs font-medium text-[#ffe39a]">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* 3. Email ID + Verify */}
                                <div>
                                    <div className="mb-1.5 flex items-center justify-between">
                                        <label
                                            htmlFor="email"
                                            className="block text-xs font-medium text-white/90"
                                        >
                                            Email ID
                                        </label>
                                        {otpVerified && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#9af0d0]">
                                                ✓ Verified
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        <div className="relative flex-1">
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
                                                autoComplete="email"
                                                readOnly={otpVerified}
                                                onChange={(e) =>
                                                    handleEmailChange(
                                                        e.target.value,
                                                    )
                                                }
                                                className={`h-11 w-full rounded-xl border bg-white/[0.12] pl-10 pr-3.5 text-sm text-white placeholder-white/60 transition focus:border-white focus:bg-white/[0.2] focus:outline-none focus:ring-4 focus:ring-white/15 read-only:cursor-not-allowed read-only:opacity-75 ${
                                                    emailOtpError ||
                                                    errors.email
                                                        ? 'border-[#ffe39a]'
                                                        : 'border-white/25'
                                                }`}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleSendOtp}
                                            disabled={
                                                otpSending ||
                                                otpVerified ||
                                                resendSeconds > 0
                                            }
                                            className="h-11 shrink-0 rounded-xl border border-white/20 bg-[#1b0d3e] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#311b69] disabled:cursor-not-allowed disabled:opacity-50"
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
                                    </div>
                                    {(emailOtpError || errors.email) && (
                                        <p className="mt-1 text-xs font-medium text-[#ffe39a]">
                                            {emailOtpError || errors.email}
                                        </p>
                                    )}
                                    {otpMessage && (
                                        <p
                                            className={`mt-1 text-xs font-medium ${
                                                otpVerified
                                                    ? 'text-[#9af0d0]'
                                                    : 'text-white/85'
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
                                        className="mb-1.5 block text-xs font-medium text-white/90"
                                    >
                                        OTP Verification Code
                                    </label>
                                    <div className="flex gap-2">
                                        <div className="relative flex-1">
                                            <svg
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70"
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
                                                readOnly={otpVerified}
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
                                                className={`h-11 w-full rounded-xl border bg-white/[0.12] pl-10 pr-3.5 text-sm tracking-[0.2em] text-white placeholder-white/60 placeholder:tracking-normal transition focus:border-white focus:bg-white/[0.2] focus:outline-none focus:ring-4 focus:ring-white/15 disabled:cursor-not-allowed disabled:opacity-55 ${
                                                    otpError
                                                        ? 'border-[#ffe39a]'
                                                        : 'border-white/25'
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
                                            className="h-11 shrink-0 rounded-xl border border-white/30 bg-white/15 px-4 text-xs font-semibold text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {otpVerified
                                                ? 'Verified ✓'
                                                : otpVerifying
                                                  ? 'Checking...'
                                                  : 'Verify OTP'}
                                        </button>
                                    </div>
                                    {otpError && (
                                        <p className="mt-1 text-xs font-medium text-[#ffe39a]">
                                            {otpError}
                                        </p>
                                    )}
                                </div>

                                {/* 5 & 6. Password & Confirm Password */}
                                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
                                                placeholder="Min 8 characters"
                                                autoComplete="new-password"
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
                                                                    : 'bg-white/15'
                                                            }`}
                                                        />
                                                    ))}
                                                </div>
                                                <span className="text-[10px] font-medium text-white/75">
                                                    {strength.label}
                                                </span>
                                            </div>
                                        )}
                                        {errors.password && (
                                            <p className="mt-1 text-xs font-medium text-[#ffe39a]">
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="password_confirmation"
                                            className="mb-1.5 block text-xs font-medium text-white/90"
                                        >
                                            Confirm Password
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
                                                className={`h-11 w-full rounded-xl border bg-white/[0.12] pl-10 pr-14 text-sm text-white placeholder-white/60 transition focus:border-white focus:bg-white/[0.2] focus:outline-none focus:ring-4 focus:ring-white/15 ${
                                                    errors.password_confirmation
                                                        ? 'border-[#ffe39a]'
                                                        : 'border-white/25'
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
                                                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-[11px] font-semibold text-white/90 transition hover:bg-white/15"
                                            >
                                                {showConfirmPassword
                                                    ? 'Hide'
                                                    : 'Show'}
                                            </button>
                                        </div>
                                        {errors.password_confirmation && (
                                            <p className="mt-1 text-xs font-medium text-[#ffe39a]">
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
                                            className="block text-xs font-medium text-white/90"
                                        >
                                            Security Captcha
                                        </label>
                                        <span className="text-[11px] font-medium text-white/70">
                                            Case-sensitive
                                        </span>
                                    </div>
                                    <div className="flex gap-2">
                                        <div className="flex h-11 shrink-0 items-center gap-2.5 rounded-xl border border-white/20 bg-[#1b0d3e] px-3.5 text-sm font-bold text-[#ffd86b]">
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
                                            className={`h-11 w-full rounded-xl border bg-white/[0.12] px-3.5 text-sm text-white placeholder-white/60 transition focus:border-white focus:bg-white/[0.2] focus:outline-none focus:ring-4 focus:ring-white/15 ${
                                                errors.captcha
                                                    ? 'border-[#ffe39a]'
                                                    : 'border-white/25'
                                            }`}
                                        />
                                    </div>
                                    {errors.captcha && (
                                        <p className="mt-1 text-xs font-medium text-[#ffe39a]">
                                            {errors.captcha}
                                        </p>
                                    )}
                                </div>

                                {/* 8. Preview Button */}
                                <div className="pt-1.5">
                                    {previewError && (
                                        <p className="mb-2 text-center text-xs font-medium text-[#ffe39a]">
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
                                    <p className="mt-2.5 text-center text-[11px] text-white/75">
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
            </main>

            <footer className="relative z-10 mx-auto flex w-full max-w-[1060px] flex-col items-center justify-between gap-2.5 pt-5 text-center text-[11px] text-white/65 sm:flex-row">
                <span>Rotary Conference Delegate Portal</span>
                <TechnologyPartner variant="dark" />
            </footer>
        </div>
    );
}
