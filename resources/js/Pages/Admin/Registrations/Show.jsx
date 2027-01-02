import AdminHubLayout from '@/Layouts/AdminHubLayout';
import { formatInrAmount } from '@/Utils/cloud9Validation';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

function getInitials(name = 'D') {
    return (
        name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0].toUpperCase())
            .join('') || 'D'
    );
}

function formatDateTime(value) {
    if (!value) return '—';
    try {
        return new Date(value).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    } catch {
        return value;
    }
}

function formatDateOnly(value) {
    if (!value) return '—';
    try {
        return new Date(value).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    } catch {
        return value;
    }
}

function humanize(value) {
    if (!value) return '—';
    return String(value)
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
}

function guestTypeBadge(guest) {
    const type = (guest.guest_type || guest.relationship || 'guest').toLowerCase();
    if (type.includes('spouse')) {
        return { label: 'Spouse', cls: 'bg-purple-100 text-purple-800' };
    }
    if (type.includes('child')) {
        return { label: 'Child', cls: 'bg-sky-100 text-sky-800' };
    }
    if (type.includes('rotaract')) {
        return { label: 'Rotaractor', cls: 'bg-teal-100 text-teal-800' };
    }
    if (type.includes('non_rotarian') || type.includes('non-rotarian')) {
        return { label: 'Non-Rotarian', cls: 'bg-amber-100 text-amber-800' };
    }
    return { label: guest.relationship || 'Guest', cls: 'bg-slate-100 text-slate-700' };
}

function paymentStatusBadge(status) {
    const s = String(status || 'pending').toLowerCase();
    if (s === 'paid' || s === 'success' || s === 'completed') {
        return 'bg-emerald-500 text-white';
    }
    if (s === 'failed' || s === 'cancelled') {
        return 'bg-rose-500 text-white';
    }
    return 'bg-[#49328a] text-white';
}

function TimelineCard({
    icon,
    title,
    subtitle,
    badgeLabel,
    badgeTone = 'done',
    tint = 'bg-[#f4f1fb]',
    iconBg = 'bg-[#e9e3f8] text-[#49328a]',
    isLast = false,
    children,
}) {
    const badgeCls =
        badgeTone === 'done'
            ? 'bg-emerald-500 text-white'
            : badgeTone === 'progress'
              ? 'bg-[#49328a] text-white'
              : 'bg-slate-200 text-slate-600';

    return (
        <div className="relative flex gap-4 sm:gap-5">
            {/* Timeline dot + connector line */}
            <div className="relative flex w-5 shrink-0 flex-col items-center">
                <span className="mt-7 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#5d47c8] bg-white">
                    <span className="h-2 w-2 rounded-full bg-[#49328a]" />
                </span>
                {!isLast && (
                    <span className="mt-1 w-[2px] flex-1 bg-gradient-to-b from-[#c7bce8] to-[#ebe6f7]" />
                )}
            </div>

            {/* Card body */}
            <div className={`mb-4 flex-1 rounded-2xl border border-[#ebe6f7] p-4 sm:p-5 ${tint}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                        <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconBg}`}
                        >
                            {icon}
                        </div>
                        <div>
                            <h3 className="text-sm font-extrabold text-[#251c42]">{title}</h3>
                            {subtitle && (
                                <p className="mt-0.5 text-xs text-[#6d6488]">{subtitle}</p>
                            )}
                        </div>
                    </div>

                    {badgeLabel && (
                        <span
                            className={`rounded-full px-3 py-1 text-[11px] font-bold ${badgeCls}`}
                        >
                            {badgeLabel}
                        </span>
                    )}
                </div>

                {children && <div className="mt-4">{children}</div>}
            </div>
        </div>
    );
}

function DetailChip({ label, value }) {
    if (!value) return null;
    return (
        <div className="rounded-xl bg-white/85 px-3 py-2 ring-1 ring-[#e6e0f5]">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8a80a8]">
                {label}
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#251c42]">{value}</p>
        </div>
    );
}

