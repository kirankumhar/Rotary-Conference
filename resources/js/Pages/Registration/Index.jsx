import InputError from '@/Components/InputError';
import DelegateHubLayout from '@/Layouts/DelegateHubLayout';
import {
    RX,
    ageOnCutoff,
    cleanText,
    filterLiveName,
    filterLivePhone,
    normPhone,
    validatePhoneField,
    validateTextField,
} from '@/Utils/cloud9Validation';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

const STEPS = [
    { id: 1, title: 'Personal Details' },
    { id: 2, title: 'Accompanying' },
    { id: 3, title: 'Pricing' },
    { id: 4, title: 'Select Hotel' },
];

const MEAL_OPTIONS = ['Veg', 'Non-veg', 'Jain'];

function formatInr(amount) {
    const value = Number(amount || 0);
    if (value === 0) return 'Free';
    return `Rs ${value.toLocaleString('en-IN')}`;
}

function formatInrAmount(amount) {
    const value = Number(amount || 0);
    return `Rs ${value.toLocaleString('en-IN')}`;
}

function computeAgeOnCutoff(dob) {
    if (!dob) return null;
    const birth = new Date(dob);
    if (Number.isNaN(birth.getTime())) return null;
    const cutoff = new Date('2027-12-31');
    let age = cutoff.getFullYear() - birth.getFullYear();
    const m = cutoff.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && cutoff.getDate() < birth.getDate())) {
        age -= 1;
    }
    return age;
}

