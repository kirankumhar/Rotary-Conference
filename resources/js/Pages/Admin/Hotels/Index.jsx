import AdminHubLayout from '@/Layouts/AdminHubLayout';
import { toast } from '@/Components/Toaster';
import { formatInrAmount } from '@/Utils/cloud9Validation';
import { Head, Link, router } from '@inertiajs/react';

export default function AdminHotelsIndex({ hotels = [], status }) {
    const handleDelete = (hotel) => {
        if (!window.confirm(`Delete "${hotel.name}"?`)) return;
        router.delete(route('admin.hotels.destroy', hotel.id), {
            preserveScroll: true,
            onSuccess: () => toast.success('Hotel removed.'),
        });
    };

    return (
        <AdminHubLayout
            active="hotels"
            title="Conference Hotels"
            subtitle="Manage Cloud 9 hotel options, 2-night rates, and room limits."
            headerActions={
                <Link
                    href={route('admin.hotels.create')}
                    className="inline-flex h-9 items-center justify-center rounded-xl bg-gradient-to-r from-[#f2bd48] to-[#e5a928] px-4 text-xs font-bold text-[#081230] shadow-sm transition hover:opacity-95"
                >
                    + Add Hotel
                </Link>
            }
        >
            {({ isLight }) => (
                <div
                    className={`w-full min-w-0 overflow-hidden rounded-[20px] border bg-white p-4 text-slate-900 sm:p-7 ${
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
                                Conference Hotels ({hotels.length})
                            </h2>
                            <p className="mt-1 text-xs text-[#6d6488]">
                                View all hotel options, 2-night rates (incl. GST), room limits, and
                                visibility in the delegate registration wizard.
                            </p>
                        </div>

                        <Link
                            href={route('admin.hotels.create')}
                            className="inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#49328a] to-[#5d47c8] px-4 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                        >
                            + Add Hotel
                        </Link>
                    </div>

                    {status && (
                        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
                            {status}
                        </div>
                    )}

                    <div className="mt-6">
                        {hotels.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-[#dcd3f3] bg-[#faf8fe] p-10 text-center">
                                <p className="text-sm font-semibold text-[#3b305c]">
                                    No hotels configured yet
                                </p>
                                <p className="mt-1 text-xs text-[#6d6488]">
                                    Add your first hotel option to display it in the registration
                                    wizard.
                                </p>
                                <Link
                                    href={route('admin.hotels.create')}
                                    className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#49328a] to-[#5d47c8] px-5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                                >
                                    + Add Hotel
                                </Link>
                            </div>
                        ) : (
                            <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#ebe6f7]">
                                <div className="w-full overflow-x-auto">
                                    <table className="w-full min-w-[720px] divide-y divide-[#ebe6f7] text-left text-xs">
                                    <thead className="bg-[#faf8fe] text-[11px] font-bold uppercase tracking-wider text-[#7c7399]">
                                        <tr>
                                            <th className="px-4 py-3.5">Hotel</th>
                                            <th className="px-4 py-3.5">Distance</th>
                                            <th className="px-4 py-3.5">Rate Label</th>
                                            <th className="px-4 py-3.5">2-Night Total</th>
                                            <th className="px-4 py-3.5">Rooms Booked</th>
                                            <th className="px-4 py-3.5">Status</th>
                                            <th className="px-4 py-3.5 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#f3effc] bg-white">
                                        {hotels.map((hotel) => (
                                            <tr
                                                key={hotel.id}
                                                className="transition hover:bg-[#faf8fe]/80"
                                            >
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        {hotel.image_url ? (
                                                            <img
                                                                src={hotel.image_url}
                                                                alt={hotel.name}
                                                                className="h-12 w-16 shrink-0 rounded-xl border border-[#e3dcf5] object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl border border-dashed border-[#d7cef0] bg-[#faf8fe] text-[10px] font-medium text-[#958cb0]">
                                                                No img
                                                            </div>
                                                        )}
                                                        <div className="min-w-0 max-w-xs">
                                                            <p className="truncate text-sm font-bold text-[#251c42]">
                                                                {hotel.name}
                                                            </p>
                                                            <p className="mt-0.5 text-[11px] text-[#7c7399]">
                                                                #{hotel.sort_order} · {hotel.key}
                                                                {hotel.gallery_count > 0 && (
                                                                    <span className="ml-2 rounded bg-[#ede9fe] px-1.5 py-0.5 text-[10px] font-semibold text-[#49328a]">
                                                                        +{hotel.gallery_count} gallery
                                                                    </span>
                                                                )}
                                                            </p>
                                                            {hotel.description && (
                                                                <p className="mt-0.5 line-clamp-1 text-[11px] text-[#6d6488]">
                                                                    {hotel.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3.5 font-medium text-[#4c4270]">
                                                    {hotel.distance || '—'}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3.5 font-medium text-[#4c4270]">
                                                    {hotel.per_night_label}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3.5 font-bold text-[#251c42]">
                                                    {formatInrAmount(hotel.total_per_room)}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3.5">
                                                    <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                                                        {hotel.booked_rooms ?? 0}
                                                        {hotel.total_rooms
                                                            ? ` / ${hotel.total_rooms}`
                                                            : ''}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3.5">
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                                            hotel.is_active
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : 'bg-slate-100 text-slate-500'
                                                        }`}
                                                    >
                                                        {hotel.is_active ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-2">
                                                        <Link
                                                            href={route(
                                                                'admin.hotels.edit',
                                                                hotel.id,
                                                            )}
                                                            className="inline-flex h-8 items-center justify-center rounded-lg border border-[#dcd3f3] bg-[#faf8fe] px-3 text-xs font-semibold text-[#49328a] transition hover:bg-[#ede9fe]"
                                                        >
                                                            Edit
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(hotel)}
                                                            className="inline-flex h-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </AdminHubLayout>
    );
}
