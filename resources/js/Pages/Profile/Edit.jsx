import InputError from '@/Components/InputError';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';

const COUNTRIES = [
    'India',
    'United States',
    'United Kingdom',
    'Australia',
    'Canada',
    'Germany',
    'France',
    'Singapore',
    'United Arab Emirates',
    'Nepal',
    'Bangladesh',
    'Sri Lanka',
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

        if (file.size > 200 * 1024) {
            setPhotoError('The profile photo must not be larger than 200KB.');
            e.target.value = '';
            return;
        }

        setData((prev) => ({
            ...prev,
            photo: file,
            remove_photo: false,
        }));
    };

    const handleRemovePhoto = () => {
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }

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
        <div className="min-h-screen bg-gradient-to-br from-[#1c1548] via-[#5b2d86] to-[#d4627f] p-3 sm:p-6 lg:p-10">
            <Head title="Delegate Profile" />

            {/* Main Floating Window */}
            <div className="relative mx-auto flex max-w-[1200px] flex-col overflow-visible rounded-[28px] bg-white shadow-[0_30px_80px_rgba(25,8,60,0.42)] lg:flex-row">
                {/* Floating Purple Pill Sidebar (Desktop) / Top Bar (Mobile) */}
                <aside className="z-20 flex shrink-0 items-center justify-between gap-2 rounded-t-[28px] bg-[#2a1650] px-4 py-3 text-white lg:my-8 lg:-ml-6 lg:w-[68px] lg:flex-col lg:rounded-[34px] lg:px-0 lg:py-6 lg:shadow-[0_20px_45px_rgba(25,8,60,0.45)]">
                    <div className="flex items-center gap-2 lg:flex-col lg:gap-4">
                        <Link
                            href={route('dashboard')}
                            title="Rotary Conference"
                            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-[#ffd86b] transition hover:bg-white/20"
                        >
                            <svg
                                className="h-5 w-5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.636 5.636l2.121 2.121m8.486 8.486 2.121 2.121M5.636 18.364l2.121-2.121m8.486-8.486 2.121-2.121" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                        </Link>

                        <nav className="flex items-center gap-1.5 lg:flex-col lg:gap-2">
                            <Link
                                href={route('dashboard')}
                                title="Dashboard"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-white/15 hover:text-white"
                            >
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.9"
                                >
                                    <rect
                                        x="3"
                                        y="3"
                                        width="7"
                                        height="7"
                                        rx="2"
                                    />
                                    <rect
                                        x="14"
                                        y="3"
                                        width="7"
                                        height="7"
                                        rx="2"
                                    />
                                    <rect
                                        x="3"
                                        y="14"
                                        width="7"
                                        height="7"
                                        rx="2"
                                    />
                                    <rect
                                        x="14"
                                        y="14"
                                        width="7"
                                        height="7"
                                        rx="2"
                                    />
                                </svg>
                            </Link>

                            <Link
                                href={route('profile.edit')}
                                title="Profile"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#2a1650] shadow-sm transition"
                            >
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.9"
                                >
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            </Link>

                            <Link
                                href={route('home')}
                                title="Conference Home"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-white/15 hover:text-white"
                            >
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.9"
                                >
                                    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                    <polyline points="9 22 9 12 15 12 15 22" />
                                </svg>
                            </Link>
                        </nav>
                    </div>

                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        title="Log Out"
                        className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-rose-500/25 hover:text-rose-200"
                    >
                        <svg
                            className="h-5 w-5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.9"
                        >
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                    </Link>
                </aside>

                {/* Main Content Area */}
                <div className="flex-1 p-5 sm:p-8 lg:p-10">
                    {/* Page Header */}
                    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#1c1548] sm:text-[28px]">
                                Delegate Profile
                            </h1>
                            <p className="mt-1 text-sm text-slate-500">
                                Upload your profile photo and keep your basic
                                account details up to date.
                            </p>
                        </div>

                        <Link
                            href={route('dashboard')}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                            ← Back to Dashboard
                        </Link>
                    </header>

                    {/* Profile Photo + Basic Details Card */}
                    <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                        <form onSubmit={submit} className="space-y-6">
                            {/* Photo Upload Row */}
                            <div className="flex flex-col items-start gap-5 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
                                <div className="relative">
                                    {previewUrl ? (
                                        <img
                                            src={previewUrl}
                                            alt={user?.name}
                                            className="h-24 w-24 rounded-2xl object-cover shadow-md ring-2 ring-[#5b2d86]/20"
                                        />
                                    ) : (
                                        <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5b2d86] to-[#d4627f] text-2xl font-bold text-white shadow-md">
                                            {getInitials(user?.name)}
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1">
                                    <h2 className="text-sm font-bold text-[#1c1548]">
                                        Profile Photo
                                    </h2>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        JPG, JPEG, or PNG up to 200KB. Used on
                                        your delegate badge and portal.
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
                                            className="rounded-xl bg-[#2a1650] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3e2273]"
                                        >
                                            {previewUrl
                                                ? 'Change Photo'
                                                : 'Upload Photo'}
                                        </button>

                                        {previewUrl && (
                                            <button
                                                type="button"
                                                onClick={handleRemovePhoto}
                                                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>

                                    <InputError
                                        message={photoError || errors.photo}
                                        className="mt-2"
                                    />
                                </div>
                            </div>

                            {/* Basic Details Grid */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="name"
                                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                                    >
                                        Full Name
                                    </label>
                                    <input
                                        id="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData('name', e.target.value)
                                        }
                                        required
                                        autoComplete="name"
                                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 transition focus:border-[#5b2d86] focus:bg-white focus:ring-4 focus:ring-[#5b2d86]/10"
                                    />
                                    <InputError
                                        message={errors.name}
                                        className="mt-1.5"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                                    >
                                        Email Address
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData('email', e.target.value)
                                        }
                                        required
                                        autoComplete="username"
                                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 transition focus:border-[#5b2d86] focus:bg-white focus:ring-4 focus:ring-[#5b2d86]/10"
                                    />
                                    <InputError
                                        message={errors.email}
                                        className="mt-1.5"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="country"
                                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                                    >
                                        Country
                                    </label>
                                    <select
                                        id="country"
                                        value={data.country}
                                        onChange={(e) =>
                                            setData('country', e.target.value)
                                        }
                                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 transition focus:border-[#5b2d86] focus:bg-white focus:ring-4 focus:ring-[#5b2d86]/10"
                                    >
                                        {COUNTRIES.map((country) => (
                                            <option
                                                key={country}
                                                value={country}
                                            >
                                                {country}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError
                                        message={errors.country}
                                        className="mt-1.5"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="phone"
                                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                                    >
                                        Phone Number
                                    </label>
                                    <input
                                        id="phone"
                                        type="tel"
                                        value={data.phone}
                                        placeholder="+91 98765 43210"
                                        onChange={(e) =>
                                            setData('phone', e.target.value)
                                        }
                                        autoComplete="tel"
                                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#5b2d86] focus:bg-white focus:ring-4 focus:ring-[#5b2d86]/10"
                                    />
                                    <InputError
                                        message={errors.phone}
                                        className="mt-1.5"
                                    />
                                </div>
                            </div>

                            {mustVerifyEmail &&
                                user.email_verified_at === null && (
                                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
                                        Your email address is unverified.{' '}
                                        <Link
                                            href={route('verification.send')}
                                            method="post"
                                            as="button"
                                            className="font-semibold underline hover:text-amber-950"
                                        >
                                            Click here to re-send the
                                            verification email.
                                        </Link>
                                        {status ===
                                            'verification-link-sent' && (
                                            <p className="mt-1 font-medium text-emerald-700">
                                                A new verification link has been
                                                sent to your email address.
                                            </p>
                                        )}
                                    </div>
                                )}

                            <div className="flex items-center gap-4 pt-1">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-gradient-to-r from-[#2a1650] to-[#5b2d86] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                                >
                                    {processing
                                        ? 'Saving...'
                                        : 'Save Profile Changes'}
                                </button>

                                {(recentlySuccessful ||
                                    status === 'profile-updated') && (
                                    <span className="text-xs font-semibold text-emerald-600">
                                        Profile saved ✓
                                    </span>
                                )}
                            </div>
                        </form>
                    </section>

                    {/* Password & Delete Account Cards */}
                    <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6">
                            <UpdatePasswordForm className="max-w-xl" />
                        </div>

                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6">
                            <DeleteUserForm className="max-w-xl" />
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
