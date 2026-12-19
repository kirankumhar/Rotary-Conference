import { useEffect, useMemo, useRef, useState } from 'react';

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
    isLight = true,
}) {
    const isPreset = ALL_CLUBS.includes(value);
    const [otherSelected, setOtherSelected] = useState(
        Boolean(value && !isPreset),
    );
    const [query, setQuery] = useState(isPreset ? value : '');
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const wrapperRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (value && ALL_CLUBS.includes(value)) {
            setOtherSelected(false);
            setQuery(value);
        } else if (value && !ALL_CLUBS.includes(value)) {
            setOtherSelected(true);
            setQuery('Other');
        } else if (!value && !otherSelected) {
            setQuery('');
        }
    }, [value]);

    useEffect(() => {
        if (!open) return;

        const handleOutside = (event) => {
            if (
                wrapperRef.current &&
                !wrapperRef.current.contains(event.target)
            ) {
                setOpen(false);
                setActiveIndex(-1);
                // Revert input text if user didn't pick a club
                if (otherSelected) {
                    setQuery('Other');
                } else {
                    setQuery(isPreset ? value : '');
                }
            }
        };

        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('touchstart', handleOutside);

        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('touchstart', handleOutside);
        };
    }, [open, otherSelected, isPreset, value]);

    const normalizedQuery =
        open && query && query !== value && query !== 'Other'
            ? query.trim().toLowerCase()
            : '';

    const filteredRegular = useMemo(
        () =>
            normalizedQuery
                ? REGULAR_CLUBS.filter((club) =>
                      club.toLowerCase().includes(normalizedQuery),
                  )
                : REGULAR_CLUBS,
        [normalizedQuery],
    );

    const filteredSatellite = useMemo(
        () =>
            normalizedQuery
                ? SATELLITE_CLUBS.filter((club) =>
                      club.toLowerCase().includes(normalizedQuery),
                  )
                : SATELLITE_CLUBS,
        [normalizedQuery],
    );

    const flatOptions = useMemo(
        () => [...filteredRegular, ...filteredSatellite, '__OTHER__'],
        [filteredRegular, filteredSatellite],
    );

    const selectClub = (club) => {
        if (club === '__OTHER__') {
            setOtherSelected(true);
            setQuery('Other');
            setOpen(false);
            setActiveIndex(-1);
            if (isPreset) {
                onChange('');
            }
            return;
        }

        setOtherSelected(false);
        setQuery(club);
        setOpen(false);
        setActiveIndex(-1);
        onChange(club);
    };

    const handleClear = () => {
        setOtherSelected(false);
        setQuery('');
        setActiveIndex(-1);
        onChange('');
        setOpen(true);
        inputRef.current?.focus();
    };

    const handleKeyDown = (e) => {
        if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault();
            setOpen(true);
            setActiveIndex(0);
            return;
        }

        if (!open) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((prev) =>
                prev < flatOptions.length - 1 ? prev + 1 : 0,
            );
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((prev) =>
                prev > 0 ? prev - 1 : flatOptions.length - 1,
            );
        } else if (e.key === 'Enter' && activeIndex >= 0) {
            e.preventDefault();
            const chosen = flatOptions[activeIndex];
            if (chosen) selectClub(chosen);
        } else if (e.key === 'Escape') {
            setOpen(false);
            setActiveIndex(-1);
            if (otherSelected) {
                setQuery('Other');
            } else {
                setQuery(isPreset ? value : '');
            }
        }
    };

    const inputClass = isLight
        ? 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#5b2d86] focus:outline-none focus:ring-4 focus:ring-[#5b2d86]/10'
        : 'h-11 w-full rounded-xl border border-white/15 bg-[#15151f] px-3.5 text-sm text-white placeholder:text-white/40 focus:border-[#ec4899] focus:outline-none focus:ring-4 focus:ring-[#ec4899]/20';

    const showClear = Boolean(query || value || otherSelected);

    return (
        <div ref={wrapperRef} className="space-y-2">
            <div className="relative">
                <svg
                    className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${
                        isLight ? 'text-slate-400' : 'text-white/45'
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                </svg>

                <input
                    ref={inputRef}
                    id={id}
                    type="text"
                    role="combobox"
                    aria-expanded={open}
                    aria-autocomplete="list"
                    aria-controls={`${id}-listbox`}
                    aria-required={ariaRequired ? 'true' : undefined}
                    aria-describedby={
                        !otherSelected ? ariaDescribedBy : undefined
                    }
                    autoComplete="off"
                    value={query}
                    placeholder="Search Rotary Club..."
                    onFocus={() => setOpen(true)}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setOpen(true);
                        setActiveIndex(0);
                        if (otherSelected) {
                            setOtherSelected(false);
                        }
                        if (!e.target.value.trim()) {
                            onChange('');
                        }
                    }}
                    onKeyDown={handleKeyDown}
                    className={`h-11 w-full rounded-xl border pl-9 pr-14 text-sm focus:outline-none focus:ring-4 ${
                        isLight
                            ? 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#7c3aed] focus:ring-[#7c3aed]/15'
                            : 'border-white/15 bg-[#15151f] text-white placeholder:text-white/40 focus:border-[#ec4899] focus:ring-[#ec4899]/20'
                    }`}
                />

                <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
                    {showClear && (
                        <button
                            type="button"
                            onClick={handleClear}
                            aria-label="Clear selected club"
                            className={`flex h-5 w-5 items-center justify-center rounded-full transition ${
                                isLight
                                    ? 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                                    : 'text-white/50 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            ×
                        </button>
                    )}
                    <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => {
                            setOpen((prev) => !prev);
                            inputRef.current?.focus();
                        }}
                        aria-label="Toggle club list"
                        className={`flex h-5 w-5 items-center justify-center ${
                            isLight ? 'text-slate-400' : 'text-white/50'
                        }`}
                    >
                        <svg
                            className={`h-4 w-4 transition-transform ${
                                open ? 'rotate-180' : ''
                            }`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path
                                d="m6 9 6 6 6-6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>
                </div>

                {open && (
                    <ul
                        id={`${id}-listbox`}
                        role="listbox"
                        className={`absolute z-40 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl border p-1.5 text-sm shadow-[0_14px_38px_rgba(0,0,0,0.45)] ${
                            isLight
                                ? 'border-slate-200 bg-white text-slate-900'
                                : 'border-white/15 bg-[#12121a] text-white'
                        }`}
                    >
                        {filteredRegular.length > 0 && (
                            <>
                                <li
                                    aria-hidden="true"
                                    className="px-2.5 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400"
                                >
                                    Regular Clubs
                                </li>
                                {filteredRegular.map((club, idx) => {
                                    const isSelected =
                                        !otherSelected && value === club;
                                    const isActive = activeIndex === idx;
                                    return (
                                        <li
                                            key={club}
                                            role="option"
                                            aria-selected={isSelected}
                                            onMouseDown={(e) => {
                                                e.preventDefault();
                                                selectClub(club);
                                            }}
                                            onMouseEnter={() =>
                                                setActiveIndex(idx)
                                            }
                                            className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                                                isSelected
                                                    ? isLight
                                                        ? 'bg-fuchsia-50 font-semibold text-[#7c3aed]'
                                                        : 'bg-fuchsia-500/20 font-semibold text-[#f9a8d4]'
                                                    : isActive
                                                      ? isLight
                                                          ? 'bg-purple-50 text-slate-900'
                                                          : 'bg-white/10 text-white'
                                                      : isLight
                                                        ? 'text-slate-700 hover:bg-purple-50'
                                                        : 'text-white/85 hover:bg-white/10 hover:text-white'
                                            }`}
                                        >
                                            <span className="truncate">
                                                {club}
                                            </span>
                                            {isSelected && (
                                                <span className="ml-2 shrink-0 text-[#9333ea]">
                                                    ✓
                                                </span>
                                            )}
                                        </li>
                                    );
                                })}
                            </>
                        )}

                        {filteredSatellite.length > 0 && (
                            <>
                                <li
                                    aria-hidden="true"
                                    className="px-2.5 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400"
                                >
                                    Satellite Clubs
                                </li>
                                {filteredSatellite.map((club, idx) => {
                                    const optionIdx =
                                        filteredRegular.length + idx;
                                    const isSelected =
                                        !otherSelected && value === club;
                                    const isActive = activeIndex === optionIdx;
                                    return (
                                        <li
                                            key={club}
                                            role="option"
                                            aria-selected={isSelected}
                                            onMouseDown={(e) => {
                                                e.preventDefault();
                                                selectClub(club);
                                            }}
                                            onMouseEnter={() =>
                                                setActiveIndex(optionIdx)
                                            }
                                            className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                                                isSelected
                                                    ? isLight
                                                        ? 'bg-fuchsia-50 font-semibold text-[#7c3aed]'
                                                        : 'bg-fuchsia-500/20 font-semibold text-[#f9a8d4]'
                                                    : isActive
                                                      ? isLight
                                                          ? 'bg-purple-50 text-slate-900'
                                                          : 'bg-white/10 text-white'
                                                      : isLight
                                                        ? 'text-slate-700 hover:bg-purple-50'
                                                        : 'text-white/85 hover:bg-white/10 hover:text-white'
                                            }`}
                                        >
                                            <span className="truncate">
                                                {club}
                                            </span>
                                            {isSelected && (
                                                <span className="ml-2 shrink-0 text-[#9333ea]">
                                                    ✓
                                                </span>
                                            )}
                                        </li>
                                    );
                                })}
                            </>
                        )}

                        {filteredRegular.length === 0 &&
                            filteredSatellite.length === 0 && (
                                <li className="px-2.5 py-2.5 text-center text-xs text-slate-500">
                                    No matching clubs found
                                </li>
                            )}

                        <li
                            aria-hidden="true"
                            className={`my-1 h-px ${
                                isLight ? 'bg-slate-100' : 'bg-white/10'
                            }`}
                        />
                        <li
                            role="option"
                            aria-selected={otherSelected}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                selectClub('__OTHER__');
                            }}
                            onMouseEnter={() =>
                                setActiveIndex(flatOptions.length - 1)
                            }
                            className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                                otherSelected
                                    ? isLight
                                        ? 'bg-fuchsia-50 text-[#7c3aed]'
                                        : 'bg-fuchsia-500/20 text-[#f9a8d4]'
                                    : activeIndex === flatOptions.length - 1
                                      ? isLight
                                          ? 'bg-purple-50 text-[#7c3aed]'
                                          : 'bg-white/10 text-[#f472b6]'
                                      : isLight
                                        ? 'text-[#7c3aed] hover:bg-purple-50'
                                        : 'text-[#f472b6] hover:bg-white/10'
                            }`}
                        >
                            <span>Other (Specify custom club)</span>
                            {otherSelected && <span>✓</span>}
                        </li>
                    </ul>
                )}
            </div>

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
