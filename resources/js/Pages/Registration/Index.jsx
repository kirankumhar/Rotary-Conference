import InputError from '@/Components/InputError';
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

function StepPersonalInfo({ registration, user }) {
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
                        <select
                            id="country"
                            value={data.country}
                            onChange={(e) => setData('country', e.target.value)}
                            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                        >
                            {COUNTRIES.map((c) => (
                                <option key={c} value={c}>
                                    {c}
                                </option>
                            ))}
                        </select>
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

function StepGuests({ registration, onGoToStep }) {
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

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold text-[#1c1548]">
                        2. Guests
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                        Add adult guests accompanying you ($150.00 per guest).
                        If you do not wish to add guests, click Continue.
                    </p>
                </div>

                {!showAddForm && (
                    <button
                        type="button"
                        onClick={() => setShowAddForm(true)}
                        className="rounded-xl bg-[#2a1650] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3e2273]"
                    >
                        + Add a guest
                    </button>
                )}
            </div>

            {guests.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                    You currently have no guests in your list. Click &ldquo;Add
                    a guest&rdquo; to start building your list.
                </div>
            ) : (
                <div className="space-y-2.5">
                    {guests.map((guest) => (
                        <div
                            key={guest.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3"
                        >
                            <div>
                                <p className="text-sm font-semibold text-slate-900">
                                    {guest.full_name}{' '}
                                    {guest.relationship && (
                                        <span className="text-xs font-normal text-slate-500">
                                            ({guest.relationship})
                                        </span>
                                    )}
                                </p>
                                <p className="text-xs text-slate-500">
                                    {guest.email || 'No email'} • Dietary:{' '}
                                    {guest.dietary_restriction || 'None'} • Fee:{' '}
                                    <span className="font-semibold text-[#49328a]">
                                        {formatMoney(
                                            guest.fee,
                                            registration.currency,
                                        )}
                                    </span>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => removeGuest(guest.id)}
                                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                            >
                                Remove
                            </button>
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

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
                <strong>Please note:</strong> To maintain our data privacy
                standards, online registration is not available for guests age
                18 and under. To register a guest of this type, please complete
                and submit the Parent Consent form.
            </div>

            <div className="flex items-center justify-between pt-2">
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
                    className="rounded-xl bg-gradient-to-r from-[#2a1650] to-[#5b2d86] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95"
                >
                    Continue →
                </button>
            </div>
        </div>
    );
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

                    return (
                        <label
                            key={session.id}
                            className={`flex cursor-pointer items-start justify-between gap-4 rounded-2xl border p-4 transition ${
                                session.is_sold_out
                                    ? 'cursor-not-allowed border-slate-200 bg-slate-50/70 opacity-75'
                                    : checked
                                      ? 'border-[#5b2d86] bg-[#5b2d86]/[0.04]'
                                      : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                        >
                            <div className="flex items-start gap-3">
                                <input
                                    type="checkbox"
                                    disabled={session.is_sold_out}
                                    checked={checked}
                                    onChange={() => toggleSession(session.id)}
                                    className="mt-1 h-4 w-4 rounded border-slate-300 text-[#5b2d86] focus:ring-[#5b2d86] disabled:opacity-40"
                                />
                                <div>
                                    <p className="text-sm font-semibold text-slate-900">
                                        {session.title}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {session.starts_at?.slice(0, 10)}
                                        {session.ends_at &&
                                        session.ends_at !== session.starts_at
                                            ? ` – ${session.ends_at.slice(0, 10)}`
                                            : ''}
                                    </p>
                                    {session.is_sold_out ? (
                                        <p className="mt-1 text-xs font-medium text-rose-600">
                                            This session is currently sold out.
                                            Please check back later for updated
                                            availability.
                                        </p>
                                    ) : (
                                        session.description && (
                                            <p className="mt-1 text-xs text-slate-500">
                                                {session.description}
                                            </p>
                                        )
                                    )}
                                </div>
                            </div>

                            <span className="shrink-0 text-sm font-bold text-[#1c1548]">
                                {formatMoney(session.price, session.currency)}
                            </span>
                        </label>
                    );
                })}
            </div>

            <InputError message={errors.session_ids} />

            <div className="flex items-center justify-between pt-2">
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
                    className="rounded-xl bg-gradient-to-r from-[#2a1650] to-[#5b2d86] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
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

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Link
                    href={route('dashboard')}
                    className="rounded-xl bg-gradient-to-r from-[#2a1650] to-[#5b2d86] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95"
                >
                    Go to Attendee Dashboard →
                </Link>
                <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                    Print Confirmation
                </button>
            </div>
        </div>
    );
}

export default function Index({
    registration,
    conferenceSessions,
    activeStep,
    status,
}) {
    const { auth } = usePage().props;
    const user = auth.user;

    const goToStep = (step) => {
        if (step > registration.current_step) return;
        router.get(
            route('registration.index', { step }),
            {},
            { preserveScroll: true },
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1c1548] via-[#5b2d86] to-[#d4627f] p-3 sm:p-6 lg:p-10">
            <Head title="Conference Registration" />

            <div className="relative mx-auto flex max-w-[1200px] flex-col overflow-visible rounded-[28px] bg-white shadow-[0_30px_80px_rgba(25,8,60,0.42)] lg:flex-row">
                {/* Floating Purple Pill Sidebar */}
                <aside className="z-20 flex shrink-0 items-center justify-between gap-2 rounded-t-[28px] bg-[#2a1650] px-4 py-3 text-white lg:my-8 lg:-ml-6 lg:w-[68px] lg:flex-col lg:rounded-[34px] lg:px-0 lg:py-6 lg:shadow-[0_20px_45px_rgba(25,8,60,0.45)]">
                    <div className="flex items-center gap-2 lg:flex-col lg:gap-4">
                        <Link
                            href={route('dashboard')}
                            title="Dashboard"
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
                                href={route('registration.index')}
                                title="Conference Registration"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#2a1650] shadow-sm transition"
                            >
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.9"
                                >
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="8" y1="13" x2="16" y2="13" />
                                    <line x1="8" y1="17" x2="13" y2="17" />
                                </svg>
                            </Link>

                            <Link
                                href={route('profile.edit')}
                                title="Profile"
                                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white/75 transition hover:bg-white/15 hover:text-white"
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

                {/* Main Content */}
                <div className="flex-1 p-5 sm:p-8 lg:p-10">
                    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#1c1548]">
                                Conference Registration
                            </h1>
                            <p className="mt-1 text-xs text-slate-500">
                                Complete all 6 steps to confirm your delegate
                                pass.
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="rounded-xl bg-[#49328a]/10 px-3 py-1.5 text-xs font-bold text-[#49328a]">
                                Total:{' '}
                                {formatMoney(
                                    registration.total_amount,
                                    registration.currency,
                                )}
                            </span>
                            <Link
                                href={route('dashboard')}
                                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                                ← Dashboard
                            </Link>
                        </div>
                    </header>

                    {status && (
                        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
                            {status}
                        </div>
                    )}

                    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* 6-Step Sidebar */}
                        <div className="lg:col-span-3">
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
                                {STEPS.map((step) => {
                                    const unlocked =
                                        step.id <= registration.current_step;
                                    const active = step.id === activeStep;
                                    const completed =
                                        step.id < registration.current_step ||
                                        (step.id === 6 &&
                                            registration.status !== 'draft');

                                    return (
                                        <button
                                            key={step.id}
                                            type="button"
                                            disabled={!unlocked}
                                            onClick={() => goToStep(step.id)}
                                            className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                                                active
                                                    ? 'border-[#5b2d86] bg-[#2a1650] text-white shadow-sm'
                                                    : unlocked
                                                      ? 'border-slate-200 bg-slate-50 text-slate-800 hover:border-[#5b2d86]/40'
                                                      : 'cursor-not-allowed border-slate-100 bg-slate-50/40 text-slate-400'
                                            }`}
                                        >
                                            <span
                                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                                                    active
                                                        ? 'bg-[#ffd86b] text-[#2a1650]'
                                                        : completed
                                                          ? 'bg-emerald-500 text-white'
                                                          : 'bg-slate-200 text-slate-600'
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
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7 lg:col-span-9">
                            {activeStep === 1 && (
                                <StepPersonalInfo
                                    registration={registration}
                                    user={user}
                                />
                            )}
                            {activeStep === 2 && (
                                <StepGuests
                                    registration={registration}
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
                </div>
            </div>
        </div>
    );
}
