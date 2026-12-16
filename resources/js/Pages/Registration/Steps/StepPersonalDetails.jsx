import InputError from '@/Components/InputError';
import { MEAL_OPTIONS, RX, cleanText, filterLiveName, filterLivePhone, normPhone, validatePhoneField, validateTextField } from '@/Utils/cloud9Validation';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function StepPersonalDetails({ registration, user, isLight = true }) {
    const [clientErrors, setClientErrors] = useState({});
    const { data, setData, post, processing, errors, clearErrors } = useForm({
        participant_type: registration.participant_type || 'rotarian',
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
    const labelColor = isLight ? 'text-slate-700' : 'text-white/85';

    // Remove a field's error instead of storing an empty string, otherwise the
    // error summary would render blank bullets for every touched field.
    const clearFieldError = (field) => {
        setClientErrors((prev) => {
            if (!(field in prev)) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
        clearErrors(field);
    };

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

        if (values.participant_type === 'rotarian') {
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
        }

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

    const errorList = Array.from(
        new Set(
            Object.values(mergedErrors).filter(
                (msg) => typeof msg === 'string' && msg.trim() !== '',
            ),
        ),
    );

    return (
        <form onSubmit={submit} className="space-y-5">
            <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#e8a817]">
                    Step 1 of 4
                </div>
                <h2 className="mt-1.5 text-[22px] font-bold tracking-tight">
                    Personal information
                </h2>
                <p className={`mt-1 text-sm ${isLight ? 'text-[#6b6f93]' : 'text-[#a4abd0]'}`}>
                    Tell us who is attending. Fields marked <span className="text-[#e11d48]">*</span> are required.
                </p>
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

            <div className="mb-5">
                <p id="rotarian_label" className={`mb-2.5 text-sm font-bold ${labelColor}`}>
                    Are you a Rotarian? <span className="text-rose-500">*</span>
                </p>
                <div
                    role="radiogroup"
                    aria-labelledby="rotarian_label"
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                    {[
                        {
                            value: 'rotarian',
                            title: 'Yes, I am a Rotarian',
                            desc: 'Registering as a Rotary / Rotaract member',
                        },
                        {
                            value: 'non_rotarian',
                            title: 'No, I am a Non-Rotarian Guest',
                            desc: 'Registering as a guest / non-member',
                        },
                    ].map((opt) => {
                        const selected = data.participant_type === opt.value;
                        return (
                            <label
                                key={opt.value}
                                className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                                    selected
                                        ? isLight
                                            ? 'border-[#5b2d86] bg-[#5b2d86]/[0.06] text-[#1c1548]'
                                            : 'border-[#f2bd48] bg-[#f2bd48]/10 text-white'
                                        : isLight
                                          ? 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                                          : 'border-white/15 bg-white/[0.05] text-white/80 hover:border-white/30'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="participant_type"
                                    value={opt.value}
                                    checked={selected}
                                    onChange={() => {
                                        setData('participant_type', opt.value);
                                        if (opt.value === 'non_rotarian') {
                                            clearFieldError('club');
                                            clearFieldError('designation_2027_28');
                                        }
                                    }}
                                    className={`mt-0.5 h-4 w-4 shrink-0 cursor-pointer ${
                                        isLight
                                            ? 'accent-[#5b2d86] focus:ring-[#5b2d86]'
                                            : 'accent-[#f2bd48] focus:ring-[#f2bd48]'
                                    }`}
                                />
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-bold leading-snug">
                                        {opt.title}
                                    </span>
                                    <span className="mt-0.5 block text-xs opacity-75">
                                        {opt.desc}
                                    </span>
                                </span>
                            </label>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="full_name"
                        className={`mb-1.5 block text-sm font-semibold ${labelColor}`}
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
                            clearFieldError('full_name');
                        }}
                        placeholder="Enter full name"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="full_name_err" message={mergedErrors.full_name} className="mt-1" />
                </div>

                <div>
                    <label
                        htmlFor="call_name"
                        className={`mb-1.5 block text-sm font-semibold ${labelColor}`}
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
                            clearFieldError('call_name');
                        }}
                        placeholder="Name as on badge"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="call_name_err" message={mergedErrors.call_name} className="mt-1" />
                </div>

                {data.participant_type === 'rotarian' && (
                    <>
                        <div>
                            <label
                                htmlFor="club"
                                className={`mb-1.5 block text-sm font-semibold ${labelColor}`}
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
                                    clearFieldError('club');
                                }}
                                placeholder="Rotary Club name"
                                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                            />
                            <InputError id="club_err" message={mergedErrors.club} className="mt-1" />
                        </div>

                        <div>
                            <label
                                htmlFor="designation_2027_28"
                                className={`mb-1.5 block text-sm font-semibold ${labelColor}`}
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
                                    clearFieldError('designation_2027_28');
                                }}
                                placeholder="e.g. President, Secretary, Member"
                                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                            />
                            <InputError id="designation_err" message={mergedErrors.designation_2027_28} className="mt-1" />
                        </div>
                    </>
                )}

                <div>
                    <label
                        htmlFor="whatsapp"
                        className={`mb-1.5 block text-sm font-semibold ${labelColor}`}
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
                            clearFieldError('whatsapp');
                        }}
                        placeholder="10-digit mobile number"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="whatsapp_err" message={mergedErrors.whatsapp} className="mt-1" />
                </div>

                <div>
                    <label
                        htmlFor="alternate_contact"
                        className={`mb-1.5 block text-sm font-semibold ${labelColor}`}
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
                            clearFieldError('alternate_contact');
                        }}
                        placeholder="Optional 10-digit mobile"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="alt_err" message={mergedErrors.alternate_contact} className="mt-1" />
                </div>

                <div className="sm:col-span-2">
                    <label className={`mb-1.5 block text-sm font-semibold ${labelColor}`}>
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
                        className={`mb-1.5 block text-sm font-semibold ${labelColor}`}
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
                            clearFieldError('emergency_contact_name');
                        }}
                        placeholder="Emergency contact person"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="em_name_err" message={mergedErrors.emergency_contact_name} className="mt-1" />
                </div>

                <div>
                    <label
                        htmlFor="emergency_contact_phone"
                        className={`mb-1.5 block text-sm font-semibold ${labelColor}`}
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
                            clearFieldError('emergency_contact_phone');
                        }}
                        placeholder="10-digit emergency phone"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                    />
                    <InputError id="em_phone_err" message={mergedErrors.emergency_contact_phone} className="mt-1" />
                </div>
            </div>

            <div
                className={`flex justify-end border-t pt-5 ${
                    isLight ? 'border-[#786ec8]/20' : 'border-white/15'
                }`}
            >
                <button
                    type="submit"
                    disabled={processing}
                    className={`inline-flex items-center justify-center rounded-xl px-6 py-3 text-[13px] font-bold shadow-lg transition hover:brightness-105 disabled:opacity-50 ${
                        isLight
                            ? 'bg-gradient-to-br from-[#4c46e5] to-[#7c3aed] text-white shadow-[0_8px_22px_rgba(76,70,229,0.3)]'
                            : 'bg-gradient-to-br from-[#f2bd48] to-[#2dd4bf] text-[#081230] shadow-[0_8px_22px_rgba(242,189,72,0.3)]'
                    }`}
                >
                    {processing ? 'Saving...' : 'Save & continue →'}
                </button>
            </div>
        </form>
    );
}