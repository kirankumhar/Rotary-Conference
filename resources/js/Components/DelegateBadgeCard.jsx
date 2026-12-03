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
            className="h-14 w-14 text-[#111111]"
            fill="currentColor"
            aria-hidden="true"
        >
            {/* Top-left finder */}
            <path d="M2 2h10v10H2V2zm2 2v6h6V4H4zm2 2h2v2H6V6z" />
            {/* Top-right finder */}
            <path d="M24 2h10v10H24V2zm2 2v6h6V4h-6zm2 2h2v2h-2V6z" />
            {/* Bottom-left finder */}
            <path d="M2 24h10v10H2V24zm2 2v6h6v-6H4zm2 2h2v2H6v-2z" />
            {/* Data modules */}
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

    return (
        <div className="flex flex-col items-center">
            {/* Toggle Controls */}
            <div className="mb-3 flex w-full items-center justify-between">
                <div>
                    <h3 className="text-base font-bold text-[#1c1548]">
                        Delegate ID Pass
                    </h3>
                    <p className="text-xs text-slate-500">
                        Conference lanyard badge preview
                    </p>
                </div>
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
                    <button
                        type="button"
                        onClick={() => setSide('front')}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                            side === 'front'
                                ? 'bg-[#2a1650] text-white shadow-sm'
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
                                ? 'bg-[#2a1650] text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Back
                    </button>
                </div>
            </div>

            {/* Lanyard Strap + Clip */}
            <div className="relative flex flex-col items-center">
                <div className="h-8 w-8 rounded-t-sm bg-gradient-to-b from-slate-800 to-slate-900 shadow-sm" />
                <div className="-mt-1 flex h-5 w-7 items-center justify-center rounded-b-md border-2 border-slate-400 bg-slate-200 shadow-inner">
                    <div className="h-2 w-2 rounded-full bg-slate-500" />
                </div>

                {/* Golden Yellow Badge Card */}
                <div className="-mt-1.5 w-[276px] rounded-[20px] bg-[#f2b01e] p-4 shadow-[0_20px_45px_rgba(28,21,72,0.22)] ring-1 ring-amber-500/30 transition-all duration-300">
                    {/* Punch Slot */}
                    <div className="mx-auto mb-3 h-2.5 w-12 rounded-full bg-white/85 shadow-inner" />

                    {side === 'front' ? (
                        <div className="space-y-3">
                            {/* Top White Card: Year + Name + Photo */}
                            <div className="grid grid-cols-12 overflow-hidden rounded-2xl bg-white shadow-sm">
                                <div className="col-span-6 flex flex-col justify-between p-3">
                                    <span className="inline-flex w-fit items-center justify-center rounded-full border border-[#111111] px-2 py-0.5 text-[10px] font-bold text-[#111111]">
                                        2027
                                    </span>
                                    <p className="mt-2 break-words text-base font-black uppercase leading-tight tracking-tight text-[#111111]">
                                        {displayName}
                                    </p>
                                </div>
                                <div className="col-span-6 h-32 bg-slate-100">
                                    {user?.profile_photo_url ? (
                                        <img
                                            src={user.profile_photo_url}
                                            alt={displayName}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2a1650] to-[#5b2d86] text-2xl font-bold text-white">
                                            {getInitials(displayName)}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Bottom Split Row: Info + QR */}
                            <div className="grid grid-cols-12 gap-2.5">
                                <div className="col-span-7 rounded-2xl bg-white p-3 text-[10px] leading-snug text-[#111111] shadow-sm">
                                    <p className="text-[9px] font-medium text-slate-500">
                                        ID Number:
                                    </p>
                                    <p className="font-mono text-[10px] font-bold text-[#111111]">
                                        {idNumber}
                                    </p>

                                    <p className="mt-2 text-[9px] font-medium text-slate-500">
                                        Email:
                                    </p>
                                    <p className="truncate font-semibold text-[#111111]">
                                        {user?.email}
                                    </p>

                                    <p className="mt-2 text-[9px] font-medium text-slate-500">
                                        Country:
                                    </p>
                                    <p className="font-semibold text-[#111111]">
                                        {country}
                                    </p>
                                </div>

                                <div className="col-span-5 flex flex-col items-center justify-between">
                                    <div className="flex h-20 w-full items-center justify-center rounded-2xl bg-white p-2 shadow-sm">
                                        <QrPattern />
                                    </div>
                                    <div className="mt-2 flex items-center gap-1 text-base font-black text-white">
                                        <span>↖</span>
                                        <span>↖</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex min-h-[258px] flex-col justify-between text-[#111111]">
                            <div>
                                <h4 className="text-lg font-black uppercase leading-none tracking-tight">
                                    Term and
                                    <br />
                                    Condition
                                </h4>
                                <p className="mt-1.5 text-[10px] font-bold text-[#111111]/85">
                                    Usage Guidelines
                                </p>

                                <ul className="mt-3 list-disc space-y-2 pl-4 text-[10px] leading-snug text-[#111111]/90">
                                    <li>
                                        This badge must be worn visibly at all
                                        Rotary Conference sessions and venues.
                                    </li>
                                    <li>
                                        Pass is strictly non-transferable and
                                        valid only for the named delegate.
                                    </li>
                                    <li>
                                        Report lost or damaged badges
                                        immediately at the registration desk.
                                    </li>
                                </ul>
                            </div>

                            <div className="mt-4 space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <span className="inline-flex items-center justify-center rounded-full border border-[#111111] bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#111111]">
                                        2027
                                    </span>
                                    <div className="flex items-center gap-1 text-base font-black text-white">
                                        <span>↖</span>
                                        <span>↖</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white px-3 py-2 text-[9px] shadow-sm">
                                    <div>
                                        <p className="text-slate-400">
                                            Website:
                                        </p>
                                        <p className="truncate font-bold text-[#111111]">
                                            rotaryconference.org
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-slate-400">Email:</p>
                                        <p className="truncate font-bold text-[#111111]">
                                            support@rotary.org
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
