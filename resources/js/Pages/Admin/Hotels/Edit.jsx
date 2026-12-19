import AdminHubLayout from '@/Layouts/AdminHubLayout';
import { toast } from '@/Components/Toaster';
import { Head, Link, router, useForm } from '@inertiajs/react';
import HotelForm from './Partials/HotelForm';

export default function AdminHotelsEdit({ hotel }) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'put',
        name: hotel.name || '',
        distance: hotel.distance || '',
        description: hotel.description || '',
        image: null,
        remove_image: false,
        gallery: [],
        remove_gallery_ids: [],
        per_night_label: hotel.per_night_label || '',
        total_per_room: hotel.total_per_room ?? 0,
        total_rooms: hotel.total_rooms ?? '',
        sort_order: hotel.sort_order ?? 0,
        is_active: Boolean(hotel.is_active),
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.hotels.update', hotel.id), {
            forceFormData: true,
            onSuccess: () => toast.success(`"${data.name}" updated.`),
        });
    };

    const handleDelete = () => {
        if (!window.confirm(`Delete "${hotel.name}"?`)) return;
        router.delete(route('admin.hotels.destroy', hotel.id), {
            onSuccess: () => toast.success('Hotel removed.'),
        });
    };

    return (
        <AdminHubLayout
            active="hotels"
            title="Edit Hotel"
            subtitle={`Updating ${hotel.name}`}
            headerActions={
                <Link
                    href={route('admin.hotels.index')}
                    className="inline-flex h-9 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-bold transition hover:bg-white/20"
                >
                    ← Back to Hotels
                </Link>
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
                    <Head title={`Edit ${hotel.name}`} />

                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-lg bg-[#f4f1fb] px-2.5 py-1 text-[11px] font-bold text-[#49328a]">
                                    #{hotel.sort_order} · {hotel.key}
                                </span>
                                <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                                    Booked Rooms: {hotel.booked_rooms ?? 0}
                                    {hotel.total_rooms ? ` / ${hotel.total_rooms}` : ''}
                                </span>
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                        hotel.is_active
                                            ? 'bg-emerald-50 text-emerald-700'
                                            : 'bg-slate-100 text-slate-500'
                                    }`}
                                >
                                    {hotel.is_active ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-[#251c42]">
                                Edit Hotel
                            </h2>
                            <p className="mt-1 text-xs text-[#6d6488]">
                                Update rates, room limits, description, or replace the hotel image.
                            </p>
                        </div>

                        <Link
                            href={route('admin.hotels.index')}
                            className="inline-flex h-10 items-center justify-center rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-4 text-xs font-semibold text-[#49328a] transition hover:bg-[#f2edfb]"
                        >
                            ← Back to List
                        </Link>
                    </div>

                    <HotelForm
                        data={data}
                        setData={setData}
                        errors={errors}
                        processing={processing}
                        existingImageUrl={hotel.image_url}
                        existingGallery={hotel.gallery || []}
                        onSubmit={submit}
                        submitLabel="Save Changes"
                        processingLabel="Saving..."
                        cancelHref={route('admin.hotels.index')}
                        extraActions={
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="inline-flex h-11 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-4 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                            >
                                Delete Hotel
                            </button>
                        }
                    />
                </div>
            )}
        </AdminHubLayout>
    );
}
