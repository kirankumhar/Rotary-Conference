import InputError from '@/Components/InputError';
import { formatInrAmount } from '@/Utils/cloud9Validation';
import { useForm } from '@inertiajs/react';
import { useMemo } from 'react';

const HOTEL_ICONS = ['🏰', '🏨', '🛏️', '🏛️'];

export default function StepSelectHotel({ registration, cloud9, isLight = true, onGoToStep }) {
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

    return (
        <form onSubmit={submit} className="space-y-5">
            <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#e8a817]">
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
                <div className="rounded-2xl border border-amber-300/60 bg-amber-50/90 p-3.5 text-xs font-semibold text-amber-900">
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
                            : 'border-[#f2bd48] bg-white/[0.1] shadow-[0_0_0_4px_rgba(242,189,72,0.18)]'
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
                                    : 'border-[#f2bd48] bg-[#f2bd48] text-[#081230]'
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

            {/* Hotel Cards Grid matching Cloud 9 Registration Form.html */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {hotels.map((hotel, idx) => {
                    const selected = data.hotel_option === hotel.key;
                    return (
                        <button
                            key={hotel.key}
                            type="button"
                            disabled={isStandaloneChild}
                            aria-pressed={selected}
                            onClick={() => selectHotel(hotel.key)}
                            className={`flex flex-col overflow-hidden rounded-[18px] border-2 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                selected
                                    ? isLight
                                        ? 'border-[#4c46e5] bg-white shadow-[0_0_0_4px_rgba(124,58,237,0.14)]'
                                        : 'border-[#f2bd48] bg-white/[0.1] shadow-[0_0_0_4px_rgba(242,189,72,0.18)]'
                                    : isLight
                                      ? 'border-[#786ec8]/20 bg-white/85 hover:border-[#4c46e5]/50'
                                      : 'border-white/15 bg-white/[0.06] hover:border-white/30'
                            }`}
                        >
                            <div
                                className={`grid h-[84px] place-items-center text-3xl ${
                                    isLight
                                        ? 'bg-gradient-to-br from-[#4c46e5]/20 to-[#e8a817]/25'
                                        : 'bg-gradient-to-br from-[#4c46e5]/35 to-[#f2bd48]/25'
                                }`}
                            >
                                {HOTEL_ICONS[idx % HOTEL_ICONS.length]}
                            </div>
                            <div className="grid gap-1 px-4 py-3">
                                <b className="text-sm font-bold leading-snug">{hotel.name}</b>
                                <small className={isLight ? 'text-xs text-[#6b6f93]' : 'text-xs text-[#a4abd0]'}>
                                    {hotel.distance} · {hotel.per_night_label}
                                </small>
                                <em
                                    className={`mt-1 text-sm font-bold not-italic ${
                                        isLight ? 'text-[#4c46e5]' : 'text-[#f2bd48]'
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
                                    : 'border-white/15 bg-white/[0.07] text-[#eef2ff] focus:border-[#f2bd48] focus:ring-4 focus:ring-[#f2bd48]/15'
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
                        ? 'border-[#e8a817]/35 bg-[#e8a817]/10 text-[#14163a]'
                        : 'border-[#f2bd48]/35 bg-[#f2bd48]/10 text-[#eef2ff]'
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
                            : 'bg-gradient-to-br from-[#f2bd48] to-[#2dd4bf] text-[#081230] shadow-[0_8px_22px_rgba(242,189,72,0.3)]'
                    }`}
                >
                    {processing ? 'Saving...' : 'Submit registration ✓'}
                </button>
            </div>
        </form>
    );
}
