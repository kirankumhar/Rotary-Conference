import InputError from '@/Components/InputError';
import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function HotelForm({
    data,
    setData,
    errors,
    processing,
    existingImageUrl = null,
    existingGallery = [],
    onSubmit,
    submitLabel = 'Save Hotel',
    processingLabel = 'Saving...',
    cancelHref,
    extraActions = null,
}) {
    const [previewUrl, setPreviewUrl] = useState(null);
    const [galleryPreviews, setGalleryPreviews] = useState([]);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    useEffect(() => {
        return () => {
            galleryPreviews.forEach((p) => URL.revokeObjectURL(p.url));
        };
    }, [galleryPreviews]);

    const handleGalleryChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const newPreviews = files.map((file) => ({
            file,
            url: URL.createObjectURL(file),
        }));

        setGalleryPreviews((prev) => [...prev, ...newPreviews]);
        setData((prev) => ({
            ...prev,
            gallery: [...(prev.gallery || []), ...files],
        }));

        e.target.value = '';
    };

    const removeNewGalleryImage = (idx) => {
        setGalleryPreviews((prev) => {
            const target = prev[idx];
            if (target) URL.revokeObjectURL(target.url);
            return prev.filter((_, i) => i !== idx);
        });
        setData((prev) => ({
            ...prev,
            gallery: (prev.gallery || []).filter((_, i) => i !== idx),
        }));
    };

    const toggleRemoveExistingGallery = (id) => {
        setData((prev) => {
            const current = prev.remove_gallery_ids || [];
            const exists = current.includes(id);
            return {
                ...prev,
                remove_gallery_ids: exists
                    ? current.filter((item) => item !== id)
                    : [...current, id],
            };
        });
    };

    const visibleExistingGallery = existingGallery.filter(
        (img) => !(data.remove_gallery_ids || []).includes(img.id),
    );

    const handleImageChange = (e) => {
        const file = e.target.files?.[0] || null;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(file ? URL.createObjectURL(file) : null);
        setData((prev) => ({
            ...prev,
            image: file,
            remove_image: false,
        }));
    };

    const handleRemoveImage = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
        setData((prev) => ({
            ...prev,
            image: null,
            remove_image: true,
        }));
    };

    const displayImage = previewUrl || (!data.remove_image ? existingImageUrl : null);

    const inputClass =
        'h-11 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3.5 text-sm font-medium text-[#251c42] transition focus:border-[#5d47c8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#5d47c8]/10';
    const labelClass =
        'mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-[#7c7399]';

    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
                <div className="md:col-span-8">
                    <label htmlFor="hotel-name" className={labelClass}>
                        Hotel Name *
                    </label>
                    <input
                        id="hotel-name"
                        type="text"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="e.g. Hotel Royal Orchid, Durgapura"
                        className={inputClass}
                        required
                    />
                    <InputError message={errors.name} className="mt-1.5" />
                </div>

                <div className="md:col-span-4">
                    <label htmlFor="hotel-distance" className={labelClass}>
                        Distance from Venue
                    </label>
                    <input
                        id="hotel-distance"
                        type="text"
                        value={data.distance}
                        onChange={(e) => setData('distance', e.target.value)}
                        placeholder="e.g. 1.2 km"
                        className={inputClass}
                    />
                    <InputError message={errors.distance} className="mt-1.5" />
                </div>

                <div className="md:col-span-6">
                    <label htmlFor="hotel-per-night-label" className={labelClass}>
                        Per Room / Night Label *
                    </label>
                    <input
                        id="hotel-per-night-label"
                        type="text"
                        value={data.per_night_label}
                        onChange={(e) => setData('per_night_label', e.target.value)}
                        placeholder="e.g. Rs 6,500 + 5% GST"
                        className={inputClass}
                        required
                    />
                    <InputError message={errors.per_night_label} className="mt-1.5" />
                </div>

                <div className="md:col-span-6">
                    <label htmlFor="hotel-total-per-room" className={labelClass}>
                        Total Per Room (2 Nights, INR) *
                    </label>
                    <input
                        id="hotel-total-per-room"
                        type="number"
                        step="0.01"
                        min="0"
                        value={data.total_per_room}
                        onChange={(e) => setData('total_per_room', e.target.value)}
                        placeholder="e.g. 13650"
                        className={`${inputClass} font-bold`}
                        required
                    />
                    <InputError message={errors.total_per_room} className="mt-1.5" />
                </div>

                <div className="md:col-span-4">
                    <label htmlFor="hotel-total-rooms" className={labelClass}>
                        Max Rooms Cap (Optional)
                    </label>
                    <input
                        id="hotel-total-rooms"
                        type="number"
                        min="1"
                        value={data.total_rooms}
                        onChange={(e) => setData('total_rooms', e.target.value)}
                        placeholder="Unlimited"
                        className={inputClass}
                    />
                    <InputError message={errors.total_rooms} className="mt-1.5" />
                </div>

                <div className="md:col-span-4">
                    <label htmlFor="hotel-sort-order" className={labelClass}>
                        Sort Order
                    </label>
                    <input
                        id="hotel-sort-order"
                        type="number"
                        min="0"
                        value={data.sort_order}
                        onChange={(e) => setData('sort_order', e.target.value)}
                        className={inputClass}
                    />
                    <InputError message={errors.sort_order} className="mt-1.5" />
                </div>

                <div className="flex items-end md:col-span-4">
                    <label className="flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3.5 text-sm font-semibold text-[#3b305c] transition hover:bg-white">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-[#49328a] focus:ring-[#5d47c8]"
                        />
                        <span>Active (visible to delegates)</span>
                    </label>
                </div>

                <div className="md:col-span-7">
                    <label htmlFor="hotel-description" className={labelClass}>
                        Description (Optional)
                    </label>
                    <textarea
                        id="hotel-description"
                        rows={5}
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        placeholder="Short description, amenities, nearby landmarks, check-in details..."
                        className="w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3.5 py-2.5 text-sm font-medium text-[#251c42] transition focus:border-[#5d47c8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#5d47c8]/10"
                    />
                    <InputError message={errors.description} className="mt-1.5" />
                </div>

                <div className="md:col-span-5">
                    <label className={labelClass}>Hotel Image (Optional)</label>
                    <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-[#d7cef0] bg-[#faf8fe] p-3.5">
                        {displayImage ? (
                            <div className="relative h-36 w-full overflow-hidden rounded-xl border border-[#e3dcf5] bg-white">
                                <img
                                    src={displayImage}
                                    alt={data.name || 'Hotel preview'}
                                    className="h-full w-full object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    className="absolute right-2 top-2 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-slate-900"
                                >
                                    Remove
                                </button>
                            </div>
                        ) : (
                            <div className="flex h-28 w-full flex-col items-center justify-center rounded-xl bg-white text-center text-[#958cb0]">
                                <svg
                                    className="mb-1.5 h-7 w-7 opacity-70"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                >
                                    <rect x="3" y="4" width="18" height="16" rx="2.5" />
                                    <circle cx="8.5" cy="9.5" r="1.5" />
                                    <path d="m21 15-4.5-4.5L7 20" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <span className="text-xs font-medium">No image selected</span>
                            </div>
                        )}

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            className="block w-full text-xs text-[#5c5378] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#ede9fe] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#49328a] hover:file:bg-[#ddd6fe]"
                        />
                        <p className="text-[11px] text-[#8d84a8]">
                            JPG, PNG or WebP · Max 4 MB
                        </p>
                    </div>
                    <InputError message={errors.image} className="mt-1.5" />
                </div>

                {/* Gallery Images (Multiple) */}
                <div className="md:col-span-12">
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                        <label className="text-[11px] font-bold uppercase tracking-wide text-[#7c7399]">
                            Gallery Images (Multiple · Optional)
                        </label>
                        <span className="text-[11px] font-medium text-[#8d84a8]">
                            {visibleExistingGallery.length + galleryPreviews.length} photo
                            {visibleExistingGallery.length + galleryPreviews.length === 1
                                ? ''
                                : 's'}{' '}
                            · Max 20 images (4 MB each)
                        </span>
                    </div>

                    <div className="rounded-2xl border border-dashed border-[#d7cef0] bg-[#faf8fe] p-4">
                        {(visibleExistingGallery.length > 0 || galleryPreviews.length > 0) && (
                            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
                                {visibleExistingGallery.map((img) => (
                                    <div
                                        key={`existing-${img.id}`}
                                        className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#e3dcf5] bg-white"
                                    >
                                        <img
                                            src={img.image_url}
                                            alt="Hotel gallery"
                                            className="h-full w-full object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => toggleRemoveExistingGallery(img.id)}
                                            className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/75 text-xs font-bold text-white transition hover:bg-rose-600"
                                            title="Remove image"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}

                                {galleryPreviews.map((item, idx) => (
                                    <div
                                        key={`new-${idx}`}
                                        className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#c4b5fd] bg-white ring-2 ring-[#7c3aed]/20"
                                    >
                                        <img
                                            src={item.url}
                                            alt={`New gallery ${idx + 1}`}
                                            className="h-full w-full object-cover"
                                        />
                                        <span className="absolute bottom-1.5 left-1.5 rounded-md bg-[#49328a]/85 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                                            New
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => removeNewGalleryImage(idx)}
                                            className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/75 text-xs font-bold text-white transition hover:bg-rose-600"
                                            title="Remove image"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3">
                            <input
                                type="file"
                                multiple
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleGalleryChange}
                                className="block w-full text-xs text-[#5c5378] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#ede9fe] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-[#49328a] hover:file:bg-[#ddd6fe] sm:w-auto"
                            />
                            <span className="text-[11px] text-[#8d84a8]">
                                Select one or more photos to add to the hotel gallery.
                            </span>
                        </div>
                    </div>
                    <InputError
                        message={errors.gallery || errors['gallery.0']}
                        className="mt-1.5"
                    />
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <div>{extraActions}</div>
                <div className="flex items-center gap-2.5">
                    <Link
                        href={cancelHref}
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-[#e3dcf5] bg-white px-5 text-sm font-semibold text-[#4c4270] transition hover:bg-[#faf8fe]"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#49328a] to-[#5d47c8] px-6 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
                    >
                        {processing ? processingLabel : submitLabel}
                    </button>
                </div>
            </div>
        </form>
    );
}
