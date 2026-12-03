import { useState } from 'react';

function getInitials(name = 'D') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('');
}

function QrPattern() {
    return (
        <svg
            viewBox="0 0 36 36"
            className="h-24 w-24 text-[#0b2358]"
            fill="currentColor"
            aria-hidden="true"
        >
            <path d="M2 2h10v10H2V2zm2 2v6h6V4H4zm2 2h2v2H6V6z" />
            <path d="M24 2h10v10H24V2zm2 2v6h6V4h-6zm2 2h2v2h-2V6z" />
            <path d="M2 24h10v10H2V24zm2 2v6h6v-6H4zm2 2h2v2H6v-2z" />
            <rect x="14" y="2" width="2" height="2" />
            <rect x="18" y="2" width="2" height="4" />
            <rect x="14" y="6" width="4" height="2" />
            <rect x="20" y="8" width="2" height="4" />
            <rect x="2" y="14" width="4" height="2" />
            <rect x="8" y="14" width="4" height="2" />
            <rect x="14" y="14" width="4" height="4" />
            <rect x="20" y="14" width="2" height="2" />
            <rect x="24" y="14" width="4" height="2" />
            <rect x="30" y="14" width="4" height="4" />
            <rect x="4" y="18" width="2" height="4" />
            <rect x="10" y="18" width="2" height="4" />
            <rect x="16" y="20" width="4" height="2" />
            <rect x="22" y="18" width="4" height="4" />
            <rect x="28" y="20" width="4" height="2" />
            <rect x="14" y="24" width="2" height="4" />
            <rect x="18" y="24" width="4" height="2" />
            <rect x="24" y="24" width="4" height="4" />
            <rect x="30" y="24" width="4" height="2" />
            <rect x="14" y="30" width="4" height="4" />
            <rect x="20" y="28" width="2" height="6" />
            <rect x="24" y="30" width="4" height="4" />
            <rect x="30" y="30" width="4" height="4" />
        </svg>
    );
}

