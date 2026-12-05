function PaperPlaneIcon({ className = 'h-4 w-4' }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
        >
            <path d="M21.8 2.2a1 1 0 0 0-1.05-.15l-18 8a1 1 0 0 0 .06 1.85l6.62 2.4 2.4 6.62a1 1 0 0 0 .92.66h.02a1 1 0 0 0 .92-.6l8-18a1 1 0 0 0-.89-1.78ZM10.4 13.6l-4.54-1.65 11.42-5.08-6.88 6.73Zm2.25 4.54-1.65-4.54 6.73-6.88-5.08 11.42Z" />
        </svg>
    );
}

function SpinnerIcon({ className = 'h-4 w-4 animate-spin' }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
        >
            <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
            />
            <path
                className="opacity-90"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
            />
        </svg>
    );
}

export default function GlowButton({
    children,
    loading = false,
    loadingText = null,
    disabled = false,
    variant = 'aurora',
    showIcon = true,
    className = '',
    type = 'submit',
    ...props
}) {
    if (variant === 'outline') {
        return (
            <button
                type={type}
                disabled={disabled || loading}
                className={`animate-gradient-border group relative inline-flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#22d3ee] via-[#ec4899] to-[#f59e0b] p-[1.5px] shadow-[0_8px_28px_rgba(236,72,153,0.32)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_34px_rgba(34,211,238,0.45)] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none ${className}`}
                {...props}
            >
                <span className="flex h-full w-full items-center justify-center gap-2.5 rounded-full bg-[#160b34]/95 px-6 text-sm font-semibold tracking-wide text-white backdrop-blur-xl transition group-hover:bg-[#1e1044]/95">
                    {loading ? (
                        <>
                            <SpinnerIcon className="h-4 w-4 animate-spin text-[#38bdf8]" />
                            <span>{loadingText || children}</span>
                        </>
                    ) : (
                        <>
                            <span>{children}</span>
                            {showIcon && (
                                <PaperPlaneIcon className="h-4 w-4 text-[#f472b6] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                            )}
                        </>
                    )}
                </span>
            </button>
        );
    }

    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={`animate-gradient-border group relative inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#38bdf8] via-[#6366f1] to-[#a855f7] px-6 text-sm font-semibold tracking-wide text-white shadow-[0_10px_28px_rgba(99,102,241,0.48),0_0_20px_rgba(56,189,248,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(168,85,247,0.6),0_0_26px_rgba(56,189,248,0.42)] focus:outline-none focus:ring-4 focus:ring-[#6366f1]/35 disabled:translate-y-0 disabled:cursor-not-allowed disabled:from-white/20 disabled:via-white/20 disabled:to-white/20 disabled:text-white/70 disabled:shadow-none ${className}`}
            {...props}
        >
            {loading ? (
                <>
                    <SpinnerIcon className="h-4 w-4 animate-spin text-white" />
                    <span>{loadingText || children}</span>
                </>
            ) : (
                <>
                    <span>{children}</span>
                    {showIcon && (
                        <PaperPlaneIcon className="h-4 w-4 text-white transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    )}
                </>
            )}
        </button>
    );
}
