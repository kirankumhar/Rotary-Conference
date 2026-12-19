import { useEffect, useState } from 'react';

export const REGULAR_CLUBS = [
    'RC OF AMRAPALI MUZAFFARPUR',
    'RC OF ARA',
    'RC OF ARA CENTRAL DIGITAL',
    'RC OF AURANGABAD',
    'RC OF BEGUSARAI',
    'RC OF BETTIAH CENTRAL',
    'RC OF BETTIAH TOWN',
    'RC OF BHAGALPUR',
    'RC OF BHURKUNDA',
    'RC OF BIHARSHARIF',
    'RC OF BODHGAYA',
    'RC OF BODHGAYA REGENCY',
    'RC OF BOKARO MIDTOWN COUPLES',
    'RC OF BOKARO STEEL CITY',
    'RC OF BUXAR',
    'RC OF CHAIBASA',
    'RC OF CHAKIA',
    'RC OF CHANAKYA',
    'RC OF CHANAKYA PRIDE',
    'RC OF CHAPRA',
    'RC OF CHAS',
    'RC OF DALTONGANJ',
    'RC OF DAMODAR VALLEY',
    'RC OF DARBANGHA CITY',
    'RC OF DARBHANGA',
    'RC OF DARBHANGA MIDTOWN',
    'RC OF DARBHANGA VIDYAPATI',
    'RC OF DEOGHAR',
    'RC OF DHANBAD',
    'RC OF DHANBAD CENTRAL',
    'RC OF DHANBAD MIDTOWN',
    'RC OF DHANBAD NORTH',
    'RC OF DHANBAD SOUTH',
    'RC OF GARDANIBAGH PATNA',
    'RC OF GARHWA UDAY',
    'RC OF GAYA',
    'RC OF GAYA CITY',
    'RC OF GAYA YUVA',
    'RC OF GIRIDIH',
    'RC OF GIRIDIH COUPLE',
    'RC OF GIRIDIH GREATER',
    'RC OF GIRIDIH NEXGEN',
    'RC OF GIRIDIH VIBRANT',
    'RC OF GOPALGANJ',
    'RC OF GUMLA CITY',
    'RC OF HAJIPUR',
    'RC OF HAZARIBAGH JAGRITI',
    'RC OF JAMSHEDPUR',
    'RC OF JAMSHEDPUR DALMA',
    'RC OF JAMSHEDPUR EAST',
    'RC OF JAMSHEDPUR FEMINA',
    'RC OF JAMSHEDPUR GREEN',
    'RC OF JAMSHEDPUR MIDTOWN',
    'RC OF JAMSHEDPUR NEXTGEN',
    'RC OF JAMSHEDPUR STEEL CITY',
    'RC OF JAMSHEDPUR WEST',
    'RC OF KODERMA',
    'RC OF LAKHISARAI',
    'RC OF LICHHAVI MUZAFFARPUR',
    'RC OF MADHEPURA',
    'RC OF MADHUBANI MILLENNIUM',
    'RC OF MADHUPUR',
    'RC OF MAGADH GAYA',
    'RC OF MANPUR',
    'RC OF MITHILA',
    'RC OF MOTIHARI',
    'RC OF MOTIHARI LAKETOWN',
    'RC OF MUNGER CITY',
    'RC OF MUZAFFARPUR',
    'RC OF MUZAFFARPUR ANJUMAN',
    'RC OF MUZAFFARPUR CITY',
    'RC OF MUZAFFARPUR GALAXY',
    'RC OF MUZAFFARPUR YUGAL',
    'RC OF NALANDA',
    'RC OF NARAYANA JAMUHAR',
    'RC OF NARKATIAGANJ',
    'RC OF NAWADA',
    'RC OF NAWADA RAJSHRI',
    'RC OF PATALIPUTRA',
    'RC OF PATALIPUTRA NEXTGEN',
    'RC OF PATNA',
    'RC OF PATNA ADVIKA',
    'RC OF PATNA AIRPORT',
    'RC OF PATNA ARYANS',
    'RC OF PATNA CITY',
    'RC OF PATNA CITY SAMRAT',
    'RC OF PATNA HARMONY',
    'RC OF PATNA KANKARBAGH',
    'RC OF PATNA MAHANAGAR',
    'RC OF PATNA MAURYA',
    'RC OF PATNA MIDTOWN',
    'RC OF PATNA MILLENNIUM',
    'RC OF PATNA NETRAVA',
    'RC OF PATNA SHAKTI',
    'RC OF PATNA SOUTH',
    'RC OF PATNA WEST',
    'RC OF PURNEA',
    'RC OF RAJDHANWAR',
    'RC OF RAJGIR',
    'RC OF RAMGARH',
    'RC OF RAMGARH CENTRAL',
    'RC OF RAMGARH CITY',
    'RC OF RANCHI',
    'RC OF RANCHI DOWNTOWN',
    'RC OF RANCHI MIDTOWN',
    'RC OF RANCHI NEXGEN',
    'RC OF RANCHI NORTH',
    'RC OF RANCHI SOUTH',
    'RC OF RANCHI WEST',
    'RC OF SAMASTIPUR CITY',
    'RC OF SANKALP SIWAN',
    'RC OF SARAN',
    'RC OF SASARAM',
    'RC OF SHEIKPURA CENTRAL',
    'RC OF SITAMARHI',
    'RC OF SIWAN DESHRATNA',
    'RC OF SUPAUL',
    'RC OF TATHAGAT BIHARSHARIF',
    'RC OF TIRHUT',
    'RC OF UREVELA',
    'RC OF VASUNDHARA PATNA',
    'RC OF VIKRAMSHILA',
    'RC OF VIKRAMSHILA PINK',
];

