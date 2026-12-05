export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            className={
                `animate-gradient-border group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#38bdf8] via-[#6366f1] to-[#a855f7] px-5 py-2.5 text-xs font-semibold tracking-wide text-white shadow-[0_8px_22px_rgba(99,102,241,0.38)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(168,85,247,0.5)] focus:outline-none focus:ring-4 focus:ring-[#6366f1]/30 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none ` +
                className
            }
            disabled={disabled}
        >
            <span>{children}</span>
            <svg
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
            >
                <path d="M21.8 2.2a1 1 0 0 0-1.05-.15l-18 8a1 1 0 0 0 .06 1.85l6.62 2.4 2.4 6.62a1 1 0 0 0 .92.66h.02a1 1 0 0 0 .92-.6l8-18a1 1 0 0 0-.89-1.78ZM10.4 13.6l-4.54-1.65 11.42-5.08-6.88 6.73Zm2.25 4.54-1.65-4.54 6.73-6.88-5.08 11.42Z" />
            </svg>
        </button>
    );
}
