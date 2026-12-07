import { usePage } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';

const FALLBACK_COUNTRIES = [
    { name: 'India', iso_code: 'IN', dial_code: '+91', currency: 'INR' },
    { name: 'United States', iso_code: 'US', dial_code: '+1', currency: 'USD' },
    { name: 'United Kingdom', iso_code: 'GB', dial_code: '+44', currency: 'GBP' },
    { name: 'Australia', iso_code: 'AU', dial_code: '+61', currency: 'AUD' },
    { name: 'Canada', iso_code: 'CA', dial_code: '+1', currency: 'CAD' },
    { name: 'Singapore', iso_code: 'SG', dial_code: '+65', currency: 'SGD' },
    { name: 'United Arab Emirates', iso_code: 'AE', dial_code: '+971', currency: 'AED' },
    { name: 'Other', iso_code: 'OTH', dial_code: '+', currency: 'USD' },
];

export default function CountrySelect({
    id = 'country',
    value = 'India',
    onChange,
    hasError = false,
    variant = 'light',
    gradientBorder = false,
}) {
    const { countries = [] } = usePage().props;
    const options = countries.length > 0 ? countries : FALLBACK_COUNTRIES;

    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const containerRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target)
            ) {
                setOpen(false);
                setQuery('');
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return options;
        return options.filter(
            (c) =>
                c.name.toLowerCase().includes(q) ||
                c.iso_code?.toLowerCase().includes(q) ||
                c.dial_code?.toLowerCase().includes(q),
        );
    }, [options, query]);

    const handleSelect = (countryName) => {
        onChange(countryName);
        setOpen(false);
        setQuery('');
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            setOpen(false);
            setQuery('');
        } else if (e.key === 'Enter' && open && filtered.length > 0) {
            e.preventDefault();
            handleSelect(filtered[0].name);
        }
    };

    const isGlass = variant === 'glass';

    return (
        <div ref={containerRef} className="relative">
            {/* Border Wrapper (Gradient only when gradientBorder=true) */}
            <div
                className={
                    gradientBorder
                        ? `animate-gradient-border rounded-xl p-[1.5px] transition-shadow duration-300 ${
                              open
                                  ? 'bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#f43f5e] shadow-[0_0_0_3px_rgba(236,72,153,0.18)]'
                                  : hasError
                                    ? 'bg-gradient-to-r from-[#f59e0b] via-[#ef4444] to-[#f59e0b]'
                                    : isGlass
                                      ? 'bg-gradient-to-r from-[#23cdb0]/70 via-[#ec4899]/70 to-[#7c3aed]/70'
                                      : 'bg-gradient-to-r from-[#7c3aed]/60 via-[#ec4899]/60 to-[#f43f5e]/60 hover:from-[#7c3aed] hover:via-[#ec4899] hover:to-[#f43f5e]'
                          }`
                        : `rounded-xl border transition ${
                              hasError
                                  ? 'border-rose-400'
                                  : isGlass
                                    ? open
                                        ? 'border-[#f2bd48] ring-4 ring-[#f2bd48]/15'
                                        : 'border-white/15'
                                    : open
                                      ? 'border-[#5b2d86] ring-4 ring-[#5b2d86]/10'
                                      : 'border-slate-200'
                          }`
                }
            >
                <div
                    onClick={() => {
                        setOpen(true);
                        setTimeout(() => inputRef.current?.focus(), 0);
                    }}
                    className={`flex h-10 cursor-pointer items-center gap-2.5 px-3 transition ${
                        gradientBorder ? 'rounded-[10.5px]' : 'rounded-[11px]'
                    } ${
                        isGlass
                            ? gradientBorder
                                ? 'bg-[#1b0d3e]/90 text-white'
                                : 'bg-white/[0.08] text-white'
                            : gradientBorder
                              ? 'bg-white text-slate-900'
                              : open
                                ? 'bg-white text-slate-900'
                                : 'bg-slate-50/70 text-slate-900'
                    }`}
                >
                    {/* Search Icon */}
                    <svg
                        className={`h-4 w-4 shrink-0 ${
                            isGlass ? 'text-white/75' : 'text-slate-500'
                        }`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <circle cx="11" cy="11" r="7" />
                        <path d="m21 21-4.3-4.3" />
                    </svg>

                    <input
                        ref={inputRef}
                        id={id}
                        type="text"
                        value={open ? query : value}
                        placeholder="Search countries..."
                        onFocus={() => setOpen(true)}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            if (!open) setOpen(true);
                        }}
                        onKeyDown={handleKeyDown}
                        className={`w-full border-0 bg-transparent p-0 text-sm focus:ring-0 ${
                            isGlass
                                ? 'text-white placeholder-white/60'
                                : 'text-slate-900 placeholder-slate-400'
                        }`}
                    />

                    {/* Chevron */}
                    <svg
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                            open ? 'rotate-180' : ''
                        } ${isGlass ? 'text-white/75' : 'text-slate-600'}`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="m6 9 6 6 6-6" />
                    </svg>
                </div>
            </div>

            {/* Dropdown Menu */}
            {open && (
                <div className="absolute left-0 right-0 z-50 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-slate-100 bg-white p-1.5 shadow-[0_20px_50px_rgba(15,23,42,0.22)]">
                    {filtered.length === 0 ? (
                        <div className="px-3 py-4 text-center text-xs text-slate-400">
                            No countries found matching &ldquo;{query}&rdquo;
                        </div>
                    ) : (
                        filtered.map((country) => {
                            const isSelected = country.name === value;
                            return (
                                <button
                                    key={country.iso_code || country.name}
                                    type="button"
                                    onClick={() => handleSelect(country.name)}
                                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition ${
                                        isSelected
                                            ? 'bg-[#eef1fe]'
                                            : 'hover:bg-slate-50'
                                    }`}
                                >
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">
                                            {country.name}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {country.dial_code} •{' '}
                                            {country.currency} (
                                            {country.iso_code?.toLowerCase()})
                                        </p>
                                    </div>
                                    {isSelected && (
                                        <span className="text-xs font-bold text-[#6c4ed9]">
                                            ✓
                                        </span>
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
}
