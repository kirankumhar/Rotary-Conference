import InputError from '@/Components/InputError';
import OfflineEntryLayout from '@/Layouts/OfflineEntryLayout';
import { formatInrAmount } from '@/Utils/cloud9Validation';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Create({ cloud9, paymentModes = [] }) {
    const phases = cloud9?.phases || [];
    const types = cloud9?.registration_types || [];

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        whatsapp: '',
        country: 'India',
        city: '',
        state: '',
        postal_code: '',
        address_line: '',
        participant_type: 'rotarian',
        call_name: '',
        club: '',
        designation_2027_28: '',
        dietary_restriction: 'Veg',
        emergency_contact_name: '',
        emergency_contact_phone: '',
        pricing_phase: phases[0]?.key || 'goa_launch',
        registration_type: types[0]?.key || 'rotarian',
        hotel_booking_requested: false,
        hotel_booking_notes: '',
        guests: [],
        offline_payment_choice: 'pending',
        payment_mode: 'cash',
        payment_reference: '',
        offline_remarks: '',
    });

    const selectedTier = types.find((t) => t.key === data.registration_type);
    const calculatedAmount = Number(selectedTier?.prices?.[data.pricing_phase] ?? 0);

    const addGuest = () => {
        setData('guests', [
            ...data.guests,
            { full_name: '', relationship: 'Spouse', guest_type: 'spouse', dietary_restriction: 'Veg' },
        ]);
    };

    const updateGuest = (idx, field, value) => {
        const next = data.guests.map((g, i) => (i === idx ? { ...g, [field]: value } : g));
        setData('guests', next);
    };

    const removeGuest = (idx) => {
        setData('guests', data.guests.filter((_, i) => i !== idx));
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('offline-entry.store'));
    };

    const inputCls =
        'h-10 w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 text-xs font-medium text-[#251c42] focus:border-[#49328a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#49328a]/15';
    const labelCls = 'mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#6d6488]';

    return (
        <OfflineEntryLayout
            active="create"
            title="New Offline Delegate Entry"
            subtitle="Submitted entries stay Pending Approval until verified by Admin."
            headerActions={
                <Link
                    href={route('offline-entry.index')}
                    className="rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-4 py-2 text-xs font-bold text-[#49328a]"
                >
                    ← Back to My Entries
                </Link>
            }
        >
            <Head title="New Offline Entry" />

            <form onSubmit={submit} className="space-y-5">
                {/* 1. Delegate Details */}
                <section className="rounded-2xl border border-[#ebe6f7] bg-white p-5 shadow-sm">
                    <h2 className="text-sm font-extrabold text-[#251c42]">1. Delegate Details</h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <label className={labelCls}>Full Name *</label>
                            <input type="text" className={inputCls} value={data.name} onChange={(e) => setData('name', e.target.value)} />
                            <InputError message={errors.name} className="mt-1" />
                        </div>
                        <div>
                            <label className={labelCls}>Email Address *</label>
                            <input type="email" className={inputCls} value={data.email} onChange={(e) => setData('email', e.target.value)} />
                            <InputError message={errors.email} className="mt-1" />
                        </div>
                        <div>
                            <label className={labelCls}>Mobile Number *</label>
                            <input type="text" className={inputCls} value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                            <InputError message={errors.phone} className="mt-1" />
                        </div>
                        <div>
                            <label className={labelCls}>WhatsApp Number</label>
                            <input type="text" className={inputCls} value={data.whatsapp} onChange={(e) => setData('whatsapp', e.target.value)} placeholder="Same as mobile if blank" />
                            <InputError message={errors.whatsapp} className="mt-1" />
                        </div>
                        <div>
                            <label className={labelCls}>Participant Type *</label>
                            <select className={inputCls} value={data.participant_type} onChange={(e) => setData('participant_type', e.target.value)}>
                                <option value="rotarian">Rotarian</option>
                                <option value="non_rotarian">Non-Rotarian Guest</option>
                            </select>
                            <InputError message={errors.participant_type} className="mt-1" />
                        </div>
                        <div>
                            <label className={labelCls}>Badge / Call Name</label>
                            <input type="text" className={inputCls} value={data.call_name} onChange={(e) => setData('call_name', e.target.value)} />
                        </div>
                        {data.participant_type === 'rotarian' && (
                            <>
                                <div>
                                    <label className={labelCls}>Rotary Club</label>
                                    <input type="text" className={inputCls} value={data.club} onChange={(e) => setData('club', e.target.value)} />
                                </div>
                                <div>
                                    <label className={labelCls}>Designation (2027-28)</label>
                                    <input type="text" className={inputCls} value={data.designation_2027_28} onChange={(e) => setData('designation_2027_28', e.target.value)} />
                                </div>
                            </>
                        )}
                        <div>
                            <label className={labelCls}>Dietary Preference</label>
                            <select className={inputCls} value={data.dietary_restriction} onChange={(e) => setData('dietary_restriction', e.target.value)}>
                                <option value="Veg">Veg</option>
                                <option value="Non-Veg">Non-Veg</option>
                                <option value="Jain">Jain</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelCls}>Country *</label>
                            <input type="text" className={inputCls} value={data.country} onChange={(e) => setData('country', e.target.value)} />
                            <InputError message={errors.country} className="mt-1" />
                        </div>
                        <div>
                            <label className={labelCls}>City</label>
                            <input type="text" className={inputCls} value={data.city} onChange={(e) => setData('city', e.target.value)} />
                        </div>
                        <div>
                            <label className={labelCls}>State</label>
                            <input type="text" className={inputCls} value={data.state} onChange={(e) => setData('state', e.target.value)} />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-3">
                            <label className={labelCls}>Address</label>
                            <input type="text" className={inputCls} value={data.address_line} onChange={(e) => setData('address_line', e.target.value)} />
                        </div>
                    </div>
                </section>

                {/* 2. Category & Pricing */}
                <section className="rounded-2xl border border-[#ebe6f7] bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-extrabold text-[#251c42]">2. Registration Category &amp; Fee</h2>
                        <span className="rounded-full bg-[#49328a] px-3.5 py-1 text-xs font-extrabold text-white">
                            Total: {formatInrAmount(calculatedAmount)}
                        </span>
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className={labelCls}>Pricing Phase *</label>
                            <select className={inputCls} value={data.pricing_phase} onChange={(e) => setData('pricing_phase', e.target.value)}>
                                {phases.map((p) => (
                                    <option key={p.key} value={p.key}>{p.label}</option>
                                ))}
                            </select>
                            <InputError message={errors.pricing_phase} className="mt-1" />
                        </div>
                        <div>
                            <label className={labelCls}>Registration Category *</label>
                            <select className={inputCls} value={data.registration_type} onChange={(e) => setData('registration_type', e.target.value)}>
                                {types.map((t) => (
                                    <option key={t.key} value={t.key}>
                                        {t.label} — {formatInrAmount(t.prices?.[data.pricing_phase] ?? 0)}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.registration_type} className="mt-1" />
                        </div>
                    </div>
                </section>

                {/* 3. Accompanying Guests */}
                <section className="rounded-2xl border border-[#ebe6f7] bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-extrabold text-[#251c42]">
                            3. Accompanying Guests ({data.guests.length})
                        </h2>
                        <button
                            type="button"
                            onClick={addGuest}
                            className="rounded-xl bg-[#f4f1fb] px-3.5 py-1.5 text-xs font-bold text-[#49328a] hover:bg-[#e8e2f8]"
                        >
                            + Add Guest
                        </button>
                    </div>
                    {data.guests.length > 0 && (
                        <div className="mt-4 space-y-3">
                            {data.guests.map((g, idx) => (
                                <div key={idx} className="grid grid-cols-1 gap-3 rounded-xl border border-[#ebe6f7] bg-[#faf8fe] p-3 sm:grid-cols-12 sm:items-end">
                                    <div className="sm:col-span-4">
                                        <label className={labelCls}>Guest Name *</label>
                                        <input type="text" className={inputCls} value={g.full_name} onChange={(e) => updateGuest(idx, 'full_name', e.target.value)} />
                                    </div>
                                    <div className="sm:col-span-3">
                                        <label className={labelCls}>Relationship</label>
                                        <input type="text" className={inputCls} value={g.relationship} onChange={(e) => updateGuest(idx, 'relationship', e.target.value)} />
                                    </div>
                                    <div className="sm:col-span-3">
                                        <label className={labelCls}>Dietary</label>
                                        <select className={inputCls} value={g.dietary_restriction} onChange={(e) => updateGuest(idx, 'dietary_restriction', e.target.value)}>
                                            <option value="Veg">Veg</option>
                                            <option value="Non-Veg">Non-Veg</option>
                                            <option value="Jain">Jain</option>
                                        </select>
                                    </div>
                                    <div className="sm:col-span-2">
                                        <button type="button" onClick={() => removeGuest(idx)} className="h-10 w-full rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700">
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* 4. Payment Details */}
                <section className="rounded-2xl border border-[#ebe6f7] bg-white p-5 shadow-sm">
                    <h2 className="text-sm font-extrabold text-[#251c42]">4. Offline Payment Status</h2>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                                data.offline_payment_choice === 'pending'
                                    ? 'border-[#49328a] bg-[#f4f1fb]'
                                    : 'border-[#e3dcf5] bg-white'
                            }`}
                        >
                            <input
                                type="radio"
                                name="offline_payment_choice"
                                value="pending"
                                checked={data.offline_payment_choice === 'pending'}
                                onChange={() => setData('offline_payment_choice', 'pending')}
                            />
                            <div>
                                <p className="text-xs font-extrabold text-[#251c42]">Pending Payment</p>
                                <p className="text-[11px] text-[#7c7399]">Payment not received yet.</p>
                            </div>
                        </label>

                        <label
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                                data.offline_payment_choice === 'paid'
                                    ? 'border-[#49328a] bg-[#f4f1fb]'
                                    : 'border-[#e3dcf5] bg-white'
                            }`}
                        >
                            <input
                                type="radio"
                                name="offline_payment_choice"
                                value="paid"
                                checked={data.offline_payment_choice === 'paid'}
                                onChange={() => setData('offline_payment_choice', 'paid')}
                            />
                            <div>
                                <p className="text-xs font-extrabold text-[#251c42]">Payment Received</p>
                                <p className="text-[11px] text-[#7c7399]">Cash / UPI / Cheque / NEFT received.</p>
                            </div>
                        </label>
                    </div>

                    {data.offline_payment_choice === 'paid' && (
                        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className={labelCls}>Payment Mode *</label>
                                <select className={inputCls} value={data.payment_mode} onChange={(e) => setData('payment_mode', e.target.value)}>
                                    {paymentModes.map((m) => (
                                        <option key={m.value} value={m.value}>{m.label}</option>
                                    ))}
                                </select>
                                <InputError message={errors.payment_mode} className="mt-1" />
                            </div>
                            <div>
                                <label className={labelCls}>Reference / UTR / Cheque No.</label>
                                <input type="text" className={inputCls} value={data.payment_reference} onChange={(e) => setData('payment_reference', e.target.value)} placeholder="Optional for Cash" />
                                <InputError message={errors.payment_reference} className="mt-1" />
                            </div>
                        </div>
                    )}

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="flex items-center gap-2.5 text-xs font-semibold text-[#3b305c]">
                            <input
                                type="checkbox"
                                checked={data.hotel_booking_requested}
                                onChange={(e) => setData('hotel_booking_requested', e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-[#49328a]"
                            />
                            Hotel booking assistance requested
                        </label>
                        {data.hotel_booking_requested && (
                            <input
                                type="text"
                                className={inputCls}
                                value={data.hotel_booking_notes}
                                onChange={(e) => setData('hotel_booking_notes', e.target.value)}
                                placeholder="Hotel preference / room notes"
                            />
                        )}
                    </div>

                    <div className="mt-4">
                        <label className={labelCls}>Remarks / Notes for Admin</label>
                        <textarea
                            rows={2}
                            value={data.offline_remarks}
                            onChange={(e) => setData('offline_remarks', e.target.value)}
                            className="w-full rounded-xl border border-[#e3dcf5] bg-[#faf8fe] px-3 py-2 text-xs text-[#251c42] focus:border-[#49328a] focus:bg-white focus:outline-none"
                            placeholder="Any offline form details or notes..."
                        />
                    </div>
                </section>

                <div className="flex items-center justify-end gap-3">
                    <Link
                        href={route('offline-entry.index')}
                        className="rounded-xl border border-[#e3dcf5] bg-white px-5 py-2.5 text-xs font-bold text-[#4c4270]"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-gradient-to-r from-[#49328a] to-[#6d4dd6] px-6 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
                    >
                        {processing ? 'Submitting...' : 'Submit for Admin Approval'}
                    </button>
                </div>
            </form>
        </OfflineEntryLayout>
    );
}
