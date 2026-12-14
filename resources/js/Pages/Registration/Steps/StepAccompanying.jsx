import InputError from '@/Components/InputError';
import { MEAL_OPTIONS, RX, ageOnCutoff, cleanText, filterLiveName, filterLivePhone, normPhone, validatePhoneField, validateTextField } from '@/Utils/cloud9Validation';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function StepAccompanying({ registration, user, isLight = true, onGoToStep }) {
    const [clientErrors, setClientErrors] = useState({});
    const guests = registration.guests || [];
    const existingSpouse = guests.find((g) => g.guest_type === 'spouse' || g.relationship === 'Spouse');
    const existingChildren = guests.filter((g) => g.guest_type === 'child' || g.relationship === 'Child');
    const existingOtherGuests = guests.filter((g) => g.guest_type === 'rotaract' || g.guest_type === 'non_rotarian');

    const { data, setData, post, processing, errors, clearErrors } = useForm({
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
        other_guests: existingOtherGuests.map((guest) => ({
            guest_type: guest.guest_type === 'rotaract' ? 'rotaract' : 'non_rotarian',
            full_name: guest.full_name || '',
            call_name: guest.call_name || '',
            club: guest.club || '',
            whatsapp: guest.whatsapp || '',
            dietary_restriction: MEAL_OPTIONS.includes(guest.dietary_restriction)
                ? guest.dietary_restriction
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

    const addOtherGuest = (guestType = 'non_rotarian') => {
        setData('other_guests', [
            ...data.other_guests,
            {
                guest_type: guestType,
                full_name: '',
                call_name: '',
                club: '',
                whatsapp: '',
                dietary_restriction: 'Veg',
            },
        ]);
    };

    const removeOtherGuest = (index) => {
        setData(
            'other_guests',
            data.other_guests.filter((_, i) => i !== index),
        );
        setClientErrors({});
    };

    const updateOtherGuest = (index, field, value) => {
        setData(
            'other_guests',
            data.other_guests.map((guest, i) => (i === index ? { ...guest, [field]: value } : guest)),
        );
    };

    const mergedErrors = { ...errors, ...clientErrors };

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

    const errorList = Array.from(
        new Set(
            Object.values(mergedErrors).filter(
                (msg) => typeof msg === 'string' && msg.trim() !== '',
            ),
        ),
    );

    return (
        <form onSubmit={submit} className="space-y-6">
            <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#e8a817]">
                    Step 2 of 4
                </div>
                <h2 className="mt-1.5 text-[22px] font-bold tracking-tight">
                    Accompanying spouse &amp; children
                </h2>
                <p className={`mt-1 text-sm ${isLight ? 'text-[#6b6f93]' : 'text-[#a4abd0]'}`}>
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
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Spouse Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    maxLength={80}
                                    aria-required="true"
                                    value={data.spouse.full_name}
                                    onChange={(e) => {
                                        setData('spouse', { ...data.spouse, full_name: filterLiveName(e.target.value) });
                                        clearFieldError('spouse.full_name');
                                    }}
                                    placeholder="Full name of spouse"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                />
                                <InputError message={mergedErrors['spouse.full_name']} className="mt-1" />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Call Name <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    maxLength={40}
                                    aria-required="true"
                                    value={data.spouse.call_name}
                                    onChange={(e) => {
                                        setData('spouse', { ...data.spouse, call_name: filterLiveName(e.target.value) });
                                        clearFieldError('spouse.call_name');
                                    }}
                                    placeholder="Name on badge"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                />
                                <InputError message={mergedErrors['spouse.call_name']} className="mt-1" />
                            </div>

                            {data.spouse.is_rotarian && (
                                <>
                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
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
                                                clearFieldError('spouse.club');
                                            }}
                                            placeholder="Rotary Club name"
                                            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                        />
                                        <InputError message={mergedErrors['spouse.club']} className="mt-1" />
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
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
                                                clearFieldError('spouse.designation_2027_28');
                                            }}
                                            placeholder="e.g. Member"
                                            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                        />
                                        <InputError message={mergedErrors['spouse.designation_2027_28']} className="mt-1" />
                                    </div>
                                </>
                            )}

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    WhatsApp <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={10}
                                    value={data.spouse.whatsapp}
                                    onChange={(e) => {
                                        setData('spouse', { ...data.spouse, whatsapp: filterLivePhone(e.target.value) });
                                        clearFieldError('spouse.whatsapp');
                                    }}
                                    placeholder="10-digit WhatsApp number"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                />
                                <InputError message={mergedErrors['spouse.whatsapp']} className="mt-1" />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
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
                                        clearFieldError('spouse.alternate_contact');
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
                            const age = ageOnCutoff(child.date_of_birth);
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
                                            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                                Child Name <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                maxLength={60}
                                                value={child.full_name}
                                                onChange={(e) => {
                                                    updateChild(idx, 'full_name', filterLiveName(e.target.value));
                                                    clearFieldError(`children.${idx}.full_name`);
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
                                            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                                Date of birth <span className="text-rose-500">*</span>
                                            </label>
                                            <input
                                                type="date"
                                                min="2000-01-01"
                                                max={new Date().toISOString().slice(0, 10)}
                                                value={child.date_of_birth}
                                                onChange={(e) => {
                                                    updateChild(idx, 'date_of_birth', e.target.value);
                                                    clearFieldError(`children.${idx}.date_of_birth`);
                                                }}
                                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10"
                                            />
                                            <InputError
                                                message={mergedErrors[`children.${idx}.date_of_birth`]}
                                                className="mt-1"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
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

            <div
                className={`rounded-2xl border p-4 ${
                    isLight
                        ? 'border-slate-200 bg-white/80'
                        : 'border-white/15 bg-white/[0.04]'
                }`}
            >
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                            Rotaract & Non-Rotarian Guests
                        </h3>
                        <p className={`mt-0.5 text-xs ${isLight ? 'text-slate-600' : 'text-white/70'}`}>
                            Add Rotaract members or Non-Rotarian guests. You can also add more guests (or your spouse) later.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => addOtherGuest('rotaract')}
                            className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                                isLight
                                    ? 'border-[#5b2d86]/30 bg-[#5b2d86]/10 text-[#5b2d86] hover:bg-[#5b2d86]/20'
                                    : 'border-[#f2bd48]/40 bg-[#f2bd48]/15 text-[#f2bd48] hover:bg-[#f2bd48]/25'
                            }`}
                        >
                            + Add Rotaract
                        </button>
                        <button
                            type="button"
                            onClick={() => addOtherGuest('non_rotarian')}
                            className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                                isLight
                                    ? 'border-[#5b2d86]/30 bg-[#5b2d86]/10 text-[#5b2d86] hover:bg-[#5b2d86]/20'
                                    : 'border-[#f2bd48]/40 bg-[#f2bd48]/15 text-[#f2bd48] hover:bg-[#f2bd48]/25'
                            }`}
                        >
                            + Add Non-Rotarian Guest
                        </button>
                    </div>
                </div>

                {data.other_guests.length > 0 && (
                    <div className="mt-4 space-y-4">
                        {data.other_guests.map((guest, idx) => (
                            <div
                                key={idx}
                                className={`rounded-xl border p-3.5 ${
                                    isLight ? 'border-slate-200 bg-slate-50/70' : 'border-white/10 bg-white/[0.03]'
                                }`}
                            >
                                <div className="mb-3 flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs font-bold ${isLight ? 'text-slate-800' : 'text-white'}`}>
                                            Guest #{idx + 1}
                                        </span>
                                        <select
                                            value={guest.guest_type}
                                            onChange={(e) => updateOtherGuest(idx, 'guest_type', e.target.value)}
                                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800"
                                        >
                                            <option value="rotaract">Rotaract Member</option>
                                            <option value="non_rotarian">Non-Rotarian Guest</option>
                                        </select>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeOtherGuest(idx)}
                                        className="text-xs font-semibold text-rose-600 hover:underline"
                                    >
                                        Remove
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold">Full Name *</label>
                                        <input
                                            type="text"
                                            maxLength={80}
                                            value={guest.full_name}
                                            onChange={(e) => updateOtherGuest(idx, 'full_name', filterLiveName(e.target.value))}
                                            placeholder="Enter full name"
                                            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
                                        />
                                        <InputError message={mergedErrors[`other_guests.${idx}.full_name`]} className="mt-1" />
                                    </div>
                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold">Call Name *</label>
                                        <input
                                            type="text"
                                            maxLength={40}
                                            value={guest.call_name}
                                            onChange={(e) => updateOtherGuest(idx, 'call_name', filterLiveName(e.target.value))}
                                            placeholder="Name as on badge"
                                            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
                                        />
                                        <InputError message={mergedErrors[`other_guests.${idx}.call_name`]} className="mt-1" />
                                    </div>
                                    {guest.guest_type === 'rotaract' && (
                                        <div>
                                            <label className="mb-1.5 block text-sm font-semibold">Rotaract Club *</label>
                                            <input
                                                type="text"
                                                maxLength={100}
                                                value={guest.club}
                                                onChange={(e) => updateOtherGuest(idx, 'club', e.target.value)}
                                                placeholder="Rotaract Club name"
                                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
                                            />
                                            <InputError message={mergedErrors[`other_guests.${idx}.club`]} className="mt-1" />
                                        </div>
                                    )}
                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold">WhatsApp *</label>
                                        <input
                                            type="tel"
                                            maxLength={10}
                                            value={guest.whatsapp}
                                            onChange={(e) => updateOtherGuest(idx, 'whatsapp', filterLivePhone(e.target.value))}
                                            placeholder="10-digit mobile"
                                            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
                                        />
                                        <InputError message={mergedErrors[`other_guests.${idx}.whatsapp`]} className="mt-1" />
                                    </div>
                                    <div>
                                        <label className="mb-1.5 block text-sm font-semibold">Meal Preference *</label>
                                        <div className="flex flex-wrap gap-2">
                                            {MEAL_OPTIONS.map((meal) => (
                                                <button
                                                    key={meal}
                                                    type="button"
                                                    onClick={() => updateOtherGuest(idx, 'dietary_restriction', meal)}
                                                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                                                        guest.dietary_restriction === meal
                                                            ? 'border-[#5b2d86] bg-[#5b2d86] text-white'
                                                            : 'border-slate-200 bg-white text-slate-700'
                                                    }`}
                                                >
                                                    {meal}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div
                className={`flex flex-wrap items-center justify-between gap-3 border-t pt-5 ${
                    isLight ? 'border-[#786ec8]/20' : 'border-white/15'
                }`}
            >
                <button
                    type="button"
                    onClick={() => onGoToStep(1)}
                    className={`inline-flex items-center justify-center rounded-xl border px-4 py-2.5 text-[13px] font-bold transition ${
                        isLight
                            ? 'border-[#786ec8]/20 bg-white/85 text-[#14163a] hover:bg-white'
                            : 'border-white/15 bg-white/[0.07] text-[#eef2ff] hover:bg-white/15'
                    }`}
                >
                    ← Back
                </button>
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