export default function DelegateBadgeCard({ user, registration }) {
    const [side, setSide] = useState('front');

    const displayName = registration?.call_name || user?.name || 'Delegate';
    const idNumber =
        registration?.registration_code ||
        `RC-2027-${String(user?.id || 1).padStart(4, '0')}`;
    const country = registration?.country || user?.country || 'India';
    const classification =
        registration?.classification || 'Conference Delegate';
    const dietary = registration?.dietary_restriction || 'Vegetarian';
    const emergencyPhone =
        registration?.emergency_contact_phone ||
        user?.phone ||
        'Not provided';
    const emergencyName =
        registration?.emergency_contact_name || 'Registration Desk';

    return (
        <div className="flex flex-col items-center">
            {/* Toggle Controls */}
            <div className="mb-4 flex w-full items-center justify-between">
                <div>
                    <h3 className="text-base font-bold text-[#1c1548]">
                        Delegate ID Pass
                    </h3>
                    <p className="text-xs text-slate-500">
                        Portrait lanyard badge preview
                    </p>
                </div>
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
                    <button
                        type="button"
                        onClick={() => setSide('front')}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                            side === 'front'
                                ? 'bg-[#0b3d91] text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Front
                    </button>
                    <button
                        type="button"
                        onClick={() => setSide('back')}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                            side === 'back'
                                ? 'bg-[#0b3d91] text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Back
                    </button>
                </div>
            </div>

            {/* Lanyard Clip + Portrait Badge */}
            <div className="relative flex flex-col items-center">
                {/* Lanyard Metal Clip */}
                <div className="h-5 w-6 rounded-t-md bg-gradient-to-b from-slate-300 to-slate-400 shadow-sm ring-1 ring-slate-400/60" />
                <div className="-mt-1 flex h-4 w-8 items-center justify-center rounded-b-lg border-2 border-slate-400 bg-slate-200 shadow-inner">
                    <div className="h-1.5 w-3 rounded-full bg-slate-500" />
                </div>

                {/* Portrait Card Container */}
                <div className="-mt-1.5 relative flex h-[470px] w-[300px] flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_24px_50px_rgba(11,35,88,0.28)] ring-1 ring-slate-200">
                    {/* Top Punch Hole */}
                    <div className="relative z-30 mx-auto mt-3 h-3 w-14 rounded-full border border-slate-200 bg-slate-100 shadow-inner" />

                    {side === 'front' ? (
                        <>
                            {/* Front Top White Section: Brand + Photo */}
                            <div className="relative z-20 flex flex-1 items-start justify-between px-4 pt-3">
                                {/* Left Brand Mark */}
                                <div className="flex flex-col items-center pt-3 text-center">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-[#0b5ed7] bg-[#eff6ff] text-[#0b3d91] shadow-sm">
                                        <svg
                                            className="h-7 w-7"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                        >
                                            <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.636 5.636l2.121 2.121m8.486 8.486 2.121 2.121M5.636 18.364l2.121-2.121m8.486-8.486 2.121-2.121" />
                                            <circle cx="12" cy="12" r="3" />
                                        </svg>
                                    </div>
                                    <p className="mt-2 text-[10px] font-extrabold uppercase tracking-wider text-[#0b3d91]">
                                        Rotary
                                        <br />
                                        Conference
                                    </p>
                                    <p className="mt-0.5 text-[8px] font-medium italic text-[#1d70d6]">
                                        &ldquo;Service Above Self&rdquo;
                                    </p>
                                </div>

                                {/* Right Delegate Photo */}
                                <div className="mt-1 h-40 w-32 overflow-hidden rounded-t-2xl rounded-bl-2xl bg-slate-100 shadow-md ring-2 ring-white">
                                    {user?.profile_photo_url ? (
                                        <img
                                            src={user.profile_photo_url}
                                            alt={displayName}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0b3d91] to-[#1d70d6] text-3xl font-bold text-white">
                                            {getInitials(displayName)}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Curved Blue Wave + Bottom Info */}
                            <div className="relative z-20 -mt-10 flex flex-col justify-between bg-gradient-to-b from-[#0b3d91] to-[#061f54] px-5 pb-4 pt-12 text-white">
                                {/* Top Curved Wave SVG */}
                                <svg
                                    viewBox="0 0 300 54"
                                    className="pointer-events-none absolute -top-[42px] left-0 h-[54px] w-full"
                                    preserveAspectRatio="none"
                                >
                                    <path
                                        d="M0,14 C85,48 180,4 300,32 L300,54 L0,54 Z"
                                        fill="#1d70d6"
                                    />
                                    <path
                                        d="M0,24 C95,54 185,12 300,38 L300,54 L0,54 Z"
                                        fill="#0b3d91"
                                    />
                                </svg>

                                <div className="text-center">
                                    <h4 className="truncate text-lg font-extrabold uppercase tracking-wide text-white">
                                        {displayName}
                                    </h4>
                                    <p className="mt-0.5 truncate text-xs font-medium text-[#7dd3fc]">
                                        {classification}
                                    </p>
                                </div>

                                <div className="mt-4 space-y-2 border-t border-white/15 pt-3 text-[11px]">
                                    <div className="flex items-center gap-2.5">
                                        <span className="text-[#7dd3fc]">
                                            🪪
                                        </span>
                                        <span className="text-white/75">
                                            ID NO:
                                        </span>
                                        <span className="font-mono font-bold text-white">
                                            {idNumber}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2.5">
                                        <span className="text-[#7dd3fc]">
                                            🌐
                                        </span>
                                        <span className="text-white/75">
                                            Country:
                                        </span>
                                        <span className="font-semibold text-white">
                                            {country}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2.5">
                                        <span className="text-[#7dd3fc]">
                                            🍽️
                                        </span>
                                        <span className="text-white/75">
                                            Dietary:
                                        </span>
                                        <span className="font-semibold text-white">
                                            {dietary}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-4 rounded-lg bg-[#1256b8]/70 py-1.5 text-center text-[9px] font-bold tracking-[0.16em] text-white">
                                    FELLOWSHIP • SERVICE • LEADERSHIP
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Back Side: Top-Left Blue Curve */}
                            <svg
                                viewBox="0 0 300 120"
                                className="pointer-events-none absolute left-0 top-0 h-28 w-full"
                                preserveAspectRatio="none"
                            >
                                <path
                                    d="M0,0 L120,0 C75,42 35,75 0,115 Z"
                                    fill="#0b3d91"
                                />
                                <path
                                    d="M95,0 L132,0 C82,48 42,84 0,120 L0,104 C38,70 72,38 95,0 Z"
                                    fill="#1d70d6"
                                />
                            </svg>

                            <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-6 pb-2 pt-3 text-center">
                                <div>
                                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#0b3d91]">
                                        Rotary Conference
                                    </p>
                                    <p className="text-[9px] italic text-[#1d70d6]">
                                        &ldquo;Service Above Self&rdquo;
                                    </p>

                                    <p className="mt-4 text-[10px] font-semibold text-slate-500">
                                        Delegate Signature
                                    </p>
                                    <p className="mt-1 border-b border-slate-400 px-4 pb-1 font-serif text-base italic text-[#0b2358]">
                                        {displayName}
                                    </p>

                                    <p className="mt-4 text-[10px] font-semibold text-slate-500">
                                        Emergency Contact
                                    </p>
                                    <div className="mt-1.5 space-y-1 text-[11px] font-semibold text-[#0b2358]">
                                        <p>📞 {emergencyPhone}</p>
                                        <p>👤 {emergencyName}</p>
                                    </div>
                                </div>

                                {/* Blue Bordered QR Code */}
                                <div className="my-3 rounded-2xl border-2 border-[#1d70d6] bg-white p-2 shadow-sm">
                                    <QrPattern />
                                </div>
                            </div>

                            {/* Back Side Bottom Blue Wave Footer */}
                            <div className="relative z-10 bg-gradient-to-b from-[#0b3d91] to-[#061f54] px-5 pb-4 pt-6 text-center text-[9px] leading-relaxed text-white/90">
                                <svg
                                    viewBox="0 0 300 40"
                                    className="pointer-events-none absolute -top-[34px] left-0 h-[40px] w-full"
                                    preserveAspectRatio="none"
                                >
                                    <path
                                        d="M0,26 C110,4 210,36 300,6 L300,40 L0,40 Z"
                                        fill="#1d70d6"
                                    />
                                    <path
                                        d="M0,32 C115,12 215,40 300,14 L300,40 L0,40 Z"
                                        fill="#0b3d91"
                                    />
                                </svg>
                                <p>
                                    This ID is the property of{' '}
                                    <strong>ROTARY CONFERENCE</strong>.
                                </p>
                                <p>
                                    If found, please return to the conference
                                    registration desk.
                                </p>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