function StepPersonalDetails({ registration, user }) {
    const [clientErrors, setClientErrors] = useState({});
    const { data, setData, post, processing, errors } = useForm({
        full_name: user?.name || '',
        call_name: registration.call_name || user?.name || '',
        club: registration.club || '',
        designation_2027_28: registration.designation_2027_28 || '',
        whatsapp: registration.whatsapp || registration.phone || user?.phone || '',
        alternate_contact: registration.alternate_contact || '',
        dietary_restriction: MEAL_OPTIONS.includes(registration.dietary_restriction)
            ? registration.dietary_restriction
            : 'Veg',
        first_district_conference:
            registration.first_district_conference === null ||
            registration.first_district_conference === undefined
                ? false
                : Boolean(registration.first_district_conference),
        emergency_contact_name: registration.emergency_contact_name || '',
        emergency_contact_phone: registration.emergency_contact_phone || '',
    });

    const mergedErrors = { ...errors, ...clientErrors };

    const validateStep1 = (values = data) => {
        const next = {};
        const eFull = validateTextField(values.full_name, {
            required: true,
            rx: RX.name,
            min: 2,
            max: 80,
            label: 'Full Name',
            isName: true,
        });
        if (eFull) next.full_name = eFull;

        const eCall = validateTextField(values.call_name, {
            required: true,
            rx: RX.name,
            min: 2,
            max: 40,
            label: 'Call Name',
            isName: true,
        });
        if (eCall) next.call_name = eCall;

        const eClub = validateTextField(values.club, {
            required: true,
            rx: RX.org,
            min: 3,
            max: 100,
            label: 'Club',
            patternMsg: 'Club contains invalid symbols.',
        });
        if (eClub) next.club = eClub;

        const eDesg = validateTextField(values.designation_2027_28, {
            required: true,
            rx: RX.desg,
            min: 2,
            max: 60,
            label: 'Designation 2027-28',
            patternMsg: 'Designation 2027-28 contains invalid symbols.',
        });
        if (eDesg) next.designation_2027_28 = eDesg;

        const eWa = validatePhoneField(values.whatsapp, { required: true, label: 'WhatsApp' });
        if (eWa) next.whatsapp = eWa;

        const eAlt = validatePhoneField(values.alternate_contact, {
            required: false,
            label: 'Alternate contact',
        });
        if (eAlt) next.alternate_contact = eAlt;
        else if (
            cleanText(values.alternate_contact) &&
            normPhone(values.alternate_contact) === normPhone(values.whatsapp)
        ) {
            next.alternate_contact = 'Alternate contact must be different from your WhatsApp number.';
        }

        const eEmName = validateTextField(values.emergency_contact_name, {
            required: true,
            rx: RX.name,
            min: 2,
            max: 80,
            label: 'Emergency contact name',
            isName: true,
        });
        if (eEmName) next.emergency_contact_name = eEmName;
        else if (
            cleanText(values.emergency_contact_name).toLowerCase() ===
            cleanText(values.full_name).toLowerCase()
        ) {
            next.emergency_contact_name = 'Emergency contact name should not be the same as your Full Name.';
        }

        const eEmPhone = validatePhoneField(values.emergency_contact_phone, {
            required: true,
            label: 'Emergency Phone',
        });
        if (eEmPhone) next.emergency_contact_phone = eEmPhone;
        else {
            const em = normPhone(values.emergency_contact_phone);
            if (
                em === normPhone(values.whatsapp) ||
                (cleanText(values.alternate_contact) && em === normPhone(values.alternate_contact))
            ) {
                next.emergency_contact_phone = 'Emergency number must be different from your own number.';
            }
        }

        return next;
    };

    const submit = (e) => {
        e.preventDefault();
        const nextErrors = validateStep1();
        setClientErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            const firstKey = Object.keys(nextErrors)[0];
            document.getElementById(firstKey)?.focus();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        post(route('registration.personal-info'), {
            onError: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
        });
    };

    const errorList = Object.values(mergedErrors);

    return (
        <form onSubmit={submit} className="space-y-5">
            <div className="border-b border-slate-100 pb-3">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#b45309]">
                    Step 1 of 4 · Cloud 9 Registration Form
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#1c1548]">
                    1. Personal Information
                </h2>
            </div>

            {errorList.length > 0 && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                    <p className="font-bold">Please fix the following before continuing:</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4">
                        {errorList.map((msg, idx) => (
                            <li key={idx}>{msg}</li>
                        ))}
                    </ul>
                </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="full_name"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                        id="full_name"
                        type="text"
                        maxLength={80}
                        aria-required="true"
                        aria-describedby={mergedErrors.full_name ? 'full_name_err' : undefined}
                        value={data.full_name}
                        onChange={(e) => {
                            setData('full_name', filterLiveName(e.target.value));
                            setClientErrors((p) => ({ ...p, full_name: '' }));
                        }}
                        placeholder="Enter full name"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="full_name_err" message={mergedErrors.full_name} className="mt-1" />
                </div>

                <div>
                    <label
                        htmlFor="call_name"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Call Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                        id="call_name"
                        type="text"
                        maxLength={40}
                        aria-required="true"
                        aria-describedby={mergedErrors.call_name ? 'call_name_err' : undefined}
                        value={data.call_name}
                        onChange={(e) => {
                            setData('call_name', filterLiveName(e.target.value));
                            setClientErrors((p) => ({ ...p, call_name: '' }));
                        }}
                        placeholder="Name as on badge"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="call_name_err" message={mergedErrors.call_name} className="mt-1" />
                </div>

                <div>
                    <label
                        htmlFor="club"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Club <span className="text-rose-500">*</span>
                    </label>
                    <input
                        id="club"
                        type="text"
                        maxLength={100}
                        aria-required="true"
                        aria-describedby={mergedErrors.club ? 'club_err' : undefined}
                        value={data.club}
                        onChange={(e) => {
                            setData('club', e.target.value);
                            setClientErrors((p) => ({ ...p, club: '' }));
                        }}
                        placeholder="Rotary Club name"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="club_err" message={mergedErrors.club} className="mt-1" />
                </div>

                <div>
                    <label
                        htmlFor="designation_2027_28"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Designation 2027-28 <span className="text-rose-500">*</span>
                    </label>
                    <input
                        id="designation_2027_28"
                        type="text"
                        maxLength={60}
                        aria-required="true"
                        aria-describedby={mergedErrors.designation_2027_28 ? 'designation_err' : undefined}
                        value={data.designation_2027_28}
                        onChange={(e) => {
                            setData('designation_2027_28', e.target.value);
                            setClientErrors((p) => ({ ...p, designation_2027_28: '' }));
                        }}
                        placeholder="e.g. President, Secretary, Member"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="designation_err" message={mergedErrors.designation_2027_28} className="mt-1" />
                </div>

                <div>
                    <label
                        htmlFor="whatsapp"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        WhatsApp <span className="text-rose-500">*</span>
                    </label>
                    <input
                        id="whatsapp"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        aria-required="true"
                        aria-describedby={mergedErrors.whatsapp ? 'whatsapp_err' : undefined}
                        value={data.whatsapp}
                        onChange={(e) => {
                            setData('whatsapp', filterLivePhone(e.target.value));
                            setClientErrors((p) => ({ ...p, whatsapp: '' }));
                        }}
                        placeholder="10-digit mobile number"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="whatsapp_err" message={mergedErrors.whatsapp} className="mt-1" />
                </div>

                <div>
                    <label
                        htmlFor="alternate_contact"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Alternate contact
                    </label>
                    <input
                        id="alternate_contact"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        aria-describedby={mergedErrors.alternate_contact ? 'alt_err' : undefined}
                        value={data.alternate_contact}
                        onChange={(e) => {
                            setData('alternate_contact', filterLivePhone(e.target.value));
                            setClientErrors((p) => ({ ...p, alternate_contact: '' }));
                        }}
                        placeholder="Optional 10-digit mobile"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="alt_err" message={mergedErrors.alternate_contact} className="mt-1" />
                </div>

                <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Email ID
                    </label>
                    <input
                        type="email"
                        value={user?.email || ''}
                        readOnly
                        className="h-11 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-600"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 sm:grid-cols-2">
                <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                        Meal preference <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {MEAL_OPTIONS.map((option) => (
                            <button
                                key={option}
                                type="button"
                                onClick={() => setData('dietary_restriction', option)}
                                className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                                    data.dietary_restriction === option
                                        ? 'border-[#1c1548] bg-[#1c1548] text-white shadow-sm'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                                }`}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                    <InputError message={errors.dietary_restriction} className="mt-1" />
                </div>

                <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                        First district conference? <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex gap-2">
                        {[
                            { label: 'Yes', value: true },
                            { label: 'No', value: false },
                        ].map((opt) => (
                            <button
                                key={opt.label}
                                type="button"
                                onClick={() => setData('first_district_conference', opt.value)}
                                className={`rounded-xl border px-5 py-2 text-xs font-semibold transition ${
                                    data.first_district_conference === opt.value
                                        ? 'border-[#1c1548] bg-[#1c1548] text-white shadow-sm'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                    <InputError message={errors.first_district_conference} className="mt-1" />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="emergency_contact_name"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Emergency contact name <span className="text-rose-500">*</span>
                    </label>
                    <input
                        id="emergency_contact_name"
                        type="text"
                        maxLength={80}
                        aria-required="true"
                        aria-describedby={mergedErrors.emergency_contact_name ? 'em_name_err' : undefined}
                        value={data.emergency_contact_name}
                        onChange={(e) => {
                            setData('emergency_contact_name', filterLiveName(e.target.value));
                            setClientErrors((p) => ({ ...p, emergency_contact_name: '' }));
                        }}
                        placeholder="Emergency contact person"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="em_name_err" message={mergedErrors.emergency_contact_name} className="mt-1" />
                </div>

                <div>
                    <label
                        htmlFor="emergency_contact_phone"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                        Phone <span className="text-rose-500">*</span>
                    </label>
                    <input
                        id="emergency_contact_phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        aria-required="true"
                        aria-describedby={mergedErrors.emergency_contact_phone ? 'em_phone_err' : undefined}
                        value={data.emergency_contact_phone}
                        onChange={(e) => {
                            setData('emergency_contact_phone', filterLivePhone(e.target.value));
                            setClientErrors((p) => ({ ...p, emergency_contact_phone: '' }));
                        }}
                        placeholder="10-digit emergency phone"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="em_phone_err" message={mergedErrors.emergency_contact_phone} className="mt-1" />
                </div>
            </div>

            <div className="flex justify-end pt-2">
                <button
                    type="submit"
                    disabled={processing}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#5b2d86] to-[#1c1548] px-6 text-sm font-semibold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                >
                    {processing ? 'Saving...' : 'Save & Continue to Accompanying →'}
                </button>
            </div>
        </form>
    );
}

function StepAccompanying({ registration, user, onGoToStep }) {
    const [clientErrors, setClientErrors] = useState({});
    const guests = registration.guests || [];
    const existingSpouse = guests.find((g) => g.guest_type === 'spouse' || g.relationship === 'Spouse');
    const existingChildren = guests.filter((g) => g.guest_type === 'child' || g.relationship === 'Child');

    const { data, setData, post, processing, errors } = useForm({
        has_spouse: Boolean(existingSpouse),
        spouse: {
            full_name: existingSpouse?.full_name || '',
            call_name: existingSpouse?.call_name || '',
            club: existingSpouse?.club || '',
            designation_2027_28: existingSpouse?.designation_2027_28 || '',
            whatsapp: existingSpouse?.whatsapp || '',
            alternate_contact: existingSpouse?.alternate_contact || '',
            is_rotarian: Boolean(existingSpouse?.is_rotarian),
            dietary_restriction: MEAL_OPTIONS.includes(existingSpouse?.dietary_restriction)
                ? existingSpouse.dietary_restriction
                : 'Veg',
        },
        children: existingChildren.map((child) => ({
            full_name: child.full_name || '',
            date_of_birth: child.date_of_birth ? String(child.date_of_birth).slice(0, 10) : '',
            dietary_restriction: MEAL_OPTIONS.includes(child.dietary_restriction)
                ? child.dietary_restriction
                : 'Veg',
        })),
    });

    const addChild = () => {
        if (data.children.length >= 2) return;
        setData('children', [
            ...data.children,
            { full_name: '', date_of_birth: '', dietary_restriction: 'Veg' },
        ]);
    };

    const removeChild = (index) => {
        setData(
            'children',
            data.children.filter((_, i) => i !== index),
        );
        setClientErrors({});
    };

    const updateChild = (index, field, value) => {
        setData(
            'children',
            data.children.map((child, i) => (i === index ? { ...child, [field]: value } : child)),
        );
    };

    const mergedErrors = { ...errors, ...clientErrors };

    const validateStep2 = () => {
        const next = {};
        if (data.has_spouse) {
            const eName = validateTextField(data.spouse.full_name, {
                required: true,
                rx: RX.name,
                min: 2,
                max: 80,
                label: 'Spouse Name',
                isName: true,
            });
            if (eName) next['spouse.full_name'] = eName;
            else if (
                cleanText(data.spouse.full_name).toLowerCase() ===
                cleanText(user?.name || '').toLowerCase()
            ) {
                next['spouse.full_name'] = 'Spouse Name must not be the same as your Full Name.';
            }

            const eCall = validateTextField(data.spouse.call_name, {
                required: true,
                rx: RX.name,
                min: 2,
                max: 40,
                label: 'Spouse Call Name',
                isName: true,
            });
            if (eCall) next['spouse.call_name'] = eCall;

            if (data.spouse.is_rotarian) {
                const eClub = validateTextField(data.spouse.club, {
                    required: true,
                    rx: RX.org,
                    min: 3,
                    max: 100,
                    label: 'Spouse Club',
                    patternMsg: 'Spouse Club contains invalid symbols.',
                });
                if (eClub) next['spouse.club'] = eClub;

                const eDesg = validateTextField(data.spouse.designation_2027_28, {
                    required: true,
                    rx: RX.desg,
                    min: 2,
                    max: 60,
                    label: 'Spouse Designation',
                    patternMsg: 'Spouse Designation contains invalid symbols.',
                });
                if (eDesg) next['spouse.designation_2027_28'] = eDesg;
            }

            const eWa = validatePhoneField(data.spouse.whatsapp, {
                required: true,
                label: 'Spouse WhatsApp',
            });
            if (eWa) next['spouse.whatsapp'] = eWa;

            const eAlt = validatePhoneField(data.spouse.alternate_contact, {
                required: false,
                label: 'Spouse Alternate contact',
            });
            if (eAlt) next['spouse.alternate_contact'] = eAlt;
            else if (
                cleanText(data.spouse.alternate_contact) &&
                normPhone(data.spouse.alternate_contact) === normPhone(data.spouse.whatsapp)
            ) {
                next['spouse.alternate_contact'] = 'Alternate contact must be different from WhatsApp number.';
            }
        }

        const todayISO = new Date().toISOString().slice(0, 10);
        data.children.forEach((child, idx) => {
            const eChildName = validateTextField(child.full_name, {
                required: true,
                rx: RX.name,
                min: 2,
                max: 60,
                label: 'Child Name',
                isName: true,
            });
            if (eChildName) next[`children.${idx}.full_name`] = eChildName;

            if (!child.date_of_birth) {
                next[`children.${idx}.date_of_birth`] = 'Date of birth is required.';
            } else if (child.date_of_birth > todayISO) {
                next[`children.${idx}.date_of_birth`] = 'Date of birth cannot be in the future.';
            } else if (child.date_of_birth < '2000-01-01') {
                next[`children.${idx}.date_of_birth`] = 'Enter a valid date of birth (DD/MM/YYYY).';
            } else {
                const age = ageOnCutoff(child.date_of_birth);
                if (age !== null && age > 12) {
                    next[`children.${idx}.date_of_birth`] = 'Children above 12 must register as Rotarian.';
                }
            }
        });

        return next;
    };

    const submit = (e) => {
        e.preventDefault();
        const nextErrors = validateStep2();
        setClientErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        post(route('registration.accompanying'), {
            onError: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
        });
    };

    const errorList = Object.values(mergedErrors);

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#b45309]">
                    Step 2 of 4 · Accompanying Persons
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#1c1548]">
                    2. Spouse &amp; 3. Children Details (if accompanying)
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                    Leave unchecked or empty if you are attending solo.
                </p>
            </div>

            {errorList.length > 0 && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                    <p className="font-bold">Please fix the following:</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4">
                        {errorList.map((msg, idx) => (
                            <li key={idx}>{msg}</li>
                        ))}
                    </ul>
                </div>
            )}

            {/* 2. Spouse Details */}
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wide text-[#1c1548]">
                            2. Spouse Details <span className="font-normal text-slate-500">(if accompanying)</span>
                        </h3>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm">
                        <input
                            type="checkbox"
                            checked={data.has_spouse}
                            onChange={(e) => setData('has_spouse', e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-[#5b2d86] focus:ring-[#5b2d86]"
                        />
                        Spouse accompanying
                    </label>
                </div>

                {data.has_spouse && (
                    <div className="space-y-4 border-t border-slate-200/80 pt-4">
                        <div>
                            <label className="mb-2 block text-xs font-semibold text-slate-700">
                                Spouse Rotary Membership
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    { label: 'Spouse is a Rotarian', value: true },
                                    { label: 'Spouse is not a Rotarian', value: false },
                                ].map((opt) => (
                                    <button
                                        key={opt.label}
                                        type="button"
                                        onClick={() =>
                                            setData('spouse', {
                                                ...data.spouse,
                                                is_rotarian: opt.value,
                                                ...(opt.value
                                                    ? {}
                                                    : { club: '', designation_2027_28: '' }),
                                            })
                                        }
                                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                                            data.spouse.is_rotarian === opt.value
                                                ? 'border-[#1c1548] bg-[#1c1548] text-white shadow-sm'
                                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Spouse Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    maxLength={80}
                                    aria-required="true"
                                    value={data.spouse.full_name}
                                    onChange={(e) => {
                                        setData('spouse', { ...data.spouse, full_name: filterLiveName(e.target.value) });
                                        setClientErrors((p) => ({ ...p, 'spouse.full_name': '' }));
                                    }}
                                    placeholder="Full name of spouse"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                />
                                <InputError message={mergedErrors['spouse.full_name']} className="mt-1" />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Call Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    maxLength={40}
                                    aria-required="true"
                                    value={data.spouse.call_name}
                                    onChange={(e) => {
                                        setData('spouse', { ...data.spouse, call_name: filterLiveName(e.target.value) });
                                        setClientErrors((p) => ({ ...p, 'spouse.call_name': '' }));
                                    }}
                                    placeholder="Name on badge"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                />
                                <InputError message={mergedErrors['spouse.call_name']} className="mt-1" />
                            </div>

                            {data.spouse.is_rotarian && (
                                <>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Club <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            maxLength={100}
                                            value={data.spouse.club}
                                            onChange={(e) => {
                                                setData('spouse', {
                                                    ...data.spouse,
                                                    club: e.target.value,
                                                });
                                                setClientErrors((p) => ({ ...p, 'spouse.club': '' }));
                                            }}
                                            placeholder="Rotary Club name"
                                            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                        />
                                        <InputError message={mergedErrors['spouse.club']} className="mt-1" />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Designation 2027-28 <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            maxLength={60}
                                            value={data.spouse.designation_2027_28}
                                            onChange={(e) => {
                                                setData('spouse', {
                                                    ...data.spouse,
                                                    designation_2027_28: e.target.value,
                                                });
                                                setClientErrors((p) => ({ ...p, 'spouse.designation_2027_28': '' }));
                                            }}
                                            placeholder="e.g. Member"
                                            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                        />
                                        <InputError message={mergedErrors['spouse.designation_2027_28']} className="mt-1" />
                                    </div>
                                </>
                            )}

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    WhatsApp <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={10}
                                    value={data.spouse.whatsapp}
                                    onChange={(e) => {
                                        setData('spouse', { ...data.spouse, whatsapp: filterLivePhone(e.target.value) });
                                        setClientErrors((p) => ({ ...p, 'spouse.whatsapp': '' }));
                                    }}
                                    placeholder="10-digit WhatsApp number"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                />
                                <InputError message={mergedErrors['spouse.whatsapp']} className="mt-1" />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Alternate contact
                                </label>
                                <input
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={10}
                                    value={data.spouse.alternate_contact}
                                    onChange={(e) => {
                                        setData('spouse', {
                                            ...data.spouse,
                                            alternate_contact: filterLivePhone(e.target.value),
                                        });
                                        setClientErrors((p) => ({ ...p, 'spouse.alternate_contact': '' }));
                                    }}
                                    placeholder="Optional 10-digit mobile"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                />
                                <InputError message={mergedErrors['spouse.alternate_contact']} className="mt-1" />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-xs font-semibold text-slate-700">
                                Meal <span className="text-rose-500">*</span>
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {MEAL_OPTIONS.map((option) => (
                                    <button
                                        key={option}
                                        type="button"
                                        onClick={() =>
                                            setData('spouse', {
                                                ...data.spouse,
                                                dietary_restriction: option,
                                            })
                                        }
                                        className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                                            data.spouse.dietary_restriction === option
                                                ? 'border-[#1c1548] bg-[#1c1548] text-white shadow-sm'
                                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                                        }`}
                                    >
                                        {option}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* 3. Children Details */}
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wide text-[#1c1548]">
                            3. Children Details <span className="font-normal text-slate-500">(if accompanying)</span>
                        </h3>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                            Max 2 children. Age counted as on 31 December 2027 (Up to 5: Free · 5 to 12: Child fee · Above 12: Rotarian). Aadhaar with date of birth is required as proof.
                        </p>
                    </div>
                    {data.children.length < 2 && (
                        <button
                            type="button"
                            onClick={addChild}
                            className="rounded-xl border border-[#5b2d86]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#5b2d86] shadow-sm transition hover:bg-[#5b2d86]/5"
                        >
                            + Add Child
                        </button>
                    )}
                </div>

                {data.children.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
                        No children added. Click &ldquo;+ Add Child&rdquo; if children are accompanying you.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {data.children.map((child, idx) => {
                            const age = computeAgeOnCutoff(child.date_of_birth);
                            const ageBadge =
                                age === null
                                    ? null
                                    : age <= 5
                                      ? `Age ${age} (Up to 5 · Free)`
                                      : age <= 12
                                        ? `Age ${age} (5 to 12 · Child fee)`
                                        : `Age ${age} (Above 12 · Rotarian fee)`;

                            return (
                                <div
                                    key={idx}
                                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                                >
                                    <div className="mb-3 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-[#1c1548]">
                                                Child #{idx + 1}
                                            </span>
                                            {ageBadge && (
                                                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                                                    {ageBadge}
                                                </span>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeChild(idx)}
                                            className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                                        >
                                            Remove
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                        <div>
                                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                                Child Name <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                maxLength={60}
                                                value={child.full_name}
                                                onChange={(e) => {
                                                    updateChild(idx, 'full_name', filterLiveName(e.target.value));
                                                    setClientErrors((p) => ({ ...p, [`children.${idx}.full_name`]: '' }));
                                                }}
                                                placeholder="Child full name"
                                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                            />
                                            <InputError
                                                message={mergedErrors[`children.${idx}.full_name`]}
                                                className="mt-1"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                                Date of birth <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="date"
                                                min="2000-01-01"
                                                max={new Date().toISOString().slice(0, 10)}
                                                value={child.date_of_birth}
                                                onChange={(e) => {
                                                    updateChild(idx, 'date_of_birth', e.target.value);
                                                    setClientErrors((p) => ({ ...p, [`children.${idx}.date_of_birth`]: '' }));
                                                }}
                                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                            />
                                            <InputError
                                                message={mergedErrors[`children.${idx}.date_of_birth`]}
                                                className="mt-1"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                                Meal <span className="text-rose-500">*</span>
                                            </label>
                                            <div className="flex gap-1.5">
                                                {MEAL_OPTIONS.map((option) => (
                                                    <button
                                                        key={option}
                                                        type="button"
                                                        onClick={() =>
                                                            updateChild(
                                                                idx,
                                                                'dietary_restriction',
                                                                option,
                                                            )
                                                        }
                                                        className={`flex-1 rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                                                            child.dietary_restriction === option
                                                                ? 'border-[#1c1548] bg-[#1c1548] text-white'
                                                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                                                        }`}
                                                    >
                                                        {option}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                    type="button"
                    onClick={() => onGoToStep(1)}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                    ← Back
                </button>
                <button
                    type="submit"
                    disabled={processing}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#5b2d86] to-[#1c1548] px-6 text-sm font-semibold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                >
                    {processing ? 'Saving...' : 'Save & Continue to Pricing →'}
                </button>
            </div>
        </form>
    );
}

function StepPricing({ registration, cloud9, onGoToStep }) {
    const phases = cloud9?.phases || [];
    const types = cloud9?.registration_types || [];
    const guests = registration.guests || [];
    const hasSpouse = guests.some((g) => g.guest_type === 'spouse' || g.relationship === 'Spouse');
    const children = guests.filter((g) => g.guest_type === 'child' || g.relationship === 'Child');

    const { data, setData, post, processing, errors } = useForm({
        pricing_phase: registration.pricing_phase || 'goa_launch',
        registration_type:
            registration.registration_type || (hasSpouse ? 'rotarian_spouse' : 'rotarian'),
    });

    const selectedTypeObj = useMemo(
        () => types.find((t) => t.key === data.registration_type) || types[0],
        [types, data.registration_type],
    );

    const primaryFee = Number(selectedTypeObj?.prices?.[data.pricing_phase] ?? 0);

    const child5To12Fee = Number(
        types.find((t) => t.key === 'child_5_12')?.prices?.[data.pricing_phase] ?? 0,
    );
    const rotarianFee = Number(
        types.find((t) => t.key === 'rotarian')?.prices?.[data.pricing_phase] ?? 0,
    );

    const childrenBreakdown = useMemo(() => {
        return children.map((child) => {
            const age = computeAgeOnCutoff(child.date_of_birth);
            let fee = 0;
            let category = 'Up to 5 (Free)';
            if (age !== null && age > 12) {
                fee = rotarianFee;
                category = 'Above 12 (Rotarian fee)';
            } else if (age !== null && age >= 5) {
                fee = child5To12Fee;
                category = '5 to 12 (Child fee)';
            }
            return {
                name: child.full_name,
                category,
                fee,
            };
        });
    }, [children, child5To12Fee, rotarianFee]);

    const childrenTotal = childrenBreakdown.reduce((sum, item) => sum + item.fee, 0);
    const totalRegistrationCharge = primaryFee + childrenTotal;

    const submit = (e) => {
        e.preventDefault();
        post(route('registration.pricing'));
    };

    return (
        <form onSubmit={submit} className="space-y-5">
            <div className="border-b border-slate-100 pb-3">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#b45309]">
                    Step 3 of 4 · Registration Charges
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#1c1548]">
                    4. Registration Charges
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                    Select your registration phase and category below.
                </p>
            </div>

            {/* Phase Selector Pills */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {phases.map((phase) => {
                    const active = data.pricing_phase === phase.key;
                    return (
                        <button
                            key={phase.key}
                            type="button"
                            onClick={() => setData('pricing_phase', phase.key)}
                            className={`rounded-xl border p-3 text-left transition ${
                                active
                                    ? 'border-[#d97706] bg-amber-50 ring-2 ring-[#d97706]/25'
                                    : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                        >
                            <p
                                className={`text-xs font-extrabold uppercase ${
                                    active ? 'text-[#b45309]' : 'text-[#1c1548]'
                                }`}
                            >
                                {phase.label}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">{phase.subtitle}</p>
                        </button>
                    );
                })}
            </div>
            <InputError message={errors.pricing_phase} />

            {/* Pricing Matrix Table matching PDF Page 1 */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                    <thead>
                        <tr className="bg-[#0e2a5c] text-white">
                            <th className="px-4 py-3 font-bold uppercase tracking-wider">
                                Registration Type
                            </th>
                            {phases.map((phase) => {
                                const isSelectedPhase = data.pricing_phase === phase.key;
                                return (
                                    <th
                                        key={phase.key}
                                        onClick={() => setData('pricing_phase', phase.key)}
                                        className={`cursor-pointer px-3 py-3 text-center transition ${
                                            isSelectedPhase
                                                ? 'bg-[#e3a72f] text-[#0e2a5c]'
                                                : 'hover:bg-white/10'
                                        }`}
                                    >
                                        <div className="font-extrabold uppercase">
                                            {phase.label}
                                        </div>
                                        <div className="mt-0.5 text-[10px] font-medium opacity-90">
                                            {phase.subtitle}
                                        </div>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                        {types.map((type) => {
                            const selected = data.registration_type === type.key;
                            return (
                                <tr
                                    key={type.key}
                                    onClick={() => setData('registration_type', type.key)}
                                    className={`cursor-pointer transition ${
                                        selected ? 'bg-amber-50/70' : 'hover:bg-slate-50'
                                    }`}
                                >
                                    <td className="px-4 py-3 font-semibold text-slate-900">
                                        <label className="flex cursor-pointer items-center gap-2.5">
                                            <input
                                                type="radio"
                                                name="registration_type"
                                                checked={selected}
                                                onChange={() =>
                                                    setData('registration_type', type.key)
                                                }
                                                className="h-4 w-4 border-slate-300 text-[#5b2d86] focus:ring-[#5b2d86]"
                                            />
                                            <span>{type.label}</span>
                                        </label>
                                    </td>
                                    {phases.map((phase) => {
                                        const isSelectedCell =
                                            selected && data.pricing_phase === phase.key;
                                        return (
                                            <td
                                                key={phase.key}
                                                className={`px-3 py-3 text-center font-semibold ${
                                                    isSelectedCell
                                                        ? 'bg-amber-100/90 font-extrabold text-[#1c1548]'
                                                        : data.pricing_phase === phase.key
                                                          ? 'bg-amber-50/40 text-slate-900'
                                                          : 'text-slate-700'
                                                }`}
                                            >
                                                {formatInr(type.prices[phase.key])}
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <InputError message={errors.registration_type} />

            <p className="text-xs text-slate-600">
                <span className="font-bold text-amber-600">◆</span> Rotarian + Spouse applies to a
                Rotarian with a non-Rotarian spouse, or a couple who are both Rotarians.
            </p>

            {/* Charge Breakdown */}
            <div className="rounded-2xl border border-[#1c1548]/15 bg-[#1c1548]/[0.03] p-4">
                <div className="flex items-center justify-between text-xs text-slate-700">
                    <span>
                        Selected Category:{' '}
                        <strong className="text-[#1c1548]">{selectedTypeObj?.label}</strong>
                    </span>
                    <span className="font-bold text-[#1c1548]">{formatInr(primaryFee)}</span>
                </div>

                {childrenBreakdown.length > 0 && (
                    <div className="mt-2 space-y-1 border-t border-slate-200/80 pt-2">
                        {childrenBreakdown.map((c, idx) => (
                            <div
                                key={idx}
                                className="flex items-center justify-between text-xs text-slate-600"
                            >
                                <span>
                                    Child: {c.name} ({c.category})
                                </span>
                                <span className="font-semibold text-slate-800">
                                    {formatInr(c.fee)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-2.5 flex items-center justify-between border-t border-slate-200 pt-2.5 text-sm font-extrabold text-[#1c1548]">
                    <span>Total Registration Charges</span>
                    <span>{formatInrAmount(totalRegistrationCharge)}</span>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                    type="button"
                    onClick={() => onGoToStep(2)}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                    ← Back
                </button>
                <button
                    type="submit"
                    disabled={processing}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#5b2d86] to-[#1c1548] px-6 text-sm font-semibold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                >
                    {processing ? 'Saving...' : 'Save & Continue to Select Hotel →'}
                </button>
            </div>
        </form>
    );
}

function StepSelectHotel({ registration, cloud9, onGoToStep }) {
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

export default function RegistrationIndex({
    registration,
    cloud9,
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
        <>
            <Head title="Conference Registration · Cloud 9" />

            <DelegateHubLayout
                active="registration"
                title="Cloud 9 Registration"
                subtitle="Rotary District Conference 2028 · 7–9 Jan 2028 · Birla Auditorium, Jaipur"
                registrationStep={Math.min(4, registration.current_step)}
                isConfirmed={registration.status !== 'draft'}
                headerActions={
                    <span className="rounded-full border border-[#f2bd48]/40 bg-[#f2bd48]/15 px-3.5 py-1.5 text-xs font-bold text-[#f2bd48]">
                        Total: {formatInrAmount(registration.total_amount)}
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
                            {/* 4-Step Sidebar */}
                            <div className="lg:col-span-3">
                                <div
                                    className={`grid grid-cols-2 gap-2 rounded-[20px] border p-3 backdrop-blur-xl sm:grid-cols-4 lg:grid-cols-1 ${
                                        isLight
                                            ? 'border-slate-200/90 bg-white/80 shadow-[0_8px_32px_rgba(15,23,42,0.06)]'
                                            : 'border-white/15 bg-white/[0.075] shadow-[0_8px_32px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.16)]'
                                    }`}
                                >
                                    {STEPS.map((step) => {
                                        const unlocked = step.id <= registration.current_step;
                                        const active = step.id === activeStep;
                                        const completed =
                                            step.id < registration.current_step ||
                                            (step.id === 4 &&
                                                registration.current_step >= 4 &&
                                                registration.registration_type !== null);

                                        return (
                                            <button
                                                key={step.id}
                                                type="button"
                                                disabled={!unlocked}
                                                onClick={() => goToStep(step.id)}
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
                                                    {completed && !active ? '✓' : step.id}
                                                </span>
                                                <span className="truncate">{step.title}</span>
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
                                    <StepPersonalDetails registration={registration} user={user} />
                                )}
                                {activeStep === 2 && (
                                    <StepAccompanying
                                        registration={registration}
                                        user={user}
                                        onGoToStep={goToStep}
                                    />
                                )}
                                {activeStep === 3 && (
                                    <StepPricing
                                        registration={registration}
                                        cloud9={cloud9}
                                        onGoToStep={goToStep}
                                    />
                                )}
                                {activeStep === 4 && (
                                    <StepSelectHotel
                                        registration={registration}
                                        cloud9={cloud9}
                                        onGoToStep={goToStep}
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
