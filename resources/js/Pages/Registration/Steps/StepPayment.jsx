import { formatInrAmount } from '@/Utils/cloud9Validation';
import { router } from '@inertiajs/react';
import axios from 'axios';
import { useState } from 'react';

function loadAtomScript(src) {
    return new Promise((resolve, reject) => {
        if (window.AtomPaynetz) {
            resolve();
            return;
        }
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
            existing.addEventListener('load', () => resolve());
            existing.addEventListener('error', () => reject(new Error('Failed to load NTT ATOM checkout script.')));
            return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load NTT ATOM checkout script.'));
        document.body.appendChild(script);
    });
}

export default function StepPayment({ registration, isLight = true, onGoToStep }) {
    const [initiating, setInitiating] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [error, setError] = useState(() => {
        if (typeof window === 'undefined') return '';
        const statusParam = new URLSearchParams(window.location.search).get('payment_status');
        if (statusParam === 'failed') return 'Payment was not successful. Please try again.';
        if (statusParam === 'cancelled') return 'Payment was cancelled. You can retry anytime.';
        if (statusParam === 'error') return 'Payment verification failed. Please contact support if amount was debited.';
        return '';
    });
    const [simData, setSimData] = useState(null);
    const [simSubmitting, setSimSubmitting] = useState(false);
    const [acceptedPolicies, setAcceptedPolicies] = useState(
        Boolean(registration?.accepted_policies_at),
    );

    const isPaid = registration?.payment_status === 'paid';
    const isReviewRequired = registration?.status === 'review_required';
    const regCharge = Number(registration?.registration_charge || 0);
    const hotelAmount = Number(registration?.hotel_amount || 0);
    const totalAmount = Number(registration?.total_amount || 0);
    const payments = registration?.payments || [];
    const hasPendingGatewayPayment = payments.some(
        (payment) =>
            ['initiated', 'pending'].includes(payment.status) &&
            payment.merchant_txn_id &&
            payment.payment_mode !== 'simulator',
    );

    const handlePayNow = async () => {
        if (!acceptedPolicies) {
            setError('Please accept the Terms & Conditions and Cancellation & Refund Policy before proceeding to payment.');
            return;
        }

        setError('');
        setInitiating(true);
        try {
            const { data } = await axios.post(route('ntt-atom.initiate'), {
                accepted_policies: acceptedPolicies,
            });

            if (data.mode === 'simulator') {
                setSimData(data);
                return;
            }

            await loadAtomScript(data.checkoutJs);
            if (!window.AtomPaynetz) {
                throw new Error('NTT ATOM checkout could not be initialized.');
            }

            new window.AtomPaynetz(
                {
                    atomTokenId: data.atomTokenId,
                    merchId: data.merchId,
                    custEmail: data.custEmail,
                    custMobile: data.custMobile,
                    returnUrl: data.returnUrl,
                },
                data.atomEnv || 'uat',
            );
        } catch (err) {
            const msg =
                err?.response?.data?.message ||
                err?.message ||
                'Unable to start payment. Please try again.';
            setError(msg);
        } finally {
            setInitiating(false);
        }
    };

    const handleSimulate = (outcome) => {
        if (!simData?.paymentId) return;
        setSimSubmitting(true);
        router.post(
            route('ntt-atom.simulate'),
            {
                payment_id: simData.paymentId,
                outcome,
            },
            {
                preserveScroll: true,
                onFinish: () => {
                    setSimSubmitting(false);
                    setSimData(null);
                },
            },
        );
    };

    const handleVerifyStatus = async () => {
        setError('');
        setVerifying(true);
        try {
            const { data } = await axios.post(route('ntt-atom.verify'));
            if (data.changed || data.status === 'success') {
                router.reload({ preserveScroll: true });
                return;
            }
            setError(data.message || 'Payment status is still pending. Please try again shortly.');
        } catch (err) {
            setError(
                err?.response?.data?.message ||
                    err?.message ||
                    'Unable to verify payment status. Please try again shortly.',
            );
        } finally {
            setVerifying(false);
        }
    };

    return (
        <div className="space-y-5">
            <div>
                <div className={`text-[11px] font-bold uppercase tracking-[0.12em] ${isLight ? 'text-[#9333ea]' : 'text-[#f472b6]'}`}>
                    Step 5 of 5
                </div>
                <h2 className="mt-1.5 text-[22px] font-bold tracking-tight">
                    Payment &amp; confirmation
                </h2>
                <p className={`mt-1 text-sm ${isLight ? 'text-[#6b6f93]' : 'text-[#a4abd0]'}`}>
                    Full payment is required in a single transaction via NTT ATOM Payment Gateway.
                </p>
            </div>

            {isReviewRequired ? (
                <div
                    className={`rounded-2xl border p-5 ${
                        isLight
                            ? 'border-amber-200 bg-amber-50/90 text-amber-950'
                            : 'border-amber-300/30 bg-amber-300/10 text-[#eef2ff]'
                    }`}
                >
                    <span className="inline-block rounded-full bg-amber-600 px-3 py-0.5 text-[11px] font-bold text-white">
                        Payment Received — Review Pending
                    </span>
                    <h3 className="mt-2 text-lg font-bold">
                        Please do not retry this payment.
                    </h3>
                    <p className={`mt-1 text-sm ${isLight ? 'text-amber-900' : 'text-[#cbd5f5]'}`}>
                        The received amount does not match the current registration total. Our team needs to review it before confirming your registration.
                    </p>
                </div>
            ) : isPaid ? (
                <div
                    className={`rounded-2xl border p-5 ${
                        isLight
                            ? 'border-emerald-200 bg-emerald-50/90 text-emerald-950'
                            : 'border-[#34d399]/35 bg-[#34d399]/10 text-[#eef2ff]'
                    }`}
                >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <span className="inline-block rounded-full bg-emerald-600 px-3 py-0.5 text-[11px] font-bold text-white">
                                Payment Confirmed ✓
                            </span>
                            <h3 className="mt-2 text-lg font-bold">
                                Registration No: {registration.registration_code}
                            </h3>
                            <p className={`mt-0.5 text-xs ${isLight ? 'text-emerald-800' : 'text-[#cbd5f5]'}`}>
                                Total Paid: {formatInrAmount(totalAmount)} (INR)
                            </p>
                        </div>

                        <a
                            href={route('registration.confirmation-pdf')}
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
                        >
                            Download Confirmation PDF ↓
                        </a>
                    </div>
                </div>
            ) : (
                <>
                    {/* Summary Box */}
                    <div
                        className={`overflow-hidden rounded-2xl border ${
                            isLight ? 'border-[#786ec8]/20' : 'border-white/15'
                        }`}
                    >
                        <div
                            className={`flex items-center justify-between border-b px-4 py-3 text-sm ${
                                isLight ? 'border-[#786ec8]/20' : 'border-white/15'
                            }`}
                        >
                            <span className={isLight ? 'text-[#6b6f93]' : 'text-[#a4abd0]'}>
                                Registration charges
                            </span>
                            <b>{formatInrAmount(regCharge)}</b>
                        </div>
                        <div
                            className={`flex items-center justify-between border-b px-4 py-3 text-sm ${
                                isLight ? 'border-[#786ec8]/20' : 'border-white/15'
                            }`}
                        >
                            <span className={isLight ? 'text-[#6b6f93]' : 'text-[#a4abd0]'}>
                                Hotel accommodation
                            </span>
                            <b>{formatInrAmount(hotelAmount)}</b>
                        </div>
                        <div
                            className={`flex items-center justify-between px-4 py-3.5 text-base font-bold ${
                                isLight ? 'bg-[#7f7fc8]/10' : 'bg-white/[0.08]'
                            }`}
                        >
                            <span>Total payable (Full payment)</span>
                            <span>{formatInrAmount(totalAmount)}</span>
                        </div>
                    </div>

                    {error && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                            {error}
                        </div>
                    )}

                    {hasPendingGatewayPayment && (
                        <button
                            type="button"
                            disabled={verifying}
                            onClick={handleVerifyStatus}
                            className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition disabled:opacity-50 ${
                                isLight
                                    ? 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                                    : 'border-white/15 bg-white/[0.07] text-[#eef2ff] hover:bg-white/15'
                            }`}
                        >
                            {verifying ? 'Checking payment status...' : 'Check pending payment status'}
                        </button>
                    )}

                    <label
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed transition ${
                            isLight
                                ? 'border-indigo-200/80 bg-indigo-50/50 text-slate-700'
                                : 'border-white/15 bg-white/[0.05] text-[#e5e2f0]'
                        }`}
                    >
                        <input
                            type="checkbox"
                            checked={acceptedPolicies}
                            onChange={(e) => {
                                setAcceptedPolicies(e.target.checked);
                                if (e.target.checked) setError('');
                            }}
                            className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#7c3aed] focus:ring-[#7c3aed]"
                        />
                        <span>
                            I have read and agree to the{' '}
                            <a
                                href="https://rotarycloud9.in/terms-and-conditions.php"
                                target="_blank"
                                rel="noreferrer"
                                className={`font-semibold underline ${
                                    isLight ? 'text-[#4c1d95]' : 'text-[#f2bd48]'
                                }`}
                            >
                                Terms &amp; Conditions
                            </a>
                            ,{' '}
                            <a
                                href="https://rotarycloud9.in/cancellation-policy.php"
                                target="_blank"
                                rel="noreferrer"
                                className={`font-semibold underline ${
                                    isLight ? 'text-[#4c1d95]' : 'text-[#f2bd48]'
                                }`}
                            >
                                Cancellation &amp; Refund Policy
                            </a>
                            , and{' '}
                            <a
                                href="https://rotarycloud9.in/privacy-policy.php"
                                target="_blank"
                                rel="noreferrer"
                                className={`font-semibold underline ${
                                    isLight ? 'text-[#4c1d95]' : 'text-[#f2bd48]'
                                }`}
                            >
                                Privacy Policy
                            </a>
                            .
                        </span>
                    </label>

                    <div
                        className={`flex flex-wrap items-center justify-between gap-3 border-t pt-5 ${
                            isLight ? 'border-[#786ec8]/20' : 'border-white/15'
                        }`}
                    >
                        <button
                            type="button"
                            onClick={() => onGoToStep(4)}
                            className={`inline-flex items-center justify-center rounded-xl border px-4 py-2.5 text-[13px] font-bold transition ${
                                isLight
                                    ? 'border-[#786ec8]/20 bg-white/85 text-[#14163a] hover:bg-white'
                                    : 'border-white/15 bg-white/[0.07] text-[#eef2ff] hover:bg-white/15'
                            }`}
                        >
                            ← Back
                        </button>

                        <button
                            type="button"
                            disabled={initiating || totalAmount <= 0 || !acceptedPolicies}
                            onClick={handlePayNow}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#a855f7] via-[#d946ef] to-[#ec4899] px-6 py-3 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(217,70,239,0.38)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {initiating ? 'Initializing Gateway...' : `Pay ${formatInrAmount(totalAmount)} via NTT ATOM →`}
                        </button>
                    </div>
                </>
            )}

            {/* Payment Attempts Audit List */}
            {payments.length > 0 && (
                <div className="pt-2">
                    <h3 className={`mb-2 text-xs font-bold uppercase tracking-wider ${isLight ? 'text-[#6b6f93]' : 'text-[#a4abd0]'}`}>
                        Payment Attempts
                    </h3>
                    <div className="space-y-2">
                        {payments.map((p) => (
                            <div
                                key={p.id}
                                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                                    isLight
                                        ? 'border-slate-200 bg-slate-50/80 text-slate-700'
                                        : 'border-white/15 bg-white/[0.04] text-[#eef2ff]'
                                }`}
                            >
                                <div>
                                    <b className="block">{p.merchant_txn_id || `TXN #${p.id}`}</b>
                                    <span className="opacity-75">
                                        {p.gateway_txn_id ? `Gateway ID: ${p.gateway_txn_id}` : p.gateway_response_message || 'Initiated'}
                                    </span>
                                </div>
                                <div className="text-right">
                                    <b className="block">{formatInrAmount(p.amount)}</b>
                                    <span
                                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                            p.status === 'success' || p.status === 'paid'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : p.status === 'failed' || p.status === 'cancelled'
                                                  ? 'bg-rose-100 text-rose-700'
                                                  : 'bg-fuchsia-100 text-fuchsia-800'
                                        }`}
                                    >
                                        {p.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* UAT Simulator Modal (when NTT_ATOM_PASSWORD is not configured yet) */}
            {simData && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                >
                    <div
                        className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
                            isLight
                                ? 'border-slate-200 bg-white text-slate-900'
                                : 'border-white/15 bg-[#0e1d47] text-white'
                        }`}
                    >
                        <span className="inline-block rounded-full bg-fuchsia-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-fuchsia-800">
                            NTT ATOM UAT Test Simulator
                        </span>
                        <h3 className="mt-2 text-lg font-bold">Simulate Gateway Response</h3>
                        <p className={`mt-1 text-xs ${isLight ? 'text-slate-600' : 'text-[#cbd5f5]'}`}>
                            Merchant password is not set in <code>.env</code> yet, so UAT simulator is active for testing the full flow.
                        </p>

                        <div
                            className={`mt-4 space-y-1.5 rounded-xl border p-3 text-xs ${
                                isLight ? 'border-slate-200 bg-slate-50' : 'border-white/15 bg-white/5'
                            }`}
                        >
                            <div className="flex justify-between">
                                <span className="opacity-70">Merchant Txn ID:</span>
                                <b className="font-mono">{simData.merchantTxnId}</b>
                            </div>
                            <div className="flex justify-between">
                                <span className="opacity-70">Atom Token ID:</span>
                                <b className="font-mono">{simData.atomTokenId}</b>
                            </div>
                            <div className="flex justify-between">
                                <span className="opacity-70">Amount:</span>
                                <b>₹{simData.amount} INR</b>
                            </div>
                        </div>

                        <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                            <button
                                type="button"
                                disabled={simSubmitting}
                                onClick={() => setSimData(null)}
                                className={`mr-auto rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                                    isLight ? 'border-slate-200 text-slate-700' : 'border-white/15 text-white/80'
                                }`}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={simSubmitting}
                                onClick={() => handleSimulate('failed')}
                                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                            >
                                Simulate Failed
                            </button>
                            <button
                                type="button"
                                disabled={simSubmitting}
                                onClick={() => handleSimulate('success')}
                                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                                {simSubmitting ? 'Processing...' : 'Simulate Success ✓'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
