import { useEffect, useState } from 'react';

export const DESIGNATION_OPTIONS = [
    'Past District Governor (PDG)',
    'District Governor (DG)',
    'District Governor Elect (DGE)',
    'District Governor Nominee (DGN)',
    'Assistant Governor (AG)',
    'Club President',
    'Club Secretary',
    'Club Treasurer',
    'Past President',
    'Club Member (Rotarian)',
    'Rotaractor',
    'Spouse / Partner',
];

export default function DesignationSelect({
    id,
    value = '',
    onChange,
    ariaRequired = false,
    ariaDescribedBy,
}) {
    const isPreset = DESIGNATION_OPTIONS.includes(value);
    const [otherSelected, setOtherSelected] = useState(
        Boolean(value && !isPreset),
    );

    useEffect(() => {
        if (value && DESIGNATION_OPTIONS.includes(value)) {
            setOtherSelected(false);
        } else if (value && !DESIGNATION_OPTIONS.includes(value)) {
            setOtherSelected(true);
        }
    }, [value]);

    const selectValue = otherSelected ? 'Other' : isPreset ? value : '';

    const handleSelectChange = (e) => {
        const next = e.target.value;
        if (next === 'Other') {
            setOtherSelected(true);
            if (isPreset) {
                onChange('');
            }
        } else {
            setOtherSelected(false);
            onChange(next);
        }
    };

    const inputClass =
        'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:ring-4 focus:ring-[#5b2d86]/10';

    return (
        <div className="space-y-2">
            <select
                id={id}
                value={selectValue}
                onChange={handleSelectChange}
                aria-required={ariaRequired ? 'true' : undefined}
                aria-describedby={!otherSelected ? ariaDescribedBy : undefined}
                className={inputClass}
            >
                <option value="">Select designation</option>
                {DESIGNATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                        {opt}
                    </option>
                ))}
                <option value="Other">Other</option>
            </select>

            {otherSelected && (
                <input
                    type="text"
                    maxLength={60}
                    aria-required={ariaRequired ? 'true' : undefined}
                    aria-describedby={ariaDescribedBy}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Specify designation"
                    className={inputClass}
                />
            )}
        </div>
    );
}
