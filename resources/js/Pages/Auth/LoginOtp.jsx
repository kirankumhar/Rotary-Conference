import JaipurScene from '@/Components/JaipurScene';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function LoginOtp({ email, status }) {
    const [resendSeconds, setResendSeconds] = useState(30);
    const [resending, setResending] = useState(false);

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        email: email || '',
        otp: '',
        remember: false,
    });

    useEffect(() => {
        if (resendSeconds <= 0) return;

        const timer = setInterval(() => {
            setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, [resendSeconds]);

    const submit = (e) => {
        e.preventDefault();

        post(route('login.otp.verify'));
    };

    const handleResend = () => {
        setResending(true);
        router.post(
            route('login.otp.send'),
            { email: data.email },
            {
                preserveScroll: true,
                onSuccess: () => setResendSeconds(30),
                onFinish: () => setResending(false),
            },
        );
    };

    return (
        <div className="relative grid min-h-screen place-items-center overflow-x-hidden bg-[#2a1650] p-6 text-white">
            <Head title="Verify Login OTP" />

            <JaipurScene />

            {/* Frosted Glass OTP Verification Card */}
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
                    Verify OTP
                </h1>
                <p className="mb-6 mt-1 text-center text-xs text-white/80">
                    Rotary Conference Portal
                </p>

                {status && (
                    <div className="mb-4 rounded-2xl border border-white/40 bg-white/15 px-3.5 py-2.5 text-center text-xs font-medium text-[#9af0d0]">
                        {status}
                    </div>
                )}

                <form onSubmit={submit}>
                    {/* Email Field (Read-only with Change link) */}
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
                                readOnly
                                className="h-[50px] w-full cursor-not-allowed rounded-full border border-white/35 bg-white/10 pl-5 pr-20 text-sm text-white/90 focus:outline-none"
                            />
                            <Link
                                href={route('login')}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#ffe39a] hover:underline"
                            >
                                Change
                            </Link>
                        </div>
                        {errors.email && (
                            <p className="ml-5 mt-1.5 text-xs font-medium text-[#ffe39a]">
                                {errors.email}
                            </p>
                        )}
                    </div>

                    {/* OTP Field */}
                    <div className="mb-4">
                        <div className="relative">
                            <label className="sr-only" htmlFor="otp">
                                OTP
                            </label>
                            <input
                                id="otp"
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                name="otp"
                                value={data.otp}
                                placeholder="Enter 6-digit OTP"
                                autoComplete="one-time-code"
                                autoFocus
                                onChange={(e) => {
                                    setData(
                                        'otp',
                                        e.target.value.replace(/\D/g, ''),
                                    );
                                    clearErrors('otp');
                                }}
                                className={`h-[50px] w-full rounded-full border bg-white/15 pl-5 pr-28 text-sm tracking-widest text-white placeholder-white/85 transition focus:border-white focus:bg-white/20 focus:outline-none focus:ring-4 focus:ring-white/20 ${
                                    errors.otp
                                        ? 'border-[#ffe39a]'
                                        : 'border-white/35'
                                }`}
                            />
                            <button
                                type="button"
                                onClick={handleResend}
                                disabled={resending || resendSeconds > 0}
                                className="absolute right-2.5 top-2 h-[34px] rounded-full px-3 text-xs font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {resending
                                    ? 'Sending...'
                                    : resendSeconds > 0
                                      ? `${resendSeconds}s`
                                      : 'Resend'}
                            </button>
                        </div>
                        {errors.otp && (
                            <p className="ml-5 mt-1.5 text-xs font-medium text-[#ffe39a]">
                                {errors.otp}
                            </p>
                        )}
                    </div>

                    {/* Remember me */}
                    <div className="mb-5 flex items-center justify-between text-xs">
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
                    </div>

                    {/* Verify & Login Button */}
                    <button
                        type="submit"
                        disabled={processing}
                        className="h-[50px] w-full rounded-full bg-white text-[15px] font-semibold text-[#3a1a66] shadow-[0_10px_22px_rgba(25,8,60,.3)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(25,8,60,.38)] active:translate-y-0 disabled:cursor-progress disabled:opacity-75"
                    >
                        {processing ? 'Verifying...' : 'Verify & Login'}
                    </button>
                </form>

                {/* Bottom option: Login with password */}
                <div className="mt-4 text-center">
                    <Link
                        href={route('login', {
                            mode: 'password',
                            email: data.email,
                        })}
                        className="text-xs font-semibold text-white/95 underline-offset-4 transition hover:underline"
                    >
                        Login with password
                    </Link>
                </div>
            </main>
        </div>
    );
}
