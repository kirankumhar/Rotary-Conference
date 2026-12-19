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
    isLight = true,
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

    const inputClass = isLight
        ? 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-[#5b2d86] focus:outline-none focus:ring-4 focus:ring-[#5b2d86]/10'
        : 'h-11 w-full rounded-xl border border-white/15 bg-[#15151f] px-3.5 text-sm text-white focus:border-[#ec4899] focus:outline-none focus:ring-4 focus:ring-[#ec4899]/20';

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
                <option value="" className={isLight ? '' : 'bg-[#15151f] text-white'}>
                    Select designation
                </option>
                {DESIGNATION_OPTIONS.map((opt) => (
                    <option
                        key={opt}
                        value={opt}
                        className={isLight ? '' : 'bg-[#15151f] text-white'}
                    >
                        {opt}
                    </option>
                ))}
                <option value="Other" className={isLight ? '' : 'bg-[#15151f] text-white'}>
                    Other
                </option>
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
