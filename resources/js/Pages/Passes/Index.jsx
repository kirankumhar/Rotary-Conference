import DelegateHubLayout from '@/Layouts/DelegateHubLayout';
import { Head, Link } from '@inertiajs/react';

export default function PassesIndex({
    eligible = false,
    registrationCode = null,
    paymentStatus = 'unpaid',
    passes = [],
}) {
    return (
        <>
            <Head title="My Conference Passes" />

            <DelegateHubLayout
                active="passes"
                title="My Conference Passes"
                subtitle="Digital QR entry passes for you and your accompanying guests."
            >
                {({ isLight }) => {
                    const cardClass = isLight
                        ? 'rounded-[20px] border border-slate-200/90 bg-white/90 shadow-[0_8px_32px_rgba(15,23,42,0.06)] backdrop-blur-xl'
                        : 'rounded-[20px] border border-white/15 bg-[#0c0c12]/90 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl';

                    if (!eligible) {
                        return (
                            <section className={`${cardClass} p-8 text-center`}>
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
                                    <svg
                                        className="h-7 w-7"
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
                                            rx="3"
                                        />
                                        <path d="M3 10h18M8 15h4" />
                                    </svg>
                                </div>
                                <h2
                                    className={`mt-4 text-lg font-bold ${
                                        isLight ? 'text-slate-900' : 'text-white'
                                    }`}
                                >
                                    Pass Pending Payment Confirmation
                                </h2>
                                <p
                                    className={`mx-auto mt-1.5 max-w-md text-xs leading-relaxed ${
                                        isLight
                                            ? 'text-slate-500'
                                            : 'text-[#dee6ff]/70'
                                    }`}
                                >
                                    Conference QR passes are issued only for{' '}
                                    <strong>paid</strong> registrations. Your
                                    current payment status is{' '}
                                    <span className="font-bold uppercase">
                                        {paymentStatus}
                                    </span>
                                    .
                                </p>
                                <div className="mt-5 flex justify-center gap-3">
                                    <Link
                                        href={route('registration.index')}
                                        className="rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-5 py-2.5 text-xs font-bold text-[#081230] shadow-md transition hover:brightness-105"
                                    >
                                        Complete Registration &amp; Payment
                                    </Link>
                                </div>
                            </section>
                        );
                    }

                    return (
                        <div className="space-y-4">
                            <div
                                className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs ${
                                    isLight
                                        ? 'border-emerald-200 bg-emerald-50/90 text-emerald-900'
                                        : 'border-emerald-400/30 bg-emerald-500/15 text-emerald-100'
                                }`}
                            >
                                <span>
                                    <strong>{passes.length} Active Pass{passes.length === 1 ? '' : 'es'}</strong>{' '}
                                    ready for conference entry. Present the QR code at the gate.
                                </span>
                                {registrationCode && (
                                    <span className="font-mono font-bold">
                                        {registrationCode}
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {passes.map((pass) => {
                                    const isRevoked = pass.status === 'revoked';

                                    return (
                                        <article
                                            key={pass.id}
                                            className={`${cardClass} flex flex-col overflow-hidden`}
                                        >
                                            <div className="bg-gradient-to-br from-[#2a1650] via-[#4c1d95] to-[#7c3aed] px-5 py-4 text-white">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                                                        {pass.category_label ||
                                                            pass.pass_type}
                                                    </span>
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                            isRevoked
                                                                ? 'bg-rose-500/30 text-rose-100'
                                                                : 'bg-emerald-400/25 text-emerald-100'
                                                        }`}
                                                    >
                                                        {pass.status}
                                                    </span>
                                                </div>
                                                <h3 className="mt-2.5 truncate text-base font-bold">
                                                    {pass.holder_name}
                                                </h3>
                                                {pass.club_name && (
                                                    <p className="truncate text-[11px] text-white/75">
                                                        {pass.club_name}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex flex-1 flex-col items-center p-5 text-center">
                                                <div className="rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm">
                                                    <img
                                                        src={pass.qr_data_uri}
                                                        alt={`QR code for ${pass.holder_name}`}
                                                        className="h-44 w-44 object-contain"
                                                    />
                                                </div>

                                                <p
                                                    className={`mt-3 font-mono text-sm font-extrabold tracking-wide ${
                                                        isLight
                                                            ? 'text-[#3b2d86]'
                                                            : 'text-[#f2bd48]'
                                                    }`}
                                                >
                                                    {pass.pass_number}
                                                </p>

                                                {pass.dietary_restriction && (
                                                    <span
                                                        className={`mt-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                                            isLight
                                                                ? 'bg-slate-100 text-slate-700'
                                                                : 'bg-white/10 text-white/85'
                                                        }`}
                                                    >
                                                        {pass.dietary_restriction}
                                                    </span>
                                                )}

                                                <div className="mt-auto w-full pt-4">
                                                    {!isRevoked ? (
                                                        <a
                                                            href={pass.pdf_url}
                                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-4 py-2.5 text-xs font-bold text-[#081230] shadow-sm transition hover:brightness-105"
                                                        >
                                                            Download PDF Pass
                                                        </a>
                                                    ) : (
                                                        <div className="rounded-xl border border-rose-300/40 bg-rose-500/10 py-2 text-xs font-semibold text-rose-400">
                                                            Pass Revoked
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        </div>
                    );
                }}
            </DelegateHubLayout>
        </>
    );
}
