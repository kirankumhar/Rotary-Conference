import CountrySelect from '@/Components/CountrySelect';
import InputError from '@/Components/InputError';
import DelegateHubLayout from '@/Layouts/DelegateHubLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

const STEPS = [
    { id: 1, title: 'Personal Info' },
    { id: 2, title: 'Guests' },
    { id: 3, title: 'Sessions' },
    { id: 4, title: 'Summary' },
    { id: 5, title: 'Make Payment' },
    { id: 6, title: 'Confirmation' },
];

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

const PERSONAL_DIETARY_OPTIONS = ['Vegetarian', 'Non-Vegetarian'];

const DIETARY_OPTIONS = [
    'None',
    'Vegetarian',
    'Non-Vegetarian',
    'Vegan',
    'Gluten-Free',
    'Halal',
    'Kosher',
    'Other',
];

function formatMoney(amount, currency = 'USD') {
    const num = Number(amount || 0).toFixed(2);
    return `${num} ${currency}`;
}

function StepPersonalInfo({ registration, user, countryOptions }) {
    const { data, setData, post, processing, errors } = useForm({
        address_line: registration.address_line || '',
        city: registration.city || '',
        state: registration.state || '',
        postal_code: registration.postal_code || '',
        country: registration.country || user?.country || 'India',
        call_name: registration.call_name || user?.name || '',
        phone: registration.phone || user?.phone || '',
        emergency_contact_name: registration.emergency_contact_name || '',
        emergency_contact_phone: registration.emergency_contact_phone || '',
        classification: registration.classification || '',
        dietary_restriction:
            PERSONAL_DIETARY_OPTIONS.includes(registration.dietary_restriction)
                ? registration.dietary_restriction
                : 'Vegetarian',
        special_needs: registration.special_needs || '',
        volunteer_sergeant_at_arms: Boolean(
            registration.volunteer_sergeant_at_arms,
        ),
        opt_out_personal_info_sharing: Boolean(
            registration.opt_out_personal_info_sharing,
        ),
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('registration.personal-info'), {
            onError: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
        });
    };

    const errorList = Object.values(errors);

    return (
        <form onSubmit={submit} className="space-y-5">
            <div>
                <h2 className="text-xl font-bold text-[#1c1548]">
                    1. Personal Information
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                    All information is required unless otherwise indicated.
                    Please use Roman characters.
                </p>
            </div>

            {errorList.length > 0 && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                    <p className="font-bold">
                        Please fix the following before continuing:
                    </p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4">
                        {errorList.map((msg, idx) => (
                            <li key={idx}>{msg}</li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Address */}
            <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#49328a]">
                    Address Details
                </p>
                <div>
                    <label
                        htmlFor="address_line"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Street Address
                    </label>
                    <input
                        id="address_line"
                        type="text"
                        value={data.address_line}
                        onChange={(e) =>
                            setData('address_line', e.target.value)
                        }
                        placeholder="House / Street / Locality"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError
                        message={errors.address_line}
                        className="mt-1"
                    />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="city"
                            className="mb-1 block text-xs font-semibold text-slate-700"
                        >
                            City
                        </label>
                        <input
                            id="city"
                            type="text"
                            value={data.city}
                            onChange={(e) => setData('city', e.target.value)}
                            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                        />
                        <InputError message={errors.city} className="mt-1" />
                    </div>
                    <div>
                        <label
                            htmlFor="state"
                            className="mb-1 block text-xs font-semibold text-slate-700"
                        >
                            State / Province
                        </label>
                        <input
                            id="state"
                            type="text"
                            value={data.state}
                            onChange={(e) => setData('state', e.target.value)}
                            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                        />
                        <InputError message={errors.state} className="mt-1" />
                    </div>
                    <div>
                        <label
                            htmlFor="postal_code"
                            className="mb-1 block text-xs font-semibold text-slate-700"
                        >
                            Postal Code
                        </label>
                        <input
                            id="postal_code"
                            type="text"
                            value={data.postal_code}
                            onChange={(e) =>
                                setData('postal_code', e.target.value)
                            }
                            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                        />
                        <InputError
                            message={errors.postal_code}
                            className="mt-1"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="country"
                            className="mb-1 block text-xs font-semibold text-slate-700"
                        >
                            Country
                        </label>
                        <CountrySelect
                            id="country"
                            value={data.country}
                            onChange={(val) => setData('country', val)}
                            hasError={Boolean(errors.country)}
                        />
                        <InputError message={errors.country} className="mt-1" />
                    </div>
                </div>
            </div>

            {/* Badge, Email, Phone */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="call_name"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Call Name (Badge Name)
                    </label>
                    <input
                        id="call_name"
                        type="text"
                        value={data.call_name}
                        onChange={(e) => setData('call_name', e.target.value)}
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:bg-white focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError message={errors.call_name} className="mt-1" />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Email
                    </label>
                    <input
                        type="email"
                        value={user?.email || ''}
                        readOnly
                        className="h-11 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 text-sm text-slate-600"
                    />
                </div>

                <div>
                    <label
                        htmlFor="phone"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Phone <span className="text-slate-400">(Optional)</span>
                    </label>
                    <input
                        id="phone"
                        type="tel"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        placeholder="+91 98765 43210"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:bg-white focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError message={errors.phone} className="mt-1" />
                </div>

                <div>
                    <label
                        htmlFor="classification"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Current or Former Classification
                    </label>
                    <input
                        id="classification"
                        type="text"
                        value={data.classification}
                        onChange={(e) =>
                            setData('classification', e.target.value)
                        }
                        placeholder="e.g. Education - School Management"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:bg-white focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError
                        message={errors.classification}
                        className="mt-1"
                    />
                </div>
            </div>

            {/* Emergency Contact */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="emergency_contact_name"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Emergency Contact Name
                    </label>
                    <input
                        id="emergency_contact_name"
                        type="text"
                        value={data.emergency_contact_name}
                        onChange={(e) =>
                            setData('emergency_contact_name', e.target.value)
                        }
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:bg-white focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError
                        message={errors.emergency_contact_name}
                        className="mt-1"
                    />
                </div>

                <div>
                    <label
                        htmlFor="emergency_contact_phone"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Emergency Contact Phone
                    </label>
                    <input
                        id="emergency_contact_phone"
                        type="tel"
                        value={data.emergency_contact_phone}
                        onChange={(e) =>
                            setData('emergency_contact_phone', e.target.value)
                        }
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:bg-white focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError
                        message={errors.emergency_contact_phone}
                        className="mt-1"
                    />
                </div>
            </div>

            {/* Dietary & Special Needs */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="dietary_restriction"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Dietary Restriction
                    </label>
                    <select
                        id="dietary_restriction"
                        value={data.dietary_restriction}
                        onChange={(e) =>
                            setData('dietary_restriction', e.target.value)
                        }
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:bg-white focus:ring-4 focus:ring-[#5b2d86]/10"
                    >
                        {PERSONAL_DIETARY_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                                {opt}
                            </option>
                        ))}
                    </select>
                    <InputError
                        message={errors.dietary_restriction}
                        className="mt-1"
                    />
                </div>

                <div>
                    <label
                        htmlFor="special_needs"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Special Needs{' '}
                        <span className="text-slate-400">(Optional)</span>
                    </label>
                    <input
                        id="special_needs"
                        type="text"
                        value={data.special_needs}
                        onChange={(e) =>
                            setData('special_needs', e.target.value)
                        }
                        placeholder="None or accessibility requirements"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:bg-white focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError
                        message={errors.special_needs}
                        className="mt-1"
                    />
                </div>
            </div>

            {/* Checkboxes */}
            <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4">
                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-700">
                    <input
                        type="checkbox"
                        checked={data.volunteer_sergeant_at_arms}
                        onChange={(e) =>
                            setData(
                                'volunteer_sergeant_at_arms',
                                e.target.checked,
                            )
                        }
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#5b2d86] focus:ring-[#5b2d86]"
                    />
                    <span>
                        I wish to serve as a volunteer sergeant-at-arms
                        (information will be sent to you).
                    </span>
                </label>

                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-700">
                    <input
                        type="checkbox"
                        checked={data.opt_out_personal_info_sharing}
                        onChange={(e) =>
                            setData(
                                'opt_out_personal_info_sharing',
                                e.target.checked,
                            )
                        }
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#5b2d86] focus:ring-[#5b2d86]"
                    />
                    <span>
                        I do not want my personal information shared for
                        convention-related activities.
                    </span>
                </label>
            </div>

            <div className="flex justify-end pt-2">
                <button
                    type="submit"
                    disabled={processing}
                    className="rounded-xl bg-gradient-to-r from-[#2a1650] to-[#5b2d86] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                >
                    {processing ? 'Saving...' : 'Save and continue →'}
                </button>
            </div>
        </form>
    );
}

function getGuestInitials(name = 'G') {
    return (
        name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join('') || 'G'
    );
}

function StepGuests({ registration, guestFee = 150, onGoToStep }) {
    const [showAddForm, setShowAddForm] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        full_name: '',
        call_name: '',
        email: '',
        relationship: 'Spouse / Partner',
        is_adult: true,
        dietary_restriction: 'None',
        special_needs: '',
    });

    const addGuest = (e) => {
        e.preventDefault();
        post(route('registration.guests.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setShowAddForm(false);
            },
        });
    };

    const removeGuest = (guestId) => {
        router.delete(route('registration.guests.destroy', guestId), {
            preserveScroll: true,
        });
    };

    const continueNext = () => {
        router.post(
            route('registration.guests.continue'),
            {},
            { preserveScroll: true },
        );
    };

    const guests = registration.guests || [];
    const currency = registration.currency || 'USD';
    const guestsTotal = guests.reduce(
        (sum, guest) => sum + Number(guest.fee || 0),
        0,
    );

    return (
        <div className="space-y-5">
            {/* Header + Per Guest Price Pill */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-[#1c1548]">
                        2. Guests
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                        Add adult guests accompanying you. If you do not wish to
                        add guests, click Continue.
                    </p>
                </div>

                <div className="shrink-0 rounded-xl border border-[#f5dfa6] bg-[#fef7e6] px-4 py-2 text-right">
                    <p className="text-base font-extrabold leading-tight text-[#7c5308]">
                        {Number(guestFee || 0).toFixed(2)}{' '}
                        <span className="text-[11px] font-bold">
                            {currency}
                        </span>
                    </p>
                    <p className="mt-0.5 text-[10px] font-medium text-[#8c6419]/80">
                        per guest
                    </p>
                </div>
            </div>

            {!showAddForm && (
                <div>
                    <button
                        type="button"
                        onClick={() => setShowAddForm(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#2a1650] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3d2370]"
                    >
                        <span className="text-sm leading-none">+</span>
                        <span>Add a guest</span>
                    </button>
                </div>
            )}

            {guests.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                    You currently have no guests in your list. Click &ldquo;Add
                    a guest&rdquo; to start building your list.
                </div>
            ) : (
                <div className="space-y-3">
                    {guests.map((guest) => (
                        <div
                            key={guest.id}
                            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_2px_10px_rgba(28,21,72,0.03)]"
                        >
                            <div className="flex min-w-0 items-center gap-3.5">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#49328a] to-[#2a1650] text-xs font-bold text-white shadow-sm">
                                    {getGuestInitials(guest.full_name)}
                                </div>
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="truncate text-sm font-extrabold uppercase tracking-tight text-[#1c1548]">
                                            {guest.full_name}
                                        </p>
                                        {guest.relationship && (
                                            <span className="rounded-full bg-[#f2eefb] px-2.5 py-0.5 text-[11px] font-semibold text-[#5d47c8]">
                                                {guest.relationship}
                                            </span>
                                        )}
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                        <span className="inline-flex items-center gap-1">
                                            <svg
                                                className="h-3.5 w-3.5 text-slate-400"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                            >
                                                <rect
                                                    x="2"
                                                    y="4"
                                                    width="20"
                                                    height="16"
                                                    rx="2"
                                                />
                                                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                            </svg>
                                            <span>
                                                {guest.email || 'No email'}
                                            </span>
                                        </span>
                                        {guest.dietary_restriction &&
                                            guest.dietary_restriction !==
                                                'None' && (
                                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                                    {guest.dietary_restriction}
                                                </span>
                                            )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5">
                                <div className="rounded-xl border border-[#f5dfa6] bg-[#fef7e6] px-3.5 py-1.5 text-right">
                                    <p className="text-sm font-extrabold leading-tight text-[#7c5308]">
                                        {Number(guest.fee || 0).toFixed(2)}{' '}
                                        <span className="text-[10px] font-bold">
                                            {currency}
                                        </span>
                                    </p>
                                    <p className="mt-0.5 text-[10px] font-medium text-[#8c6419]/80">
                                        guest fee
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removeGuest(guest.id)}
                                    className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showAddForm && (
                <form
                    onSubmit={addGuest}
                    className="space-y-4 rounded-2xl border border-[#5b2d86]/25 bg-[#5b2d86]/[0.03] p-5"
                >
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-[#1c1548]">
                            New Guest Details
                        </h3>
                        <button
                            type="button"
                            onClick={() => setShowAddForm(false)}
                            className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                        >
                            Cancel
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Full Name
                            </label>
                            <input
                                type="text"
                                value={data.full_name}
                                onChange={(e) =>
                                    setData('full_name', e.target.value)
                                }
                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                            />
                            <InputError
                                message={errors.full_name}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Call Name (Badge)
                            </label>
                            <input
                                type="text"
                                value={data.call_name}
                                onChange={(e) =>
                                    setData('call_name', e.target.value)
                                }
                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Email (Optional)
                            </label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) =>
                                    setData('email', e.target.value)
                                }
                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                            />
                            <InputError
                                message={errors.email}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Relationship
                            </label>
                            <input
                                type="text"
                                value={data.relationship}
                                onChange={(e) =>
                                    setData('relationship', e.target.value)
                                }
                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Dietary Restriction
                            </label>
                            <select
                                value={data.dietary_restriction}
                                onChange={(e) =>
                                    setData(
                                        'dietary_restriction',
                                        e.target.value,
                                    )
                                }
                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                            >
                                {DIETARY_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                        {opt}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Special Needs
                            </label>
                            <input
                                type="text"
                                value={data.special_needs}
                                onChange={(e) =>
                                    setData('special_needs', e.target.value)
                                }
                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                            />
                        </div>
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                        <input
                            type="checkbox"
                            checked={data.is_adult}
                            onChange={(e) =>
                                setData('is_adult', e.target.checked)
                            }
                            className="h-4 w-4 rounded border-slate-300 text-[#5b2d86]"
                        />
                        <span>
                            I confirm this guest is over 18 years of age.
                        </span>
                    </label>
                    <InputError message={errors.is_adult} />

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-[#2a1650] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#3e2273] disabled:opacity-60"
                        >
                            {processing ? 'Adding...' : 'Save Guest'}
                        </button>
                    </div>
                </form>
            )}

            {/* Guest Total Summary Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#200e42] px-5 py-3.5 text-white shadow-sm">
                <div>
                    <p className="text-xs font-bold text-white">
                        {guests.length}{' '}
                        {guests.length === 1 ? 'guest' : 'guests'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/70">
                        Guest fees added to your total
                    </p>
                </div>
                <p className="text-lg font-extrabold text-[#ffd86b]">
                    {guestsTotal.toFixed(2)}{' '}
                    <span className="text-xs font-bold text-white/90">
                        {currency}
                    </span>
                </p>
            </div>

            {/* Under-18 Notice */}
            <div className="flex items-start gap-3 rounded-2xl border border-[#f5dfa6] bg-[#fffaf0] p-4 text-xs leading-relaxed text-[#6b5324]">
                <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#b7791f]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                >
                    <circle cx="12" cy="12" r="9" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <p>
                    <strong className="font-bold text-[#4a3511]">
                        Guests under 18.
                    </strong>{' '}
                    To maintain our data privacy standards, online registration
                    is not available for guests aged 18 and under. To register a
                    guest of this type, please complete and submit the Parent
                    Consent form.
                </p>
            </div>

            <div className="flex items-center justify-between pt-1">
                <button
                    type="button"
                    onClick={() => onGoToStep(1)}
                    className="rounded-xl border border-slate-200 bg-slate-100 px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                >
                    ← Back
                </button>
                <button
                    type="button"
                    onClick={continueNext}
                    className="rounded-xl bg-[#2a1650] px-6 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-[#3d2370]"
                >
                    Continue →
                </button>
            </div>
        </div>
    );
}

function formatSessionDateParts(startsAt) {
    if (!startsAt) {
        return { day: '--', monthYear: '', weekday: '' };
    }
    const isoDate = String(startsAt).slice(0, 10);
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
        return { day: isoDate, monthYear: '', weekday: '' };
    }
    return {
        day: String(parsed.getDate()).padStart(2, '0'),
        monthYear: parsed.toLocaleDateString('en-US', {
            month: 'short',
            year: 'numeric',
        }),
        weekday: parsed.toLocaleDateString('en-US', { weekday: 'long' }),
    };
}

function StepSessions({ registration, conferenceSessions, onGoToStep }) {
    const initialIds = (registration.sessions || []).map((s) => s.id);
    const { data, setData, post, processing, errors } = useForm({
        session_ids: initialIds,
    });

    const toggleSession = (id) => {
        const exists = data.session_ids.includes(id);
        setData(
            'session_ids',
            exists
                ? data.session_ids.filter((item) => item !== id)
                : [...data.session_ids, id],
        );
    };

    const selectedSessions = conferenceSessions.filter((s) =>
        data.session_ids.includes(s.id),
    );
    const selectedTotal = selectedSessions.reduce(
        (sum, s) => sum + Number(s.price || 0),
        0,
    );
    const displayCurrency =
        selectedSessions[0]?.currency ||
        conferenceSessions[0]?.currency ||
        registration.currency ||
        'USD';

    const submit = (e) => {
        e.preventDefault();
        post(route('registration.sessions'), { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} className="space-y-5">
            <div>
                <h2 className="text-xl font-bold text-[#1c1548]">
                    3. Sessions
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                    Select any optional ticketed luncheons or preconvention
                    sessions you wish to attend.
                </p>
            </div>

            <div className="space-y-3">
                {conferenceSessions.map((session) => {
                    const checked = data.session_ids.includes(session.id);
                    const soldOut = Boolean(session.is_sold_out);
                    const dateParts = formatSessionDateParts(session.starts_at);
                    const formattedPrice = Number(session.price || 0).toFixed(2);
                    const sessionCurrency = session.currency || 'USD';

                    return (
                        <label
                            key={session.id}
                            className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 transition-all sm:flex-nowrap ${
                                soldOut
                                    ? 'cursor-not-allowed border-slate-200 bg-slate-50/80'
                                    : checked
                                      ? 'cursor-pointer border-[#5d47c8] bg-[#f8f5ff] shadow-[0_6px_20px_rgba(93,71,200,0.08)]'
                                      : 'cursor-pointer border-slate-200 bg-white hover:border-[#cfc3ee] hover:bg-[#fcfbff]'
                            }`}
                        >
                            <div className="flex min-w-0 flex-1 items-center gap-3.5">
                                {/* Custom Checkbox */}
                                <input
                                    type="checkbox"
                                    disabled={soldOut}
                                    checked={checked}
                                    onChange={() => toggleSession(session.id)}
                                    className="sr-only"
                                />
                                <span
                                    aria-hidden="true"
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                                        soldOut
                                            ? 'border-slate-200 bg-slate-100 text-transparent'
                                            : checked
                                              ? 'border-[#5d47c8] bg-[#5d47c8] text-white shadow-sm'
                                              : 'border-slate-300 bg-white text-transparent'
                                    }`}
                                >
                                    <svg
                                        className="h-3.5 w-3.5"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                </span>

                                {/* Date Badge */}
                                <div
                                    className={`flex w-14 shrink-0 flex-col items-center justify-center rounded-xl py-2 text-center transition ${
                                        soldOut
                                            ? 'bg-slate-100 text-slate-400'
                                            : checked
                                              ? 'bg-[#2a1650] text-white shadow-sm'
                                              : 'border border-[#eae3fa] bg-[#f7f4fd] text-[#1c1548]'
                                    }`}
                                >
                                    <span className="text-base font-extrabold leading-none">
                                        {dateParts.day}
                                    </span>
                                    <span
                                        className={`mt-1 text-[10px] font-medium leading-none ${
                                            soldOut
                                                ? 'text-slate-400'
                                                : checked
                                                  ? 'text-white/80'
                                                  : 'text-slate-500'
                                        }`}
                                    >
                                        {dateParts.monthYear}
                                    </span>
                                </div>

                                {/* Session Details */}
                                <div className="min-w-0 flex-1">
                                    {dateParts.weekday && (
                                        <p
                                            className={`text-[11px] font-semibold ${
                                                soldOut
                                                    ? 'text-slate-400'
                                                    : 'text-[#6c4ed9]'
                                            }`}
                                        >
                                            {dateParts.weekday}
                                        </p>
                                    )}
                                    <p
                                        className={`mt-0.5 text-sm font-bold ${
                                            soldOut
                                                ? 'text-slate-400'
                                                : 'text-[#1c1548]'
                                        }`}
                                    >
                                        {session.title}
                                    </p>

                                    {soldOut ? (
                                        <div className="mt-1 space-y-1">
                                            <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-semibold text-rose-600">
                                                Sold out
                                            </span>
                                            <p className="text-[11px] text-slate-400">
                                                Please check back later for
                                                updated availability.
                                            </p>
                                        </div>
                                    ) : (
                                        session.description && (
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {session.description}
                                            </p>
                                        )
                                    )}
                                </div>
                            </div>

                            {/* Right Price Pill */}
                            <div
                                className={`min-w-[116px] shrink-0 rounded-xl px-4 py-2 text-right transition ${
                                    soldOut
                                        ? 'border border-slate-200 bg-white text-slate-400'
                                        : checked
                                          ? 'bg-gradient-to-br from-[#f2c44d] to-[#e0a629] text-[#1c1548] shadow-sm'
                                          : 'border border-[#f5dfa6] bg-[#fef7e6] text-[#7c5308]'
                                }`}
                            >
                                <p
                                    className={`text-base font-extrabold leading-tight ${
                                        soldOut ? 'line-through' : ''
                                    }`}
                                >
                                    {formattedPrice}{' '}
                                    <span className="text-[11px] font-bold">
                                        {sessionCurrency}
                                    </span>
                                </p>
                                <p
                                    className={`mt-0.5 text-[10px] font-medium ${
                                        soldOut
                                            ? 'text-slate-400'
                                            : checked
                                              ? 'text-[#1c1548]/80'
                                              : 'text-[#8c6419]/80'
                                    }`}
                                >
                                    {soldOut ? 'unavailable' : 'per person'}
                                </p>
                            </div>
                        </label>
                    );
                })}
            </div>

            {/* Selected Sessions Summary Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#200e42] px-5 py-3.5 text-white shadow-sm">
                <div>
                    <p className="text-xs font-bold text-white">
                        {selectedSessions.length}{' '}
                        {selectedSessions.length === 1
                            ? 'session'
                            : 'sessions'}{' '}
                        selected
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/70">
                        Added to your registration total
                    </p>
                </div>
                <p className="text-lg font-extrabold text-[#ffd86b]">
                    {selectedTotal.toFixed(2)}{' '}
                    <span className="text-xs font-bold text-white/90">
                        {displayCurrency}
                    </span>
                </p>
            </div>

            <InputError message={errors.session_ids} />

            <div className="flex items-center justify-between pt-1">
                <button
                    type="button"
                    onClick={() => onGoToStep(2)}
                    className="rounded-xl border border-slate-200 bg-slate-100 px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                >
                    ← Back
                </button>
                <button
                    type="submit"
                    disabled={processing}
                    className="rounded-xl bg-[#2a1650] px-6 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-[#3d2370] disabled:opacity-60"
                >
                    {processing ? 'Saving...' : 'Save and continue →'}
                </button>
            </div>
        </form>
    );
}

function StepSummary({ registration, user, onGoToStep }) {
    const { data, setData, post, processing, errors } = useForm({
        accept_policies: Boolean(registration.accepted_policies_at),
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('registration.summary'), { preserveScroll: true });
    };

    const guests = registration.guests || [];
    const sessions = registration.sessions || [];

    return (
        <form onSubmit={submit} className="space-y-5">
            <div>
                <h2 className="text-xl font-bold text-[#1c1548]">4. Summary</h2>
                <p className="mt-1 text-xs text-slate-500">
                    Review your charges and accept the conference notices below.
                </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200">
                <div className="bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#49328a]">
                    {user?.name} — Itemized Charges
                </div>
                <table className="w-full text-left text-xs">
                    <thead className="border-y border-slate-200 bg-white text-slate-500">
                        <tr>
                            <th className="px-4 py-2.5 font-semibold">Item</th>
                            <th className="px-4 py-2.5 text-right font-semibold">
                                Price
                            </th>
                            <th className="px-4 py-2.5 text-right font-semibold">
                                Due
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white text-slate-800">
                        <tr>
                            <td className="px-4 py-3 font-medium">
                                Rotary Conference Delegate Registration
                            </td>
                            <td className="px-4 py-3 text-right">
                                {formatMoney(
                                    registration.base_fee,
                                    registration.currency,
                                )}
                            </td>
                            <td className="px-4 py-3 text-right">
                                {formatMoney(
                                    registration.base_fee,
                                    registration.currency,
                                )}
                            </td>
                        </tr>
                        {guests.map((guest) => (
                            <tr key={guest.id}>
                                <td className="px-4 py-3">
                                    Guest: {guest.full_name}
                                </td>
                                <td className="px-4 py-3 text-right">
                                    {formatMoney(
                                        guest.fee,
                                        registration.currency,
                                    )}
                                </td>
                                <td className="px-4 py-3 text-right">
                                    {formatMoney(
                                        guest.fee,
                                        registration.currency,
                                    )}
                                </td>
                            </tr>
                        ))}
                        {sessions.map((session) => (
                            <tr key={session.id}>
                                <td className="px-4 py-3">
                                    Session: {session.title}
                                </td>
                                <td className="px-4 py-3 text-right">
                                    {formatMoney(
                                        session.pivot?.price_at_booking ??
                                            session.price,
                                        registration.currency,
                                    )}
                                </td>
                                <td className="px-4 py-3 text-right">
                                    {formatMoney(
                                        session.pivot?.price_at_booking ??
                                            session.price,
                                        registration.currency,
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="border-t border-slate-200 bg-slate-50 font-bold text-[#1c1548]">
                        <tr>
                            <td className="px-4 py-3" colSpan={2}>
                                Total Due
                            </td>
                            <td className="px-4 py-3 text-right text-sm">
                                {formatMoney(
                                    registration.total_amount,
                                    registration.currency,
                                )}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            {/* Policy Notices */}
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-600">
                <div>
                    <p className="font-bold text-slate-900">
                        Personal Data Sharing
                    </p>
                    <p>
                        Your personal data will be used for official Rotary
                        conference operations, name badges, and event updates.
                    </p>
                </div>
                <div>
                    <p className="font-bold text-slate-900">
                        Photography Release &amp; Code of Conduct
                    </p>
                    <p>
                        By attending, you consent to event photography/recording
                        and agree to abide by the Rotary Code of Conduct and
                        Privacy Policy.
                    </p>
                </div>
                <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-slate-800">
                    <input
                        type="checkbox"
                        checked={data.accept_policies}
                        onChange={(e) =>
                            setData('accept_policies', e.target.checked)
                        }
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#5b2d86] focus:ring-[#5b2d86]"
                    />
                    <span className="font-medium">
                        By checking this box, I verify that I have read and
                        agree to the notices above, to the use of my data, and
                        to the cancellation policy.
                    </span>
                </label>
                <InputError message={errors.accept_policies} />
            </div>

            <div className="flex items-center justify-between pt-2">
                <button
                    type="button"
                    onClick={() => onGoToStep(3)}
                    className="rounded-xl border border-slate-200 bg-slate-100 px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                >
                    ← Back
                </button>
                <button
                    type="submit"
                    disabled={processing}
                    className="rounded-xl bg-gradient-to-r from-[#2a1650] to-[#5b2d86] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                >
                    {processing ? 'Saving...' : 'Save and continue →'}
                </button>
            </div>
        </form>
    );
}

function StepPayment({ registration, onGoToStep }) {
    const [showPayLaterModal, setShowPayLaterModal] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        currency: registration.currency || 'USD',
        payment_option: registration.payment_option || 'pay_now',
        card_type: 'Visa',
    });

    const submitPayment = (optionOverride = null) => {
        if (optionOverride) {
            setData('payment_option', optionOverride);
        }

        post(route('registration.payment'), {
            preserveScroll: true,
            onFinish: () => setShowPayLaterModal(false),
        });
    };

    const handleContinueClick = (e) => {
        e.preventDefault();
        if (data.payment_option === 'pay_later') {
            setShowPayLaterModal(true);
            return;
        }
        submitPayment();
    };

    return (
        <div className="space-y-5">
            <div>
                <h2 className="text-xl font-bold text-[#1c1548]">
                    5. Make Payment
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                    Choose your preferred currency and payment option.
                </p>
            </div>

            <form onSubmit={handleContinueClick} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="currency"
                            className="mb-1 block text-xs font-semibold text-slate-700"
                        >
                            Select Currency
                        </label>
                        <select
                            id="currency"
                            value={data.currency}
                            onChange={(e) =>
                                setData('currency', e.target.value)
                            }
                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900"
                        >
                            <option value="USD">US Dollar (USD)</option>
                            <option value="INR">Indian Rupee (INR)</option>
                        </select>
                        <InputError message={errors.currency} className="mt-1" />
                    </div>

                    <div className="flex flex-col justify-center rounded-2xl border border-[#5b2d86]/20 bg-[#5b2d86]/[0.04] px-4 py-3">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Payment Total
                        </span>
                        <span className="text-lg font-bold text-[#1c1548]">
                            {formatMoney(
                                registration.total_amount,
                                data.currency,
                            )}
                        </span>
                    </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#49328a]">
                        Payment Option
                    </p>
                    <p className="text-xs text-slate-500">
                        If you choose to pay later, you may be subject to
                        higher onsite rates and will not be registered for
                        ticketed events until paid.
                    </p>

                    <div className="space-y-2.5 pt-1">
                        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5">
                            <div className="flex items-center gap-2.5">
                                <input
                                    type="radio"
                                    name="payment_option"
                                    value="pay_now"
                                    checked={data.payment_option === 'pay_now'}
                                    onChange={() =>
                                        setData('payment_option', 'pay_now')
                                    }
                                    className="text-[#5b2d86] focus:ring-[#5b2d86]"
                                />
                                <span className="text-sm font-semibold text-slate-900">
                                    Pay now
                                </span>
                            </div>
                            {data.payment_option === 'pay_now' && (
                                <select
                                    value={data.card_type}
                                    onChange={(e) =>
                                        setData('card_type', e.target.value)
                                    }
                                    className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800"
                                >
                                    <option value="Visa">Visa</option>
                                    <option value="Mastercard">
                                        Mastercard
                                    </option>
                                    <option value="American Express">
                                        American Express
                                    </option>
                                    <option value="RuPay / UPI">
                                        RuPay / UPI
                                    </option>
                                </select>
                            )}
                        </label>

                        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5">
                            <input
                                type="radio"
                                name="payment_option"
                                value="pay_later"
                                checked={data.payment_option === 'pay_later'}
                                onChange={() =>
                                    setData('payment_option', 'pay_later')
                                }
                                className="text-[#5b2d86] focus:ring-[#5b2d86]"
                            />
                            <span className="text-sm font-semibold text-slate-900">
                                Pay Later
                            </span>
                        </label>
                    </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                    <button
                        type="button"
                        onClick={() => onGoToStep(4)}
                        className="rounded-xl border border-slate-200 bg-slate-100 px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                    >
                        ← Back
                    </button>
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-gradient-to-r from-[#2a1650] to-[#5b2d86] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                    >
                        {processing ? 'Processing...' : 'Continue →'}
                    </button>
                </div>
            </form>

            {/* Pay Later Warning Modal */}
            {showPayLaterModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between bg-[#2a1650] px-5 py-3.5 text-white">
                            <h3 className="text-sm font-bold">Pay Later</h3>
                            <button
                                type="button"
                                onClick={() => setShowPayLaterModal(false)}
                                className="text-white/75 hover:text-white"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="space-y-3 p-5 text-xs leading-relaxed text-slate-600">
                            <div>
                                <p className="font-bold text-slate-900">
                                    Warning
                                </p>
                                <p className="mt-1">
                                    If you choose to Pay Later, you will not be
                                    registered for ticketed events. To avoid
                                    this you must pay for your registration now.
                                </p>
                            </div>
                            <div>
                                <p className="font-bold text-slate-900">
                                    Currency restriction rules
                                </p>
                                <p className="mt-1">
                                    To avoid possible late fees, registrants
                                    outside currency-restricted countries are
                                    encouraged to pay online or at their local
                                    International Office before the deadline.
                                </p>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2.5 border-t border-slate-100 bg-slate-50 px-5 py-3.5">
                            <button
                                type="button"
                                disabled={processing}
                                onClick={() => submitPayment('pay_later')}
                                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                                Continue to pay later
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setData('payment_option', 'pay_now');
                                    setShowPayLaterModal(false);
                                }}
                                className="rounded-xl bg-[#2a1650] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3e2273]"
                            >
                                Pay now
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function StepConfirmation({ registration, user }) {
    const isPaid = registration.payment_status === 'paid';
    const isFinalSubmitted = Boolean(registration.final_submitted_at);
    const { post, processing } = useForm({});

    const handleFinalSubmit = () => {
        post(route('registration.final-submit'), {
            preserveScroll: true,
        });
    };

    return (
        <div className="space-y-5">
            <div
                className={`rounded-2xl border p-6 ${
                    isPaid
                        ? 'border-emerald-200 bg-emerald-50/70'
                        : 'border-amber-200 bg-amber-50/70'
                }`}
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                isPaid
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                            }`}
                        >
                            {isPaid
                                ? '✓ Registration Confirmed & Paid'
                                : 'Submitted — Payment Pending'}
                        </span>
                        <h2 className="mt-3 text-2xl font-bold text-[#1c1548]">
                            {registration.registration_code}
                        </h2>
                        <p className="mt-1 text-xs text-slate-600">
                            Delegate: <strong>{user?.name}</strong> (
                            {user?.email})
                        </p>
                    </div>

                    <div className="text-left sm:text-right">
                        <p className="text-xs text-slate-500">Total Amount</p>
                        <p className="text-xl font-bold text-[#1c1548]">
                            {formatMoney(
                                registration.total_amount,
                                registration.currency,
                            )}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-xs">
                    <p className="font-bold uppercase tracking-wider text-[#49328a]">
                        Personal &amp; Emergency Info
                    </p>
                    <p className="mt-2 font-semibold text-slate-900">
                        Badge Name: {registration.call_name}
                    </p>
                    <p className="mt-1 text-slate-600">
                        {registration.address_line}, {registration.city},{' '}
                        {registration.state} {registration.postal_code},{' '}
                        {registration.country}
                    </p>
                    <p className="mt-1 text-slate-600">
                        Emergency: {registration.emergency_contact_name} (
                        {registration.emergency_contact_phone})
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-xs">
                    <p className="font-bold uppercase tracking-wider text-[#49328a]">
                        Guests &amp; Sessions
                    </p>
                    <p className="mt-2 text-slate-700">
                        Guests added:{' '}
                        <strong>{(registration.guests || []).length}</strong>
                    </p>
                    <p className="mt-1 text-slate-700">
                        Sessions selected:{' '}
                        <strong>{(registration.sessions || []).length}</strong>
                    </p>
                    <p className="mt-1 text-slate-700">
                        Payment Option:{' '}
                        <strong className="uppercase">
                            {registration.payment_option?.replace('_', ' ')}
                        </strong>
                    </p>
                </div>
            </div>

            {!isFinalSubmitted && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
                    Review your details carefully. After clicking{' '}
                    <strong>Final Submit</strong>, your registration will be
                    locked and no further changes will be allowed.
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Link
                    href={route('dashboard')}
                    className="rounded-xl bg-gradient-to-r from-[#2a1650] to-[#5b2d86] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95"
                >
                    Go to Attendee Dashboard →
                </Link>

                {isFinalSubmitted ? (
                    <div className="flex flex-wrap items-center gap-2.5">
                        <a
                            href={route('registration.confirmation-pdf')}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f2bd48] to-[#ffdc8a] px-4 py-2.5 text-xs font-bold text-[#081230] shadow-md transition hover:brightness-105"
                        >
                            <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                            >
                                <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 20h16" />
                            </svg>
                            <span>Download Registration PDF</span>
                        </a>
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                            ✓ Final Submitted (Locked)
                        </span>
                    </div>
                ) : (
                    <button
                        type="button"
                        disabled={processing}
                        onClick={handleFinalSubmit}
                        className="rounded-xl bg-gradient-to-r from-[#f2bd48] to-[#ffdc8a] px-6 py-2.5 text-xs font-bold text-[#081230] shadow-md transition hover:brightness-105 disabled:opacity-60"
                    >
                        {processing ? 'Submitting...' : 'Final Submit ✓'}
                    </button>
                )}
            </div>
        </div>
    );
}

export default function Index({
    registration,
    conferenceSessions,
    pricing = { base_fee: 795, guest_fee: 150, currency: 'USD' },
    activeStep,
    status,
}) {
    const { auth, countries = [] } = usePage().props;
    const user = auth.user;
    const countryOptions =
        countries.length > 0
            ? countries.map((c) => c.name)
            : FALLBACK_COUNTRIES;

    const isFinalSubmitted = Boolean(registration.final_submitted_at);

    const goToStep = (step) => {
        if (isFinalSubmitted || step > registration.current_step) return;
        router.get(
            route('registration.index', { step }),
            {},
            { preserveScroll: true },
        );
    };

    const activeMenu =
        activeStep === 5
            ? 'payments'
            : activeStep === 3
              ? 'agenda'
              : activeStep === 2
                ? 'guests'
                : 'registration';

    return (
        <>
            <Head title="Conference Registration" />

            <DelegateHubLayout
                active={activeMenu}
                title="Conference Registration"
                subtitle="Complete all 6 steps to confirm your delegate pass."
                registrationStep={registration.current_step}
                isConfirmed={registration.status !== 'draft'}
                headerActions={
                    <span className="rounded-full border border-[#f2bd48]/40 bg-[#f2bd48]/15 px-3.5 py-1.5 text-xs font-bold text-[#f2bd48]">
                        Total:{' '}
                        {formatMoney(
                            registration.total_amount,
                            registration.currency,
                        )}
                    </span>
                }
            >
                {({ isLight }) => (
                    <>
                        {status && (
                            <div
                                className={`rounded-[16px] border px-4 py-3 text-xs font-semibold backdrop-blur-xl ${
                                    isLight
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                        : 'border-[#34d399]/35 bg-[#34d399]/15 text-[#34d399]'
                                }`}
                            >
                                {status}
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                            {/* 6-Step Glass Sidebar */}
                            <div className="lg:col-span-3">
                                <div
                                    className={`grid grid-cols-2 gap-2 rounded-[20px] border p-3 backdrop-blur-xl sm:grid-cols-3 lg:grid-cols-1 ${
                                        isLight
                                            ? 'border-slate-200/90 bg-white/80 shadow-[0_8px_32px_rgba(15,23,42,0.06)]'
                                            : 'border-white/15 bg-white/[0.075] shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)]'
                                    }`}
                                >
                                    {STEPS.map((step) => {
                                        const unlocked = isFinalSubmitted
                                            ? step.id === 6
                                            : step.id <=
                                              registration.current_step;
                                        const active = step.id === activeStep;
                                        const completed =
                                            step.id <
                                                registration.current_step ||
                                            (step.id === 6 &&
                                                registration.status !==
                                                    'draft');

                                        return (
                                            <button
                                                key={step.id}
                                                type="button"
                                                disabled={!unlocked}
                                                onClick={() =>
                                                    goToStep(step.id)
                                                }
                                                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                                                    active
                                                        ? isLight
                                                            ? 'border-[#3b5bff]/40 bg-[#3b5bff]/10 text-slate-900 shadow-sm'
                                                            : 'border-[#f2bd48]/60 bg-[#f2bd48]/[0.18] text-white shadow-sm'
                                                        : unlocked
                                                          ? isLight
                                                              ? 'border-slate-200 bg-white text-slate-700 hover:border-[#3b5bff]/40'
                                                              : 'border-white/10 bg-white/[0.05] text-[#dee6ff]/85 hover:border-white/25 hover:bg-white/[0.1] hover:text-white'
                                                          : isLight
                                                            ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
                                                            : 'cursor-not-allowed border-transparent bg-white/[0.02] text-[#dee6ff]/35'
                                                }`}
                                            >
                                                <span
                                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                                                        active
                                                            ? isLight
                                                                ? 'bg-[#3b5bff] text-white'
                                                                : 'bg-[#f2bd48] text-[#081230]'
                                                            : completed
                                                              ? 'bg-[#34d399] text-[#042f22]'
                                                              : isLight
                                                                ? 'bg-slate-200 text-slate-600'
                                                                : 'bg-white/10 text-white/70'
                                                    }`}
                                                >
                                                    {completed && !active
                                                        ? '✓'
                                                        : step.id}
                                                </span>
                                                <span className="truncate">
                                                    {step.title}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Active Step Form */}
                            <div
                                className={`rounded-[20px] border bg-white p-5 text-slate-900 sm:p-7 lg:col-span-9 ${
                                    isLight
                                        ? 'border-slate-200/90 shadow-[0_8px_32px_rgba(15,23,42,0.06)]'
                                        : 'border-white/15 shadow-[0_16px_44px_rgba(2,6,23,0.45)]'
                                }`}
                            >
                                {activeStep === 1 && (
                                    <StepPersonalInfo
                                        registration={registration}
                                        user={user}
                                        countryOptions={countryOptions}
                                    />
                                )}
                                {activeStep === 2 && (
                                    <StepGuests
                                        registration={registration}
                                        guestFee={pricing?.guest_fee ?? 150}
                                        onGoToStep={goToStep}
                                    />
                                )}
                                {activeStep === 3 && (
                                    <StepSessions
                                        registration={registration}
                                        conferenceSessions={conferenceSessions}
                                        onGoToStep={goToStep}
                                    />
                                )}
                                {activeStep === 4 && (
                                    <StepSummary
                                        registration={registration}
                                        user={user}
                                        onGoToStep={goToStep}
                                    />
                                )}
                                {activeStep === 5 && (
                                    <StepPayment
                                        registration={registration}
                                        onGoToStep={goToStep}
                                    />
                                )}
                                {activeStep === 6 && (
                                    <StepConfirmation
                                        registration={registration}
                                        user={user}
                                    />
                                )}
                            </div>
                        </div>
                    </>
                )}
            </DelegateHubLayout>
        </>
    );
}