export const SATELLITE_CLUBS = [
    'RC OF HAZARIBAGH TOWN HURHURU - SATELLITE',
    'RC OF JAMSHEPDUR BIRDERS - SATELLITE',
    'RC OF JAMSHEDPUR STEEL CITY SARAIKELA - SATELLITE',
    'RC OF KODERMA DOMCHANCH - SATELLITE',
    'RC OF MOTIHARI LAKETOWN - R.R.BORDER - SATELLITE',
    'RC OF MUZZARFFARPUR VIJAYA - SATELLITE',
    'RC OF PATNA MELLINIUM HAJIPUR - SATELLITE',
    'RC OF PURNEA KATIHAR - SATELLITE',
    'RC OF UPTOWN RANCHI - SATELLITE',
];

const ALL_CLUBS = [...REGULAR_CLUBS, ...SATELLITE_CLUBS];

export default function ClubSelect({
    id,
    value = '',
    onChange,
    ariaRequired = false,
    ariaDescribedBy,
}) {
    const isPreset = ALL_CLUBS.includes(value);
    const [otherSelected, setOtherSelected] = useState(
        Boolean(value && !isPreset),
    );

    useEffect(() => {
        if (value && ALL_CLUBS.includes(value)) {
            setOtherSelected(false);
        } else if (value && !ALL_CLUBS.includes(value)) {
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
                <option value="">Select Rotary Club</option>
                <option value="__header_regular__" disabled>
                    — Regular Clubs —
                </option>
                {REGULAR_CLUBS.map((club) => (
                    <option key={club} value={club}>
                        {club}
                    </option>
                ))}
                <option value="__header_satellite__" disabled>
                    — Satellite Clubs —
                </option>
                {SATELLITE_CLUBS.map((club) => (
                    <option key={club} value={club}>
                        {club}
                    </option>
                ))}
                <option value="Other">Other (Specify)</option>
            </select>

            {otherSelected && (
                <input
                    type="text"
                    maxLength={100}
                    aria-required={ariaRequired ? 'true' : undefined}
                    aria-describedby={ariaDescribedBy}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Enter Rotary Club name"
                    className={inputClass}
                />
            )}
        </div>
    );
}
