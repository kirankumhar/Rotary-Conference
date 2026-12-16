import CountrySelect from '@/Components/CountrySelect';
import ImageCropModal from '@/Components/ImageCropModal';
import InputError from '@/Components/InputError';
import DelegateHubLayout from '@/Layouts/DelegateHubLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';

const FALLBACK_COUNTRIES = [
    'India',
    'United States',
    'United Kingdom',
    'Australia',
    'Canada',
    'Singapore',
    'United Arab Emirates',
    'Other',
];

function getInitials(name = 'D') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('');
}

export default function Edit({ mustVerifyEmail, status }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const fileInputRef = useRef(null);

    const [previewUrl, setPreviewUrl] = useState(
        user?.profile_photo_url || null,
    );
    const [photoError, setPhotoError] = useState('');
    const [rawPhotoSrc, setRawPhotoSrc] = useState(null);
    const [cropModal, setCropModal] = useState({
        open: false,
        src: null,
        name: 'profile-photo.jpg',
    });

    const {
        data,
        setData,
        post,
        processing,
        errors,
        clearErrors,
        recentlySuccessful,
    } = useForm({
            _method: 'patch',
            name: user?.name || '',
            email: user?.email || '',
            country: user?.country || 'India',
            phone: user?.phone || '',
            photo: null,
            remove_photo: false,
        });

    useEffect(() => {
        if (!data.photo) {
            setPreviewUrl(
                data.remove_photo ? null : user?.profile_photo_url || null,
            );
            return;
        }

        const objectUrl = URL.createObjectURL(data.photo);
        setPreviewUrl(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [data.photo, data.remove_photo, user?.profile_photo_url]);

    useEffect(() => {
        return () => {
            if (rawPhotoSrc) URL.revokeObjectURL(rawPhotoSrc);
        };
    }, [rawPhotoSrc]);

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setPhotoError('');
        clearErrors('photo');

        const allowedTypes = ['image/jpeg', 'image/png'];
        const allowedExt = /\.(jpe?g|png)$/i;

        if (!allowedTypes.includes(file.type) && !allowedExt.test(file.name)) {
            setPhotoError('Only JPG, JPEG, and PNG images are allowed.');
            e.target.value = '';
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setPhotoError('Please select an image smaller than 10MB.');
            e.target.value = '';
            return;
        }

        const nextUrl = URL.createObjectURL(file);
        setRawPhotoSrc((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return nextUrl;
        });
        setCropModal({ open: true, src: nextUrl, name: file.name });
        e.target.value = '';
    };

    const handleCropComplete = (croppedFile) => {
        if (croppedFile.size > 200 * 1024) {
            setPhotoError('Cropped photo exceeds 200KB. Try zooming in or using a simpler image.');
            setCropModal((prev) => ({ ...prev, open: false }));
            return;
        }
        setPhotoError('');
        clearErrors('photo');
        setData((prev) => ({
            ...prev,
            photo: croppedFile,
            remove_photo: false,
        }));
        setCropModal((prev) => ({ ...prev, open: false }));
    };

    const handleRemovePhoto = () => {
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }

        setRawPhotoSrc((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return null;
        });
        setPhotoError('');
        clearErrors('photo');
        setData((prev) => ({
            ...prev,
            photo: null,
            remove_photo: true,
        }));
    };

    const submit = (e) => {
        e.preventDefault();

        post(route('profile.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
                setData((prev) => ({
                    ...prev,
                    photo: null,
                    remove_photo: false,
                }));
            },
        });
    };

    return (
        <>
            <Head title="Delegate Profile" />

            <DelegateHubLayout
                active="profile"
                title="Delegate Profile"
                subtitle="Upload your profile photo and keep your basic account details up to date."
                showVerifiedBadge
            >
                {({ isLight }) => {
                    const cardClass = isLight
                        ? 'rounded-[20px] border border-slate-200/90 bg-white/85 shadow-[0_8px_32px_rgba(15,23,42,0.06)] backdrop-blur-xl'
                        : 'rounded-[20px] border border-white/15 bg-white/[0.075] shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl';
                    const labelClass = isLight
                        ? 'mb-1.5 block text-xs font-semibold text-slate-700'
                        : 'mb-1.5 block text-xs font-semibold text-[#dee6ff]/85';
                    const inputClass = isLight
                        ? 'h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#3b5bff] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#3b5bff]/15'
                        : 'h-11 w-full rounded-xl border border-white/15 bg-white/[0.08] px-3.5 text-sm text-white placeholder-white/45 transition focus:border-[#f2bd48] focus:bg-white/[0.14] focus:outline-none focus:ring-4 focus:ring-[#f2bd48]/15';

                    return (
                        <>
                            {/* Profile Photo + Basic Details Card */}
                            <section className={`relative z-20 ${cardClass} p-6 sm:p-8`}>
                                <form onSubmit={submit} className="space-y-6">
                                    {/* Photo Upload Row */}
                                    <div
                                        className={`flex flex-col items-start gap-5 border-b pb-6 sm:flex-row sm:items-center ${
                                            isLight
                                                ? 'border-slate-200'
                                                : 'border-white/15'
                                        }`}
                                    >
                                        <div className="relative">
                                            {previewUrl ? (
                                                <img
                                                    src={previewUrl}
                                                    alt={user?.name}
                                                    className="h-24 w-24 rounded-2xl object-cover shadow-md ring-2 ring-[#2dd4bf]/40"
                                                />
                                            ) : (
                                                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2dd4bf] to-[#3b82f6] text-2xl font-bold text-[#081230] shadow-md">
                                                    {getInitials(user?.name)}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1">
                                            <h2
                                                className={`text-sm font-bold ${
                                                    isLight
                                                        ? 'text-slate-900'
                                                        : 'text-white'
                                                }`}
                                            >
                                                Profile Photo
                                            </h2>
                                            <p
                                                className={`mt-0.5 text-xs ${
                                                    isLight
                                                        ? 'text-slate-500'
                                                        : 'text-[#dee6ff]/65'
                                                }`}
                                            >
                                                JPG, JPEG, or PNG up to 200KB.
                                                Used on your delegate badge and
                                                portal.
                                            </p>

                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                                                onChange={handlePhotoChange}
                                                className="hidden"
                                            />

                                            <div className="mt-3 flex flex-wrap items-center gap-2.5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        fileInputRef.current?.click()
                                                    }
                                                    className="rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-4 py-2 text-xs font-bold text-[#081230] shadow-[0_6px_20px_rgba(242,189,72,0.3)] transition hover:brightness-105"
                                                >
                                                    {previewUrl
                                                        ? 'Change Photo'
                                                        : 'Upload Photo'}
                                                </button>

                                                {previewUrl && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setCropModal({
                                                                    open: true,
                                                                    src: rawPhotoSrc || previewUrl,
                                                                    name: data.photo?.name || 'profile-photo.jpg',
                                                                })
                                                            }
                                                            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                                                                isLight
                                                                    ? 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                                                    : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                                                            }`}
                                                        >
                                                            Crop
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={
                                                                handleRemovePhoto
                                                            }
                                                            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                                                                isLight
                                                                    ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                                                    : 'border-rose-400/35 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                                                            }`}
                                                        >
                                                            Remove
                                                        </button>
                                                    </>
                                                )}
                                            </div>

                                            <InputError
                                                message={
                                                    photoError || errors.photo
                                                }
                                                className="mt-2"
                                            />
                                        </div>
                                    </div>

                                    {/* Basic Details Grid */}
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label
                                                htmlFor="name"
                                                className={labelClass}
                                            >
                                                Full Name
                                            </label>
                                            <input
                                                id="name"
                                                type="text"
                                                value={data.name}
                                                onChange={(e) =>
                                                    setData(
                                                        'name',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                autoComplete="name"
                                                className={inputClass}
                                            />
                                            <InputError
                                                message={errors.name}
                                                className="mt-1.5"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="email"
                                                className={labelClass}
                                            >
                                                Email Address
                                            </label>
                                            <input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) =>
                                                    setData(
                                                        'email',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                autoComplete="username"
                                                className={inputClass}
                                            />
                                            <InputError
                                                message={errors.email}
                                                className="mt-1.5"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="country"
                                                className={labelClass}
                                            >
                                                Country
                                            </label>
                                            <CountrySelect
                                                id="country"
                                                variant={
                                                    isLight ? 'light' : 'glass'
                                                }
                                                value={data.country}
                                                onChange={(val) =>
                                                    setData('country', val)
                                                }
                                                hasError={Boolean(
                                                    errors.country,
                                                )}
                                            />
                                            <InputError
                                                message={errors.country}
                                                className="mt-1.5"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="phone"
                                                className={labelClass}
                                            >
                                                Phone Number
                                            </label>
                                            <input
                                                id="phone"
                                                type="tel"
                                                value={data.phone}
                                                placeholder="+91 98765 43210"
                                                onChange={(e) =>
                                                    setData(
                                                        'phone',
                                                        e.target.value,
                                                    )
                                                }
                                                autoComplete="tel"
                                                className={inputClass}
                                            />
                                            <InputError
                                                message={errors.phone}
                                                className="mt-1.5"
                                            />
                                        </div>
                                    </div>

                                    {mustVerifyEmail &&
                                        user.email_verified_at === null && (
                                            <div className="rounded-xl border border-[#f2bd48]/40 bg-[#f2bd48]/15 p-3.5 text-xs text-amber-700">
                                                Your email address is
                                                unverified.{' '}
                                                <Link
                                                    href={route(
                                                        'verification.send',
                                                    )}
                                                    method="post"
                                                    as="button"
                                                    className="font-semibold underline"
                                                >
                                                    Click here to re-send the
                                                    verification email.
                                                </Link>
                                                {status ===
                                                    'verification-link-sent' && (
                                                    <p className="mt-1 font-medium text-emerald-600">
                                                        A new verification link
                                                        has been sent to your
                                                        email address.
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                    <div className="flex items-center gap-4 pt-1">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="rounded-xl bg-gradient-to-br from-[#f2bd48] to-[#ffdc8a] px-6 py-2.5 text-xs font-bold text-[#081230] shadow-[0_6px_20px_rgba(242,189,72,0.3)] transition hover:brightness-105 disabled:opacity-60"
                                        >
                                            {processing
                                                ? 'Saving...'
                                                : 'Save Profile Changes'}
                                        </button>

                                        {(recentlySuccessful ||
                                            status === 'profile-updated') && (
                                            <span className="text-xs font-semibold text-emerald-500">
                                                Profile saved ✓
                                            </span>
                                        )}
                                    </div>
                                </form>
                            </section>

                            {/* Update Password Card */}
                            <section className="relative z-10">
                                <div className={`${cardClass} p-6 sm:p-8`}>
                                    <UpdatePasswordForm className="max-w-xl" />
                                </div>
                            </section>

                            <ImageCropModal
                                isOpen={cropModal.open}
                                imageSrc={cropModal.src}
                                fileName={cropModal.name}
                                isLight={isLight}
                                onClose={() =>
                                    setCropModal((prev) => ({
                                        ...prev,
                                        open: false,
                                    }))
                                }
                                onCropComplete={handleCropComplete}
                            />
                        </>
                    );
                }}
            </DelegateHubLayout>
        </>
    );
}
