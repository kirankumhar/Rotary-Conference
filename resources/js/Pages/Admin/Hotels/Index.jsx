import AdminHubLayout from '@/Layouts/AdminHubLayout';
import InputError from '@/Components/InputError';
import { toast } from '@/Components/Toaster';
import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

function HotelRow({ hotel }) {
    const { data, setData, put, processing, errors } = useForm({
        name: hotel.name || '',
        distance: hotel.distance || '',
        per_night_label: hotel.per_night_label || '',
        total_per_room: hotel.total_per_room ?? 0,
        total_rooms: hotel.total_rooms ?? '',
        sort_order: hotel.sort_order ?? 0,
        is_active: Boolean(hotel.is_active),
    });

    const save = (e) => {
        e.preventDefault();
        put(route('admin.hotels.update', hotel.id), {
            preserveScroll: true,
            onSuccess: () => toast.success(`"${data.name}" updated.`),
        });
    };

    const handleDelete = () => {
        if (!window.confirm(`Delete "${hotel.name}"?`)) return;
        router.delete(route('admin.hotels.destroy', hotel.id), {
            preserveScroll: true,
            onSuccess: () => toast.success('Hotel removed.'),
        });
    };

    return (
        <form
            onSubmit={save}
            className="rounded-2xl border border-[#ebe6f7] bg-white p-4 shadow-sm transition hover:border-[#d7cef0]"
        >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#f3effc] pb-2.5">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#f4f1fb] px-2.5 py-1 text-[11px] font-bold text-[#49328a]">
                        #{hotel.sort_order} · {hotel.key}
                    </span>
                    <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                        Booked Rooms: {hotel.booked_rooms ?? 0}
                        {hotel.total_rooms ? ` / ${hotel.total_rooms}` : ''}
                    </span>
                </div>
                <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        data.is_active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                    }`}
                >
                    {data.is_active ? 'Active' : 'Inactive'}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
                <div className="md:col-span-4">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                        Hotel Name
                    </label>
                    <input
                        type="text"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-medium text-[#251c42] focus:border-[#5d47c8] focus:bg-white focus:outline-none"
                    />
                    <InputError message={errors.name} className="mt-1" />
                </div>

                <div className="md:col-span-2">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                        Distance
                    </label>
                    <input
                        type="text"
                        value={data.distance}
                        onChange={(e) => setData('distance', e.target.value)}
                        placeholder="e.g. 1.2 km"
                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-medium text-[#251c42] focus:border-[#5d47c8] focus:bg-white focus:outline-none"
                    />
                    <InputError message={errors.distance} className="mt-1" />
                </div>

                <div className="md:col-span-3">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                        Per Room / Night Label
                    </label>
                    <input
                        type="text"
                        value={data.per_night_label}
                        onChange={(e) => setData('per_night_label', e.target.value)}
                        placeholder="Rs 6,500 + 5% GST"
                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-medium text-[#251c42] focus:border-[#5d47c8] focus:bg-white focus:outline-none"
                    />
                    <InputError message={errors.per_night_label} className="mt-1" />
                </div>

                <div className="md:col-span-3">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                        Total Per Room (2 Nights, INR)
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={data.total_per_room}
                        onChange={(e) => setData('total_per_room', e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-bold text-[#251c42] focus:border-[#5d47c8] focus:bg-white focus:outline-none"
                    />
                    <InputError message={errors.total_per_room} className="mt-1" />
                </div>

                <div className="md:col-span-3">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                        Max Rooms Cap (Optional)
                    </label>
                    <input
                        type="number"
                        min="1"
                        value={data.total_rooms}
                        onChange={(e) => setData('total_rooms', e.target.value)}
                        placeholder="Unlimited"
                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-medium text-[#251c42] focus:border-[#5d47c8] focus:bg-white focus:outline-none"
                    />
                    <InputError message={errors.total_rooms} className="mt-1" />
                </div>

                <div className="md:col-span-2">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                        Sort Order
                    </label>
                    <input
                        type="number"
                        min="0"
                        value={data.sort_order}
                        onChange={(e) => setData('sort_order', e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-medium text-[#251c42] focus:border-[#5d47c8] focus:bg-white focus:outline-none"
                    />
                    <InputError message={errors.sort_order} className="mt-1" />
                </div>

                <div className="flex items-center md:col-span-2 md:pb-2">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#3b305c]">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-[#49328a] focus:ring-[#5d47c8]"
                        />
                        Active
                    </label>
                </div>

                <div className="flex items-center justify-end gap-2 md:col-span-5">
                    <button
                        type="button"
                        onClick={handleDelete}
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                        Delete
                    </button>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#49328a] to-[#5d47c8] px-5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
                    >
                        {processing ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </form>
    );
}

export default function AdminHotelsIndex({ hotels = [], status }) {
    const [showNewHotel, setShowNewHotel] = useState(false);

    const {
        data: newHotel,
        setData: setNewHotel,
        post: postHotel,
        processing: creatingHotel,
        errors: newHotelErrors,
        reset: resetNewHotel,
    } = useForm({
        name: '',
        distance: '',
        per_night_label: '',
        total_per_room: '',
        total_rooms: '',
        sort_order: hotels.length + 1,
        is_active: true,
    });

    const submitNewHotel = (e) => {
        e.preventDefault();
        postHotel(route('admin.hotels.store'), {
            preserveScroll: true,
            onSuccess: () => {
                resetNewHotel();
                setShowNewHotel(false);
                toast.success('Hotel added.');
            },
        });
    };

    return (
        <AdminHubLayout
            active="hotels"
            title="Conference Hotels"
            subtitle="Manage Cloud 9 hotel options, 2-night rates, and room limits."
            headerActions={
                <button
                    type="button"
                    onClick={() => setShowNewHotel((v) => !v)}
                    className="inline-flex h-9 items-center justify-center rounded-xl bg-gradient-to-r from-[#f2bd48] to-[#e5a928] px-4 text-xs font-bold text-[#081230] shadow-sm transition hover:opacity-95"
                >
                    {showNewHotel ? 'Close Form' : '+ Add Hotel'}
                </button>
            }
        >
            {({ isLight }) => (
                <div
                    className={`rounded-[20px] border bg-white p-5 text-slate-900 sm:p-7 ${
                        isLight
                            ? 'border-slate-200/90 shadow-[0_8px_32px_rgba(15,23,42,0.06)]'
                            : 'border-white/15 shadow-[0_16px_44px_rgba(2,6,23,0.45)]'
                    }`}
                >
                    <Head title="Hotels Management" />

                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-widest text-[#7c7399]">
                                Accommodation · Cloud 9
                            </p>
                            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#251c42]">
                                Conference Hotels
                            </h2>
                            <p className="mt-1 text-xs text-[#6d6488]">
                                Manage hotel options, 2-night rates (incl. GST), room limits, and
                                visibility in the delegate registration wizard.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowNewHotel((v) => !v)}
                            className="inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#49328a] to-[#5d47c8] px-4 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                        >
                            {showNewHotel ? 'Close Form' : '+ Add Hotel'}
                        </button>
                    </div>

                    {status && (
                        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
                            {status}
                        </div>
                    )}

                    {showNewHotel && (
                        <form
                            onSubmit={submitNewHotel}
                            className="mt-5 rounded-2xl border border-[#dcd3f3] bg-[#faf8fe] p-5 shadow-sm"
                        >
                            <h2 className="text-sm font-bold text-[#251c42]">Add New Hotel</h2>
                            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                                        Hotel Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={newHotel.name}
                                        onChange={(e) => setNewHotel('name', e.target.value)}
                                        placeholder="e.g. Hotel Clarks Amer"
                                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-white px-3 text-xs font-medium text-[#251c42]"
                                    />
                                    <InputError message={newHotelErrors.name} className="mt-1" />
                                </div>

                                <div>
                                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                                        Distance from Venue
                                    </label>
                                    <input
                                        type="text"
                                        value={newHotel.distance}
                                        onChange={(e) => setNewHotel('distance', e.target.value)}
                                        placeholder="e.g. 2.5 km"
                                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-white px-3 text-xs font-medium text-[#251c42]"
                                    />
                                    <InputError
                                        message={newHotelErrors.distance}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                                        Per Room / Night Label *
                                    </label>
                                    <input
                                        type="text"
                                        value={newHotel.per_night_label}
                                        onChange={(e) =>
                                            setNewHotel('per_night_label', e.target.value)
                                        }
                                        placeholder="e.g. Rs 7,000 + 5% GST"
                                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-white px-3 text-xs font-medium text-[#251c42]"
                                    />
                                    <InputError
                                        message={newHotelErrors.per_night_label}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                                        Total Per Room (2 Nights, INR) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={newHotel.total_per_room}
                                        onChange={(e) =>
                                            setNewHotel('total_per_room', e.target.value)
                                        }
                                        placeholder="e.g. 14700"
                                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-white px-3 text-xs font-bold text-[#251c42]"
                                    />
                                    <InputError
                                        message={newHotelErrors.total_per_room}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7c7399]">
                                        Max Rooms Cap (Optional)
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={newHotel.total_rooms}
                                        onChange={(e) => setNewHotel('total_rooms', e.target.value)}
                                        placeholder="Unlimited"
                                        className="h-10 w-full rounded-xl border border-[#e3dcf5] bg-white px-3 text-xs font-medium text-[#251c42]"
                                    />
                                    <InputError
                                        message={newHotelErrors.total_rooms}
                                        className="mt-1"
                                    />
                                </div>

                                <div className="flex items-end justify-between gap-3">
                                    <label className="flex h-10 cursor-pointer items-center gap-2 text-xs font-semibold text-[#3b305c]">
                                        <input
                                            type="checkbox"
                                            checked={newHotel.is_active}
                                            onChange={(e) =>
                                                setNewHotel('is_active', e.target.checked)
                                            }
                                            className="h-4 w-4 rounded border-slate-300 text-[#49328a]"
                                        />
                                        Active
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={creatingHotel}
                                        className="inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#49328a] to-[#5d47c8] px-5 text-xs font-semibold text-white shadow-sm disabled:opacity-60"
                                    >
                                        {creatingHotel ? 'Adding...' : 'Create Hotel'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}

                    <div className="mt-6 space-y-4">
                        {hotels.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-[#dcd3f3] bg-[#faf8fe] p-8 text-center text-xs text-[#6d6488]">
                                No hotels configured yet. Click &ldquo;+ Add Hotel&rdquo; to add
                                your first hotel option.
                            </div>
                        ) : (
                            hotels.map((hotel) => <HotelRow key={hotel.id} hotel={hotel} />)
                        )}
                    </div>
                </div>
            )}
        </AdminHubLayout>
    );
}
