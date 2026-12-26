import InputError from '@/Components/InputError';
import { formatInrAmount } from '@/Utils/cloud9Validation';
import { useForm, usePage } from '@inertiajs/react';
import { useMemo } from 'react';

const HOTEL_ICONS = ['🏰', '🏨', '🛏️', '🏛️'];

export default function StepSelectHotel({ registration, cloud9, isLight = true, onGoToStep }) {
    const { features = {} } = usePage().props;
    const hotelBookingEnabled = Boolean(features?.hotel_booking_enabled);

    const hotels = cloud9?.hotels || [];
    const maxRooms = Number(cloud9?.max_rooms ?? 5);
    const isStandaloneChild = ['child_5_12', 'child_up_to_5'].includes(
        registration.registration_type,
    );

    const { data, setData, post, processing, errors } = useForm({
        hotel_option: registration.hotel_option || '',
        hotel_rooms: registration.hotel_option
            ? Math.max(1, Number(registration.hotel_rooms || 1))
            : 0,
        hotel_booking_requested: Boolean(registration.hotel_booking_requested),
        hotel_booking_notes: registration.hotel_booking_notes || '',
    });

    const selectedHotel = useMemo(
        () => hotels.find((h) => h.key === data.hotel_option) || null,
        [hotels, data.hotel_option],
    );

    const roomsCount = data.hotel_option
        ? Math.min(maxRooms, Math.max(1, Number(data.hotel_rooms || 1)))
        : 0;
    const hotelAmount = selectedHotel ? selectedHotel.total_per_room * roomsCount : 0;
    const regCharge = Number(registration.registration_charge || 0);
    const grandTotal = regCharge + hotelAmount;

    const selectHotel = (key) => {
        if (isStandaloneChild && key !== '') return;
        if (!key || data.hotel_option === key) {
            setData({ hotel_option: '', hotel_rooms: 0 });
        } else {
            setData({
                hotel_option: key,
                hotel_rooms: Math.min(maxRooms, Math.max(1, Number(data.hotel_rooms || 1))),
            });
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('registration.hotel'));
    };

    if (!hotelBookingEnabled) {
        return (
            <form onSubmit={submit} className="space-y-5">
                <div>
                    <div
                        className={`text-[11px] font-bold uppercase tracking-[0.12em] ${
                            isLight ? 'text-[#9333ea]' : 'text-[#f472b6]'
                        }`}
                    >
                        Step 4 of 5
                    </div>
                    <h2 className="mt-1.5 text-[22px] font-bold tracking-tight">
                        Hotel Booking Request
                    </h2>
                    <p
                        className={`mt-1 text-sm ${
                            isLight ? 'text-[#6b6f93]' : 'text-[#a4abd0]'
                        }`}
                    >
                        Online hotel booking is currently unavailable. Let us know if you would like our team to contact you for hotel booking assistance — no hotel charges will be added to your payment now.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                        type="button"
                        aria-pressed={!data.hotel_booking_requested}
                        onClick={() =>
                            setData({
                                ...data,
                                hotel_booking_requested: false,
                                hotel_booking_notes: '',
                            })
                        }
                        className={`flex items-start gap-3 rounded-[18px] border-2 px-4 py-4 text-left transition ${
                            !data.hotel_booking_requested
                                ? isLight
                                    ? 'border-[#4c46e5] bg-white shadow-[0_0_0_4px_rgba(124,58,237,0.14)]'
                                    : 'border-[#ec4899]/70 bg-gradient-to-br from-[#a855f7]/15 to-[#ec4899]/15'
                                : isLight
                                  ? 'border-[#786ec8]/20 bg-white/85 hover:border-[#4c46e5]/50'
                                  : 'border-white/15 bg-white/[0.06] hover:border-white/30'
                        }`}
                    >
                        <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                                !data.hotel_booking_requested
                                    ? isLight
                                        ? 'border-[#4c46e5] bg-[#4c46e5]'
                                        : 'border-[#ec4899] bg-[#ec4899]'
                                    : isLight
                                      ? 'border-slate-300'
                                      : 'border-white/30'
                            }`}
                        >
                            {!data.hotel_booking_requested && (
                                <span className="h-2 w-2 rounded-full bg-white" />
                            )}
                        </span>
                        <div>
                            <b className="block text-sm font-bold">
                                No hotel request needed
                            </b>
                            <small
                                className={
                                    isLight
                                        ? 'text-xs text-[#6b6f93]'
                                        : 'text-xs text-[#a4abd0]'
                                }
                            >
                                I will arrange my own accommodation
                            </small>
                        </div>
                    </button>

                    <button
                        type="button"
                        aria-pressed={data.hotel_booking_requested}
                        onClick={() =>
                            setData('hotel_booking_requested', true)
                        }
                        className={`flex items-start gap-3 rounded-[18px] border-2 px-4 py-4 text-left transition ${
                            data.hotel_booking_requested
                                ? isLight
                                    ? 'border-[#4c46e5] bg-white shadow-[0_0_0_4px_rgba(124,58,237,0.14)]'
                                    : 'border-[#ec4899]/70 bg-gradient-to-br from-[#a855f7]/15 to-[#ec4899]/15'
                                : isLight
                                  ? 'border-[#786ec8]/20 bg-white/85 hover:border-[#4c46e5]/50'
                                  : 'border-white/15 bg-white/[0.06] hover:border-white/30'
                        }`}
                    >
                        <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                                data.hotel_booking_requested
                                    ? isLight
                                        ? 'border-[#4c46e5] bg-[#4c46e5]'
                                        : 'border-[#ec4899] bg-[#ec4899]'
                                    : isLight
                                      ? 'border-slate-300'
                                      : 'border-white/30'
                            }`}
                        >
                            {data.hotel_booking_requested && (
                                <span className="h-2 w-2 rounded-full bg-white" />
                            )}
                        </span>
                        <div>
                            <b className="block text-sm font-bold">
                                Request hotel booking assistance
                            </b>
                            <small
                                className={
                                    isLight
                                        ? 'text-xs text-[#6b6f93]'
                                        : 'text-xs text-[#a4abd0]'
                                }
                            >
                                Yes, please contact me with hotel options (no payment now)
                            </small>
                        </div>
                    </button>
                </div>

                {data.hotel_booking_requested && (
                    <div>
                        <label
                            htmlFor="hotel_booking_notes"
                            className={`mb-1.5 block text-xs font-semibold ${
                                isLight ? 'text-slate-700' : 'text-[#dee6ff]/90'
                            }`}
                        >
                            Preferences / Remarks (optional)
                        </label>
                        <textarea
                            id="hotel_booking_notes"
                            rows={3}
                            maxLength={500}
                            value={data.hotel_booking_notes}
                            onChange={(e) =>
                                setData('hotel_booking_notes', e.target.value)
                            }
                            placeholder="e.g. Need 1 room for 2 nights (7–9 Jan 2028), preferred budget or hotel type"
                            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-4 ${
                                isLight
                                    ? 'border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:border-[#4c46e5] focus:bg-white focus:ring-[#4c46e5]/15'
                                    : 'border-white/15 bg-white/[0.08] text-white placeholder-white/45 focus:border-[#f2bd48] focus:ring-[#f2bd48]/15'
                            }`}
                        />
                        <InputError
                            message={errors.hotel_booking_notes}
                            className="mt-1.5"
                        />
                    </div>
                )}

                <div
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm ${
                        isLight
                            ? 'border-indigo-100 bg-indigo-50/70 text-[#1c1548]'
                            : 'border-white/10 bg-white/[0.05] text-white'
                    }`}
                >
                    <span className="font-medium">
                        Registration Total (Hotel: ₹0)
                    </span>
                    <b className="text-base font-extrabold">
                        ₹{formatInrAmount(regCharge)}
                    </b>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                        type="button"
                        onClick={() => onGoToStep?.(3)}
                        className={`rounded-xl border px-5 py-2.5 text-xs font-bold transition ${
                            isLight
                                ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
                        }`}
                    >
                        ← Back
                    </button>

                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-gradient-to-br from-[#6d28d9] to-[#c026d3] px-6 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-105 disabled:opacity-60"
                    >
                        {processing ? 'Saving...' : 'Continue to Payment →'}
                    </button>
                </div>
            </form>
        );
    }

    return (
        <form onSubmit={submit} className="space-y-5">
            <div>
                <div className={`text-[11px] font-bold uppercase tracking-[0.12em] ${isLight ? 'text-[#9333ea]' : 'text-[#f472b6]'}`}>
                    Step 4 of 4
                </div>
                <h2 className="mt-1.5 text-[22px] font-bold tracking-tight">
                    Select hotel
                </h2>
                <p className={`mt-1 text-sm ${isLight ? 'text-[#6b6f93]' : 'text-[#a4abd0]'}`}>
                    Stay 7 to 9 January 2028 (2 nights, incl. GST), or choose to arrange your own.
                </p>
            </div>

            {isStandaloneChild && (
                <div className="rounded-2xl border border-fuchsia-300/60 bg-fuchsia-50/90 p-3.5 text-xs font-semibold text-fuchsia-900">
                    Standalone child registrations share the parent&apos;s room — hotel booking is disabled.
                </div>
            )}

            {/* Hotel Not Required Option */}
            <button
                type="button"
                aria-pressed={!data.hotel_option}
                onClick={() => setData({ hotel_option: '', hotel_rooms: 0 })}
                className={`flex w-full items-center justify-between gap-3 rounded-[18px] border-2 px-4 py-3.5 text-left transition ${
                    !data.hotel_option
                        ? isLight
                            ? 'border-[#4c46e5] bg-white shadow-[0_0_0_4px_rgba(124,58,237,0.14)]'
                            : 'border-[#ec4899]/70 bg-gradient-to-br from-[#a855f7]/15 to-[#ec4899]/15 shadow-[0_0_0_4px_rgba(236,72,153,0.18)]'
                        : isLight
                          ? 'border-[#786ec8]/20 bg-white/85 hover:border-[#4c46e5]/50'
                          : 'border-white/15 bg-white/[0.06] hover:border-white/30'
                }`}
            >
                <div className="flex items-center gap-3">
                    <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                            !data.hotel_option
                                ? isLight
                                    ? 'border-[#4c46e5] bg-[#4c46e5] text-white'
                                    : 'border-[#ec4899] bg-gradient-to-br from-[#a855f7] to-[#ec4899] text-white'
                                : isLight
                                  ? 'border-slate-300'
                                  : 'border-white/30'
                        }`}
                    >
                        {!data.hotel_option && (
                            <span className="h-2 w-2 rounded-full bg-current" />
                        )}
                    </span>
                    <div>
                        <b className="block text-sm font-bold">Hotel not required</b>
                        <small className={isLight ? 'text-xs text-[#6b6f93]' : 'text-xs text-[#a4abd0]'}>
                            I do not need accommodation / will arrange my own stay
                        </small>
                    </div>
                </div>
                <span
                    className={`shrink-0 text-sm font-bold ${
                        isLight ? 'text-emerald-700' : 'text-[#34d399]'
                    }`}
                >
                    ₹0
                </span>
            </button>

            {/* Hotel Cards Grid: compact row on mobile, vertical cards on sm+ */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {hotels.map((hotel, idx) => {
                    const selected = data.hotel_option === hotel.key;
                    return (
                        <button
                            key={hotel.key}
                            type="button"
                            disabled={isStandaloneChild}
                            aria-pressed={selected}
                            onClick={() => selectHotel(hotel.key)}
                            className={`flex flex-row items-center gap-3 overflow-hidden rounded-[18px] border-2 p-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-50 sm:flex-col sm:items-stretch sm:gap-0 sm:p-0 ${
                                selected
                                    ? isLight
                                        ? 'border-[#4c46e5] bg-white shadow-[0_0_0_4px_rgba(124,58,237,0.14)]'
                                        : 'border-[#ec4899]/70 bg-gradient-to-br from-[#a855f7]/15 to-[#ec4899]/15 shadow-[0_0_0_4px_rgba(236,72,153,0.18)]'
                                    : isLight
                                      ? 'border-[#786ec8]/20 bg-white/85 hover:border-[#4c46e5]/50'
                                      : 'border-white/15 bg-white/[0.06] hover:border-white/30'
                            }`}
                        >
                            <div
                                className={`grid h-14 w-14 shrink-0 place-items-center rounded-xl text-2xl sm:h-[76px] sm:w-full sm:rounded-none sm:text-3xl ${
                                    isLight
                                        ? 'bg-gradient-to-br from-[#7c3aed]/20 to-[#ec4899]/20'
                                        : 'bg-gradient-to-br from-[#7c3aed]/35 to-[#ec4899]/25'
                                }`}
                            >
                                {HOTEL_ICONS[idx % HOTEL_ICONS.length]}
                            </div>
                            <div className="grid min-w-0 flex-1 gap-0.5 sm:gap-1 sm:px-4 sm:py-3">
                                <b className="truncate text-sm font-bold leading-snug sm:whitespace-normal">
                                    {hotel.name}
                                </b>
                                <small className={isLight ? 'text-xs text-[#6b6f93]' : 'text-xs text-[#a4abd0]'}>
                                    {hotel.distance} · {hotel.per_night_label}
                                </small>
                                <em
                                    className={`mt-0.5 text-sm font-bold not-italic sm:mt-1 ${
                                        isLight ? 'text-[#7c3aed]' : 'text-[#f472b6]'
                                    }`}
                                >
                                    {formatInrAmount(hotel.total_per_room)} / 2 nights
                                </em>
                            </div>
                        </button>
                    );
                })}
            </div>

            {selectedHotel && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="grid gap-1.5">
                        <label htmlFor="hotel_rooms" className="text-[12.5px] font-bold">
                            Rooms (1 to {maxRooms}) <span className="text-[#e11d48]">*</span>
                        </label>
                        <input
                            id="hotel_rooms"
                            type="number"
                            min={1}
                            max={maxRooms}
                            value={roomsCount}
                            onChange={(e) =>
                                setData(
                                    'hotel_rooms',
                                    Math.min(maxRooms, Math.max(1, Number(e.target.value || 1))),
                                )
                            }
                            className={`h-12 w-full rounded-[13px] border px-3.5 text-sm font-bold transition focus:outline-none ${
                                isLight
                                    ? 'border-[#786ec8]/25 bg-white/85 text-[#14163a] focus:border-[#4c46e5] focus:ring-4 focus:ring-[#7c3aed]/15'
                                    : 'border-white/15 bg-white/[0.07] text-[#f3f1f8] focus:border-[#ec4899] focus:ring-4 focus:ring-[#ec4899]/15'
                            }`}
                        />
                    </div>

                    <div className="grid gap-1.5">
                        <span className="text-[12.5px] font-bold">Stay Period</span>
                        <div
                            className={`flex h-12 items-center rounded-[13px] border px-3.5 text-xs font-medium ${
                                isLight
                                    ? 'border-[#786ec8]/20 bg-[#7f7fc8]/5 text-[#6b6f93]'
                                    : 'border-white/15 bg-white/[0.05] text-[#a4abd0]'
                            }`}
                        >
                            7 to 9 January 2028 · 2 Nights (Up to 2 adults + breakfast)
                        </div>
                    </div>
                </div>
            )}

            <InputError message={errors.hotel_option || errors.hotel_rooms} />

            {/* Note from PDF Page 1 */}
            <div
                className={`rounded-2xl border p-4 text-[13px] leading-relaxed ${
                    isLight
                        ? 'border-fuchsia-300/50 bg-fuchsia-50/80 text-[#14163a]'
                        : 'border-[#f472b6]/35 bg-[#ec4899]/10 text-[#f3f1f8]'
                }`}
            >
                <b>Good to know:</b> The hotel room prices shown are Early bird prices and are
                subject to change as per the hotel&apos;s policy. Charges are for up to two adults,
                with breakfast; an extra bed is charged separately for every person above the age
                of 5. <b>Very limited rooms: first come, first served.</b>
            </div>

            {/* Totals Breakdown Table */}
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
                        Hotel ({selectedHotel ? `${selectedHotel.name} × ${roomsCount}` : 'Hotel not required'})
                    </span>
                    <b>{formatInrAmount(hotelAmount)}</b>
                </div>
                <div
                    className={`flex items-center justify-between px-4 py-3.5 text-base font-bold ${
                        isLight ? 'bg-[#7f7fc8]/10' : 'bg-white/[0.08]'
                    }`}
                >
                    <span>Total payable</span>
                    <span>{formatInrAmount(grandTotal)}</span>
                </div>
            </div>

            <div
                className={`flex flex-wrap items-center justify-between gap-3 border-t pt-5 ${
                    isLight ? 'border-[#786ec8]/20' : 'border-white/15'
                }`}
            >
                <button
                    type="button"
                    onClick={() => onGoToStep(3)}
                    className={`inline-flex items-center justify-center rounded-xl border px-4 py-2.5 text-[13px] font-bold transition ${
                        isLight
                            ? 'border-[#786ec8]/20 bg-white/85 text-[#14163a] hover:bg-white'
                            : 'border-white/15 bg-white/[0.07] text-[#eef2ff] hover:bg-white/15'
                    }`}
                >
                    ← Back
                </button>
                <button
                    type="submit"
                    disabled={processing}
                    className={`inline-flex items-center justify-center rounded-xl px-6 py-3 text-[13px] font-bold shadow-lg transition hover:brightness-105 disabled:opacity-50 ${
                        isLight
                            ? 'bg-gradient-to-br from-[#4c46e5] to-[#7c3aed] text-white shadow-[0_8px_22px_rgba(76,70,229,0.3)]'
                            : 'bg-gradient-to-r from-[#a855f7] via-[#d946ef] to-[#ec4899] text-white shadow-[0_8px_22px_rgba(217,70,239,0.35)]'
                    }`}
                >
                    {processing ? 'Saving...' : 'Submit registration ✓'}
                </button>
            </div>
        </form>
    );
}