export default function Show({ registration, hotel = null }) {
    const [showRejectBox, setShowRejectBox] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    const handleApproveOffline = () => {
        setActionLoading(true);
        router.post(
            route('admin.registrations.approve', registration.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setActionLoading(false),
            },
        );
    };

    const handleRejectOffline = (e) => {
        e.preventDefault();
        if (!rejectionReason.trim()) return;
        setActionLoading(true);
        router.post(
            route('admin.registrations.reject', registration.id),
            { rejection_reason: rejectionReason },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setShowRejectBox(false);
                    setRejectionReason('');
                },
                onFinish: () => setActionLoading(false),
            },
        );
    };

    const user = registration.user;
    const guests = registration.guests || [];
    const sessions = registration.sessions || [];
    const downloadLogs = registration.download_logs || [];
    const payments = registration.payments || [];

    const isPaid = registration.payment_status === 'paid';
    const isNonRotarian = registration.participant_type === 'non_rotarian';
    const currentStep = Math.min(5, Math.max(1, Number(registration.current_step || 1)));
    const regCharge = Number(registration.registration_charge || registration.base_fee || 0);
    const hotelAmount = Number(registration.hotel_amount || 0);
    const totalAmount = Number(registration.total_amount || 0);
    const primaryPhone = registration.whatsapp || registration.phone || '';
    const digitsPhone = primaryPhone.replace(/\D/g, '');
    const waHref = digitsPhone
        ? `https://wa.me/${digitsPhone.length === 10 ? `91${digitsPhone}` : digitsPhone}`
        : null;

    const fullAddress = [
        registration.address_line,
        registration.city,
        registration.state,
        registration.postal_code,
        registration.country,
    ]
        .filter(Boolean)
        .join(', ');

    const shortLocation =
        [registration.city, registration.state, registration.country]
            .filter(Boolean)
            .join(', ') || fullAddress;

    return (
        <AdminHubLayout
            active="registrations"
            title="Delegate Profile"
            subtitle={`Registration ${registration.registration_code || `DRAFT #${registration.id}`}`}
            headerActions={
                <Link
                    href={route('admin.registrations.index')}
                    className="inline-flex h-9 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-bold transition hover:bg-white/20"
                >
                    ← All Registrations
                </Link>
            }
        >
            {({ isLight }) => (
                <div className="space-y-5">
                    <Head
                        title={`${user?.name || registration.call_name || 'Delegate'} · Registration`}
                    />

                    {/* Offline Entry Admin Approval Bar */}
                    {registration.entry_source === 'offline' &&
                        registration.status !== 'confirmed' && (
                            <section className="rounded-[24px] border border-indigo-200 bg-indigo-50/90 p-5 text-slate-900 shadow-sm">
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <span className="inline-block rounded-full bg-indigo-600 px-3 py-0.5 text-[10px] font-bold uppercase text-white">
                                            Offline Entry · {humanize(registration.status)}
                                        </span>
                                        <p className="mt-1.5 text-xs font-semibold text-indigo-950">
                                            Entered by:{' '}
                                            <strong>
                                                {registration.created_by?.name || 'Offline Operator'}
                                            </strong>
                                            {registration.offline_remarks
                                                ? ` · Note: ${registration.offline_remarks}`
                                                : ''}
                                        </p>
                                        {registration.rejection_reason && (
                                            <p className="mt-1 text-xs font-semibold text-rose-700">
                                                Last rejection reason: {registration.rejection_reason}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            type="button"
                                            disabled={actionLoading}
                                            onClick={handleApproveOffline}
                                            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
                                        >
                                            {actionLoading ? 'Processing...' : 'Approve & Confirm'}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={actionLoading}
                                            onClick={() => setShowRejectBox((v) => !v)}
                                            className="rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                                        >
                                            Reject
                                        </button>
                                    </div>
                                </div>

                                {showRejectBox && (
                                    <form onSubmit={handleRejectOffline} className="mt-4 flex flex-wrap gap-2">
                                        <input
                                            type="text"
                                            required
                                            value={rejectionReason}
                                            onChange={(e) => setRejectionReason(e.target.value)}
                                            placeholder="Enter rejection reason for operator..."
                                            className="h-10 min-w-[240px] flex-1 rounded-xl border border-rose-200 bg-white px-3 text-xs text-slate-900 focus:border-rose-400 focus:outline-none"
                                        />
                                        <button
                                            type="submit"
                                            disabled={actionLoading || !rejectionReason.trim()}
                                            className="h-10 rounded-xl bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                                        >
                                            Confirm Reject
                                        </button>
                                    </form>
                                )}
                            </section>
                        )}

                    {/* Top Profile Card (reference style with Cloud 9 purple palette) */}
                    <section
                        className={`rounded-[24px] border bg-white p-5 text-slate-900 sm:p-7 ${
                            isLight
                                ? 'border-[#ebe6f7] shadow-[0_10px_34px_rgba(73,50,138,0.07)]'
                                : 'border-white/15 shadow-[0_16px_44px_rgba(2,6,23,0.45)]'
                        }`}
                    >
                        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                            {/* Circular Avatar */}
                            <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#ede9fe] via-[#f5ecff] to-[#e0e7ff] text-3xl font-extrabold text-[#49328a] ring-4 ring-[#f4f1fb] sm:h-36 sm:w-36">
                                {user?.profile_photo_url ? (
                                    <img
                                        src={user.profile_photo_url}
                                        alt={user?.name || 'Delegate'}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    getInitials(user?.name || registration.call_name)
                                )}
                            </div>

                            {/* Delegate Info */}
                            <div className="w-full min-w-0 flex-1">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h1 className="text-2xl font-extrabold tracking-tight text-[#251c42]">
                                                {user?.name || registration.call_name}
                                            </h1>
                                            <span className="rounded-full bg-[#f4f1fb] px-3 py-0.5 font-mono text-[11px] font-bold text-[#49328a] ring-1 ring-[#e3dcf5]">
                                                {registration.registration_code ||
                                                    `DRAFT #${registration.id}`}
                                            </span>
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                    isPaid
                                                        ? 'bg-emerald-500 text-white'
                                                        : 'bg-rose-100 text-rose-700'
                                                }`}
                                            >
                                                {registration.payment_status || 'UNPAID'}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs font-medium text-[#7c7399]">
                                            {isNonRotarian ? 'Non-Rotarian Guest' : 'Rotarian'}
                                            {registration.club && !isNonRotarian
                                                ? ` · ${registration.club}`
                                                : ''}
                                            {registration.designation_2027_28 && !isNonRotarian
                                                ? ` · ${registration.designation_2027_28}`
                                                : ''}
                                        </p>
                                    </div>

                                    <Link
                                        href={route('admin.registrations.index')}
                                        className="inline-flex h-9 items-center justify-center rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3.5 text-xs font-semibold text-[#49328a] transition hover:bg-[#ede9fe]"
                                    >
                                        ← Back
                                    </Link>
                                </div>

                                <ul className="mt-4 space-y-2 text-xs text-[#4c4270]">
                                    <li className="flex items-center gap-2.5">
                                        <svg className="h-4 w-4 shrink-0 text-[#5d47c8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                            <rect x="3" y="4" width="18" height="17" rx="2.5" />
                                            <path d="M8 2v4M16 2v4M3 10h18" strokeLinecap="round" />
                                        </svg>
                                        <span>
                                            Registered:{' '}
                                            <strong className="text-[#251c42]">
                                                {formatDateOnly(registration.created_at)}
                                            </strong>
                                            <span className="ml-2 text-[#8a80a8]">
                                                (Step {currentStep} of 5 ·{' '}
                                                {humanize(registration.status)})
                                            </span>
                                        </span>
                                    </li>

                                    {shortLocation && (
                                        <li className="flex items-center gap-2.5">
                                            <svg className="h-4 w-4 shrink-0 text-[#5d47c8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                                <path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11Z" />
                                                <circle cx="12" cy="10" r="2.5" />
                                            </svg>
                                            <span>
                                                Location:{' '}
                                                <strong className="text-[#251c42]">
                                                    {shortLocation}
                                                </strong>
                                            </span>
                                        </li>
                                    )}

                                    <li className="flex items-center gap-2.5">
                                        <svg className="h-4 w-4 shrink-0 text-[#5d47c8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                            <rect x="3" y="5" width="18" height="14" rx="2.5" />
                                            <path d="m3 7 9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        <span>
                                            Email:{' '}
                                            <strong className="text-[#251c42]">
                                                {user?.email || '—'}
                                            </strong>
                                        </span>
                                    </li>

                                    <li className="flex items-center gap-2.5">
                                        <svg className="h-4 w-4 shrink-0 text-[#5d47c8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
                                        </svg>
                                        <span>
                                            Phone:{' '}
                                            <strong className="text-[#251c42]">
                                                {primaryPhone || '—'}
                                            </strong>
                                            {registration.alternate_contact && (
                                                <span className="ml-2 text-[#8a80a8]">
                                                    (Alt: {registration.alternate_contact})
                                                </span>
                                            )}
                                        </span>
                                    </li>
                                </ul>

                                {/* Circular Quick Action Buttons */}
                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                    {user?.email && (
                                        <a
                                            href={`mailto:${user.email}`}
                                            title={`Email ${user.email}`}
                                            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#49328a] text-white shadow-sm transition hover:scale-105 hover:bg-[#5d47c8]"
                                        >
                                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                                <rect x="3" y="5" width="18" height="14" rx="2" />
                                                <path d="m3 7 9 6 9-6" />
                                            </svg>
                                        </a>
                                    )}
                                    {primaryPhone && (
                                        <a
                                            href={`tel:${primaryPhone}`}
                                            title={`Call ${primaryPhone}`}
                                            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#5d47c8] text-white shadow-sm transition hover:scale-105 hover:bg-[#49328a]"
                                        >
                                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
                                            </svg>
                                        </a>
                                    )}
                                    {waHref && (
                                        <a
                                            href={waHref}
                                            target="_blank"
                                            rel="noreferrer"
                                            title="Open WhatsApp chat"
                                            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#7c3aed] text-white shadow-sm transition hover:scale-105 hover:bg-[#5d47c8]"
                                        >
                                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
                                            </svg>
                                        </a>
                                    )}
                                    <span className="ml-1 rounded-full bg-[#f4f1fb] px-3 py-1.5 text-[11px] font-semibold text-[#5d47c8]">
                                        {guests.length + 1} Attendee{guests.length === 0 ? '' : 's'}
                                    </span>
                                    {registration.dietary_restriction && (
                                        <span className="rounded-full bg-[#f4f1fb] px-3 py-1.5 text-[11px] font-semibold text-[#5d47c8]">
                                            {registration.dietary_restriction}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Lower Asymmetric 2-Column Layout */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                        {/* Left 8 Cols: Vertical Timeline */}
                        <section
                            className={`rounded-[24px] border bg-white p-5 text-slate-900 sm:p-7 lg:col-span-8 ${
                                isLight
                                    ? 'border-[#ebe6f7] shadow-[0_10px_34px_rgba(73,50,138,0.07)]'
                                    : 'border-white/15 shadow-[0_16px_44px_rgba(2,6,23,0.45)]'
                            }`}
                        >
                            <div className="mb-5 flex items-center justify-between gap-2">
                                <h2 className="text-base font-extrabold text-[#251c42]">
                                    Registration Journey
                                </h2>
                                <span className="rounded-full bg-[#f4f1fb] px-3 py-1 text-[11px] font-bold text-[#49328a]">
                                    Step {currentStep} of 5
                                </span>
                            </div>

                            <div>
                                {/* Step 1: Personal & Rotary */}
                                <TimelineCard
                                    tint="bg-[#f4f5ff]"
                                    iconBg="bg-[#e4e7ff] text-[#49328a]"
                                    title="Personal & Rotary Details"
                                    subtitle={
                                        registration.call_name
                                            ? `Badge Name: ${registration.call_name}`
                                            : 'Delegate profile & emergency contact'
                                    }
                                    badgeLabel="Completed"
                                    badgeTone="done"
                                    icon={
                                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                            <circle cx="12" cy="7" r="4" />
                                        </svg>
                                    }
                                >
                                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                                        <DetailChip
                                            label="Participant Type"
                                            value={isNonRotarian ? 'Non-Rotarian Guest' : 'Rotarian'}
                                        />
                                        <DetailChip
                                            label="Badge Name"
                                            value={registration.call_name}
                                        />
                                        {!isNonRotarian && (
                                            <DetailChip
                                                label="Rotary Club"
                                                value={registration.club}
                                            />
                                        )}
                                        {!isNonRotarian && (
                                            <DetailChip
                                                label="Designation 2027-28"
                                                value={registration.designation_2027_28}
                                            />
                                        )}
                                        {!isNonRotarian && registration.classification && (
                                            <DetailChip
                                                label="Classification"
                                                value={registration.classification}
                                            />
                                        )}
                                        <DetailChip
                                            label="Dietary"
                                            value={registration.dietary_restriction}
                                        />
                                        <DetailChip
                                            label="Emergency Contact"
                                            value={
                                                registration.emergency_contact_name
                                                    ? `${registration.emergency_contact_name} (${registration.emergency_contact_phone || '—'})`
                                                    : null
                                            }
                                        />
                                        <DetailChip
                                            label="First District Conf."
                                            value={
                                                registration.first_district_conference ? 'Yes' : 'No'
                                            }
                                        />
                                        <DetailChip
                                            label="Volunteer"
                                            value={
                                                registration.volunteer_sergeant_at_arms
                                                    ? 'Yes'
                                                    : 'No'
                                            }
                                        />
                                        {registration.special_needs && (
                                            <DetailChip
                                                label="Special Needs"
                                                value={registration.special_needs}
                                            />
                                        )}
                                        {fullAddress && (
                                            <div className="rounded-xl bg-white/85 px-3 py-2 ring-1 ring-[#e6e0f5] sm:col-span-2 lg:col-span-3">
                                                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8a80a8]">
                                                    Address
                                                </p>
                                                <p className="mt-0.5 text-xs font-semibold text-[#251c42]">
                                                    {fullAddress}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </TimelineCard>

                                {/* Step 2: Accompanying Guests */}
                                <TimelineCard
                                    tint="bg-[#f6f1ff]"
                                    iconBg="bg-[#ebe0ff] text-[#5d47c8]"
                                    title={`Accompanying Guests (${guests.length})`}
                                    subtitle="Spouse, children, Rotaractors & non-Rotarian guests"
                                    badgeLabel={currentStep >= 2 ? 'Completed' : 'Pending'}
                                    badgeTone={currentStep >= 2 ? 'done' : 'pending'}
                                    icon={
                                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                            <circle cx="9" cy="8" r="3.5" />
                                            <path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5M17 4a3.5 3.5 0 0 1 0 7M19 15c1.6.6 2.6 2.2 3 5" />
                                        </svg>
                                    }
                                >
                                    {guests.length === 0 ? (
                                        <p className="text-xs text-[#6d6488]">
                                            No accompanying guests added.
                                        </p>
                                    ) : (
                                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                            {guests.map((g) => {
                                                const badge = guestTypeBadge(g);
                                                return (
                                                    <div
                                                        key={g.id}
                                                        className="flex items-start justify-between gap-2.5 rounded-xl bg-white/90 px-3.5 py-2.5 ring-1 ring-[#e6e0f5]"
                                                    >
                                                        <div className="min-w-0">
                                                            <div className="flex flex-wrap items-center gap-1.5">
                                                                <p className="truncate text-xs font-bold text-[#251c42]">
                                                                    {g.full_name}
                                                                </p>
                                                                <span
                                                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}
                                                                >
                                                                    {badge.label}
                                                                </span>
                                                            </div>
                                                            <p className="mt-0.5 text-[11px] text-[#7c7399]">
                                                                Dietary:{' '}
                                                                {g.dietary_restriction || '—'}
                                                                {g.date_of_birth
                                                                    ? ` · DOB: ${g.date_of_birth}`
                                                                    : ''}
                                                            </p>
                                                            {g.club && (
                                                                <p className="text-[11px] text-[#7c7399]">
                                                                    {g.club}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <span className="shrink-0 text-xs font-extrabold text-[#49328a]">
                                                            {formatInrAmount(g.fee)}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </TimelineCard>

                                {/* Step 3: Pricing */}
                                <TimelineCard
                                    tint="bg-[#fdf2f8]"
                                    iconBg="bg-[#f8dff0] text-[#9d174d]"
                                    title="Pricing Category & Charges"
                                    subtitle={`${humanize(registration.pricing_phase)} · ${humanize(registration.registration_type)}`}
                                    badgeLabel={currentStep >= 3 ? 'Completed' : 'Pending'}
                                    badgeTone={currentStep >= 3 ? 'done' : 'pending'}
                                    icon={
                                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                            <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z" />
                                            <circle cx="7" cy="7" r="1.5" />
                                        </svg>
                                    }
                                >
                                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                                        <DetailChip
                                            label="Phase"
                                            value={humanize(registration.pricing_phase)}
                                        />
                                        <DetailChip
                                            label="Base Fee"
                                            value={formatInrAmount(registration.base_fee)}
                                        />
                                        <DetailChip
                                            label="Total Reg. Charge"
                                            value={formatInrAmount(regCharge)}
                                        />
                                    </div>
                                </TimelineCard>

                                {/* Step 4: Hotel */}
                                <TimelineCard
                                    tint="bg-[#f4f1fb]"
                                    iconBg="bg-[#e6def8] text-[#49328a]"
                                    title="Hotel & Accommodation"
                                    subtitle={
                                        hotel
                                            ? `${hotel.name} · ${registration.hotel_rooms || 0} room(s)`
                                            : 'No accommodation selected'
                                    }
                                    badgeLabel={hotel ? 'Selected' : currentStep >= 4 ? 'Skipped' : 'Pending'}
                                    badgeTone={hotel ? 'done' : currentStep >= 4 ? 'progress' : 'pending'}
                                    isLast={sessions.length === 0 && downloadLogs.length === 0}
                                    icon={
                                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                            <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    }
                                >
                                    {hotel && (
                                        <div className="flex flex-col gap-3 rounded-xl bg-white/90 p-3 ring-1 ring-[#e6e0f5] sm:flex-row sm:items-center">
                                            {hotel.image_url ? (
                                                <img
                                                    src={hotel.image_url}
                                                    alt={hotel.name}
                                                    className="h-16 w-24 shrink-0 rounded-lg object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-[#f4f1fb] text-[10px] font-semibold text-[#8a80a8]">
                                                    No Image
                                                </div>
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs font-extrabold text-[#251c42]">
                                                    {hotel.name}
                                                </p>
                                                <p className="mt-0.5 text-[11px] text-[#6d6488]">
                                                    {hotel.distance
                                                        ? `${hotel.distance} from venue`
                                                        : ''}
                                                    {hotel.distance && hotel.per_night_label
                                                        ? ' · '
                                                        : ''}
                                                    {hotel.per_night_label || ''}
                                                </p>
                                            </div>
                                            <span className="shrink-0 rounded-lg bg-[#49328a] px-3 py-1.5 text-xs font-bold text-white">
                                                {formatInrAmount(hotelAmount)}
                                            </span>
                                        </div>
                                    )}
                                </TimelineCard>

                                {/* Optional Sessions & PDF Logs */}
                                {(sessions.length > 0 || downloadLogs.length > 0) && (
                                    <TimelineCard
                                        tint="bg-[#f8f7fc]"
                                        iconBg="bg-[#e8e4f5] text-[#49328a]"
                                        title={`Sessions & PDF Logs`}
                                        subtitle={`${sessions.length} session(s) · ${downloadLogs.length} download(s)`}
                                        badgeLabel="Activity"
                                        badgeTone="progress"
                                        isLast
                                        icon={
                                            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                                                <path d="M14 2v6h6M8 13h8M8 17h5" strokeLinecap="round" />
                                            </svg>
                                        }
                                    >
                                        {sessions.length > 0 && (
                                            <div className="mb-3 space-y-1.5">
                                                {sessions.map((s) => (
                                                    <div
                                                        key={s.id}
                                                        className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs ring-1 ring-[#e6e0f5]"
                                                    >
                                                        <span className="font-semibold text-[#251c42]">
                                                            {s.title}
                                                        </span>
                                                        <span className="font-bold text-[#49328a]">
                                                            {formatInrAmount(
                                                                s.pivot?.price_at_booking ??
                                                                    s.price,
                                                            )}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {downloadLogs.length > 0 && (
                                            <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-[#e6e0f5]">
                                                <table className="min-w-full divide-y divide-slate-100 text-left text-[11px]">
                                                    <thead className="bg-[#faf8fe] font-bold uppercase text-[#7c7399]">
                                                        <tr>
                                                            <th className="px-3 py-2">Document</th>
                                                            <th className="px-3 py-2">Date</th>
                                                            <th className="px-3 py-2">IP</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100">
                                                        {downloadLogs.map((log) => (
                                                            <tr key={log.id}>
                                                                <td className="px-3 py-2 font-semibold text-[#49328a]">
                                                                    {log.document_type ===
                                                                    'confirmation_pdf'
                                                                        ? 'Confirmation PDF'
                                                                        : humanize(
                                                                              log.document_type,
                                                                          )}
                                                                </td>
                                                                <td className="px-3 py-2 text-slate-600">
                                                                    {formatDateTime(
                                                                        log.downloaded_at,
                                                                    )}
                                                                </td>
                                                                <td className="px-3 py-2 font-mono text-slate-500">
                                                                    {log.ip_address || '—'}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </TimelineCard>
                                )}
                            </div>
                        </section>

                        {/* Right 4 Cols: Payment Info Card + Solid Purple Summary Card */}
                        <div className="space-y-5 lg:col-span-4">
                            {/* Payment Information Card */}
                            <section
                                className={`rounded-[24px] border bg-white p-5 text-slate-900 sm:p-6 ${
                                    isLight
                                        ? 'border-[#ebe6f7] shadow-[0_10px_34px_rgba(73,50,138,0.07)]'
                                        : 'border-white/15 shadow-[0_16px_44px_rgba(2,6,23,0.45)]'
                                }`}
                            >
                                <h2 className="text-base font-extrabold text-[#251c42]">
                                    Payment Information
                                </h2>
                                <p className="mt-1 text-xs text-[#7c7399]">
                                    Method &amp; transaction history
                                </p>

                                <div className="mt-4 rounded-2xl bg-[#f4f1fb] px-4 py-3">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#7c7399]">
                                        Payment Option
                                    </p>
                                    <div className="mt-1 flex items-center justify-between gap-2">
                                        <span className="text-xs font-extrabold text-[#251c42]">
                                            {humanize(registration.payment_option) ||
                                                'Not Selected'}
                                        </span>
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${paymentStatusBadge(
                                                registration.payment_status,
                                            )}`}
                                        >
                                            {registration.payment_status || 'unpaid'}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#7c7399]">
                                        Transactions ({payments.length})
                                    </p>

                                    {payments.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-[#dcd3f3] bg-[#faf8fe] px-3 py-4 text-center text-xs text-[#7c7399]">
                                            No transactions recorded yet.
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {payments.map((p) => (
                                                <div
                                                    key={p.id}
                                                    className="flex items-center justify-between gap-2 rounded-xl border border-[#ebe6f7] bg-[#faf8fe] px-3 py-2.5 text-xs"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="truncate font-bold text-[#251c42]">
                                                            {humanize(p.method)}
                                                        </p>
                                                        <p className="truncate font-mono text-[10px] text-[#7c7399]">
                                                            {p.gateway_reference || 'Pay Later'}
                                                        </p>
                                                    </div>
                                                    <div className="shrink-0 text-right">
                                                        <p className="font-extrabold text-[#49328a]">
                                                            {formatInrAmount(p.amount)}
                                                        </p>
                                                        <span
                                                            className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${paymentStatusBadge(
                                                                p.status,
                                                            )}`}
                                                        >
                                                            {p.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* Solid Purple Summary Card (matching the dark purple card in reference) */}
                            <section className="rounded-[24px] bg-gradient-to-br from-[#3b2676] via-[#49328a] to-[#5d47c8] p-6 text-white shadow-[0_14px_34px_rgba(73,50,138,0.3)]">
                                <p className="text-[11px] font-bold uppercase tracking-widest text-[#e9d5ff]">
                                    Registration Summary
                                </p>
                                <p className="mt-2 text-3xl font-extrabold tracking-tight text-white">
                                    {formatInrAmount(totalAmount)}
                                </p>
                                <p className="mt-0.5 text-xs text-white/70">
                                    Grand total ({registration.currency || 'INR'})
                                </p>

                                <ul className="mt-5 space-y-2.5 text-xs text-white/90">
                                    {[
                                        `Category: ${humanize(registration.registration_type)}`,
                                        `Reg. Charge: ${formatInrAmount(regCharge)}`,
                                        `${guests.length} Accompanying Guest${guests.length === 1 ? '' : 's'}`,
                                        hotel
                                            ? `Hotel: ${registration.hotel_rooms || 0} room(s) (${formatInrAmount(hotelAmount)})`
                                            : 'No hotel selected',
                                        registration.accepted_policies_at
                                            ? `Policies accepted`
                                            : 'Policies pending',
                                        registration.confirmed_at
                                            ? `Confirmed ${formatDateOnly(registration.confirmed_at)}`
                                            : `Status: ${humanize(registration.status)}`,
                                    ].map((item, idx) => (
                                        <li key={idx} className="flex items-start gap-2.5">
                                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/20 text-[10px] font-bold text-[#ffd86b]">
                                                ✓
                                            </span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href={route('admin.registrations.index')}
                                    className="mt-6 flex h-11 w-full items-center justify-center rounded-xl bg-white/95 text-xs font-extrabold text-[#49328a] shadow-sm transition hover:bg-white"
                                >
                                    ← Back to All Registrations
                                </Link>
                            </section>
                        </div>
                    </div>
                </div>
            )}
        </AdminHubLayout>
    );
}
