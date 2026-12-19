import AdminHubLayout from '@/Layouts/AdminHubLayout';
import { toast } from '@/Components/Toaster';
import { Head, Link, useForm } from '@inertiajs/react';
import HotelForm from './Partials/HotelForm';

export default function AdminHotelsCreate({ nextSortOrder = 1 }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        distance: '',
        description: '',
        image: null,
        remove_image: false,
        gallery: [],
        remove_gallery_ids: [],
        per_night_label: '',
        total_per_room: '',
        total_rooms: '',
        sort_order: nextSortOrder,
        is_active: true,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.hotels.store'), {
            forceFormData: true,
            onSuccess: () => toast.success('Hotel created successfully.'),
        });
    };

    return (
        <AdminHubLayout
            active="hotels"
            title="Add Hotel"
            subtitle="Create a new conference hotel option for Cloud 9."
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
                    <Head title="Add Hotel" />

                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-widest text-[#7c7399]">
                                Accommodation · Create
                            </p>
                            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#251c42]">
                                Add New Conference Hotel
                            </h2>
                            <p className="mt-1 text-xs text-[#6d6488]">
                                Add hotel details, 2-night rate, description, and an optional
                                cover image.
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
                        onSubmit={submit}
                        submitLabel="Create Hotel"
                        processingLabel="Creating..."
                        cancelHref={route('admin.hotels.index')}
                    />
                </div>
            )}
        </AdminHubLayout>
    );
}
