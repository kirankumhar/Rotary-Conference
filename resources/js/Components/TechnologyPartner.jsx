export default function TechnologyPartner({
    variant = 'dark',
    className = '',
}) {
    const isLight = variant === 'light';

    return (
        <div
            className={`inline-flex flex-wrap items-center justify-center gap-2 ${className}`}
        >
            <span
                className={`text-[11px] font-medium ${
                    isLight ? 'text-slate-500' : 'text-white/65'
                }`}
            >
                Technology Partner
            </span>
            <a
                href="https://www.computered.in/"
                target="_blank"
                rel="noopener noreferrer"
                title="COMPUTER Ed"
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                    isLight
                        ? 'border-slate-200 bg-white/80 text-slate-700 shadow-sm hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-900'
                        : 'border-white/15 bg-white/[0.08] text-white/90 backdrop-blur-md hover:border-white/30 hover:bg-white/[0.16] hover:text-white'
                }`}
            >
                <img
                    src="/images/ced.png"
                    alt="ComputerEd"
                    className="h-4 w-auto object-contain"
                />
                <span>COMPUTER Ed.</span>
                <svg
                    className="h-3 w-3 opacity-70"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
            </a>
        </div>
    );
}
