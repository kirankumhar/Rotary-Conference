export default function ThemeToggle({ isLight, onToggle }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={!isLight}
            aria-label={isLight ? 'Switch to Dark mode' : 'Switch to Light mode'}
            title={isLight ? 'Switch to Dark mode' : 'Switch to Light mode'}
            onClick={onToggle}
            className={`relative inline-flex h-9 w-[66px] shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4c46e5] ${
                isLight
                    ? 'bg-[#eef0f5] shadow-[inset_0_2px_6px_rgba(15,23,42,0.16)]'
                    : 'bg-[#1e1f22] shadow-[inset_0_2px_6px_rgba(0,0,0,0.7)]'
            }`}
        >
            {/* Left icon: Crescent Moon + Stars (visible in Dark mode) */}
            <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-2.5 flex items-center justify-center transition-opacity duration-300 ${
                    isLight ? 'opacity-0' : 'opacity-100'
                }`}
            >
                <svg className="h-5 w-5 text-[#8d929e]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.5 5.2a7 7 0 1 0 6.3 10.1 5.6 5.6 0 0 1-6.3-10.1Z" />
                    <path d="M16.5 4.2l.45 1.15 1.15.45-1.15.45-.45 1.15-.45-1.15-1.15-.45 1.15-.45Z" />
                    <path d="M19.5 9.2l.3.7.7.3-.7.3-.3.7-.3-.7-.7-.3.7-.3Z" />
                    <path d="M8.5 4.5l.25.6.6.25-.6.25-.25.6-.25-.6-.6-.25.6-.25Z" />
                </svg>
            </span>

            {/* Right icon: Sun (visible in Light mode) */}
            <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-2 flex items-center justify-center transition-opacity duration-300 ${
                    isLight ? 'opacity-100' : 'opacity-0'
                }`}
            >
                <svg className="h-5 w-5 text-[#b8bcc8]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.2l1.2 2.2 2.4-.8-.2 2.5 2.4.7-1.4 2.1 1.6 1.9-2.2 1.1.4 2.4-2.5-.2-.8 2.3-2.1-1.4-2.1 1.4-.8-2.3-2.5.2.4-2.4-2.2-1.1 1.6-1.9-1.4-2.1 2.4-.7-.2-2.5 2.4.8L12 2.2Zm0 5.3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" />
                </svg>
            </span>

            {/* Sliding Knob */}
            <span
                className={`relative z-10 h-7 w-7 rounded-full transition-all duration-300 ease-out ${
                    isLight
                        ? 'translate-x-0 bg-white shadow-[0_2px_8px_rgba(15,23,42,0.2)]'
                        : 'translate-x-[30px] bg-[#3c3d41] shadow-[0_2px_8px_rgba(0,0,0,0.55)]'
                }`}
            />
        </button>
    );
}
