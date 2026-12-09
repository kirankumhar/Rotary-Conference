import InputError from '@/Components/InputError';
import { formatInrAmount } from '@/Utils/cloud9Validation';
import { useForm } from '@inertiajs/react';
import { useMemo } from 'react';

export default function StepSelectHotel({ registration, cloud9, onGoToStep }) {
    const hotels = cloud9?.hotels || [];
    const maxRooms = Number(cloud9?.max_rooms ?? 5);

    const { data, setData, post, processing, errors } = useForm({
        hotel_option: registration.hotel_option || '',
        hotel_rooms: registration.hotel_option ? Math.max(1, Number(registration.hotel_rooms || 1)) : 0,
    });

    const selectedHotel = useMemo(
        () => hotels.find((h) => h.key === data.hotel_option) || null,
        [hotels, data.hotel_option],
    );

    const roomsCount = data.hotel_option ? Math.max(1, Number(data.hotel_rooms || 1)) : 0;
    const hotelAmount = selectedHotel ? selectedHotel.total_per_room * roomsCount : 0;
    const regCharge = Number(registration.registration_charge || 0);
    const grandTotal = regCharge + hotelAmount;

    const selectHotel = (key) => {
        if (data.hotel_option === key) {
            setData({ hotel_option: '', hotel_rooms: 0 });
        } else {
            setData({
                hotel_option: key,
                hotel_rooms: Math.max(1, Number(data.hotel_rooms || 1)),
            });
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('registration.hotel'));
    };

    return (
        <form onSubmit={submit} className="space-y-5">
            <div className="border-b border-slate-100 pb-3">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#b45309]">
                    Step 4 of 4 · Optional Stay (7 to 9 January 2028, 2 nights)
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#1c1548]">
                    Hotel Options <span className="text-sm font-normal text-slate-500">(optional · tick one)</span>
                </h2>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-rose-200/80 shadow-sm">
                <table className="min-w-full divide-y divide-rose-100 text-left text-xs">
                    <thead>
                        <tr className="bg-[#9f1239] text-white">
                            <th className="px-4 py-3 font-bold uppercase tracking-wider">
                                Hotel (km from venue)
                            </th>
                            <th className="px-3 py-3 text-center font-bold uppercase tracking-wider">
                                Per Room / Night
                            </th>
                            <th className="px-3 py-3 text-center font-bold uppercase tracking-wider">
                                Total Per Room (2 nights, incl. GST)
                            </th>
                            <th className="px-3 py-3 text-center font-bold uppercase tracking-wider">
                                Rooms
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-rose-100 bg-white">
                        {hotels.map((hotel) => {
                            const selected = data.hotel_option === hotel.key;
                            return (
                                <tr
                                    key={hotel.key}
                                    onClick={() => selectHotel(hotel.key)}
                                    className={`cursor-pointer transition ${
                                        selected ? 'bg-rose-50/80' : 'hover:bg-slate-50'
                                    }`}
                                >
                                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                                        <label className="flex cursor-pointer items-center gap-2.5">
                                            <input
                                                type="checkbox"
                                                checked={selected}
                                                onChange={() => selectHotel(hotel.key)}
                                                onClick={(e) => e.stopPropagation()}
                                                className="h-4 w-4 rounded border-slate-300 text-[#9f1239] focus:ring-[#9f1239]"
                                            />
                                            <span>
                                                {hotel.name}{' '}
                                                <span className="font-normal text-slate-500">
                                                    ({hotel.distance})
                                                </span>
                                            </span>
                                        </label>
                                    </td>
                                    <td className="px-3 py-3.5 text-center text-slate-700">
                                        {hotel.per_night_label}
                                    </td>
                                    <td className="px-3 py-3.5 text-center font-bold text-[#9f1239]">
                                        {formatInrAmount(hotel.total_per_room)}
                                    </td>
                                    <td
                                        className="px-3 py-2 text-center"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {selected ? (
                                            <input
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
                                                className="h-9 w-20 rounded-lg border border-rose-300 bg-white px-2 text-center text-sm font-bold text-slate-900 focus:border-[#9f1239] focus:ring-2 focus:ring-[#9f1239]/20"
                                            />
                                        ) : (
                                            <span className="text-slate-300">—</span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                <span className="text-slate-600">
                    {selectedHotel
                        ? `Selected: ${selectedHotel.name} × ${roomsCount} room(s)`
                        : 'No hotel selected (optional)'}
                </span>
                {selectedHotel && (
                    <button
                        type="button"
                        onClick={() => setData({ hotel_option: '', hotel_rooms: 0 })}
                        className="font-semibold text-rose-600 hover:text-rose-700"
                    >
                        Clear hotel selection
                    </button>
                )}
            </div>
            <InputError message={errors.hotel_option || errors.hotel_rooms} />

            {/* Note from PDF Page 1 */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-950">
                <p>
                    <strong>Note:</strong> The hotel room prices shown are Early bird prices and
                    are subject to change as per the hotel&apos;s policy. Charges are for up to two
                    adults, with breakfast; an extra bed is charged separately for every person
                    above the age of 5. <strong>Very limited rooms: first come, first served;</strong>{' '}
                    early applicants get priority.
                </p>
            </div>

            {/* Totals Summary */}
            <div className="space-y-2 rounded-2xl border border-[#1c1548]/15 bg-[#1c1548]/[0.03] p-4 text-xs">
                <div className="flex items-center justify-between text-slate-700">
                    <span>Registration Charges</span>
                    <span className="font-bold text-slate-900">{formatInrAmount(regCharge)}</span>
                </div>
                <div className="flex items-center justify-between text-slate-700">
                    <span>Total hotel amount (total per room × rooms)</span>
                    <span className="font-bold text-[#9f1239]">{formatInrAmount(hotelAmount)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-[#1c1548]">
                    <span>Total Amount (Steps 1–4)</span>
                    <span>{formatInrAmount(grandTotal)}</span>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                    type="button"
                    onClick={() => onGoToStep(3)}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                    ← Back
                </button>
                <button
                    type="submit"
                    disabled={processing}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#5b2d86] to-[#1c1548] px-6 text-sm font-semibold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                >
                    {processing ? 'Saving...' : 'Save Hotel Selection'}
                </button>
            </div>
        </form>
    );
}