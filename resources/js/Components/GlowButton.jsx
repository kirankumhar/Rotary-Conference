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

function LoadingDots() {
    return (
        <span className="inline-flex items-center gap-0.5" aria-hidden="true">
            <span
                className="animate-btn-dot h-1 w-1 rounded-full bg-current"
                style={{ animationDelay: '0ms' }}
            />
            <span
                className="animate-btn-dot h-1 w-1 rounded-full bg-current"
                style={{ animationDelay: '150ms' }}
            />
            <span
                className="animate-btn-dot h-1 w-1 rounded-full bg-current"
                style={{ animationDelay: '300ms' }}
            />
        </span>
    );
}

function stripTrailingDots(text) {
    return typeof text === 'string' ? text.replace(/\.{2,}$/, '').trimEnd() : text;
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
    const isBlocked = disabled || loading;
    const isMutedDisabled = disabled && !loading;
    const activeLabel = loadingText ? stripTrailingDots(loadingText) : children;

    if (variant === 'outline') {
        return (
            <button
                type={type}
                disabled={isBlocked}
                aria-busy={loading}
                className={`animate-gradient-border group relative inline-flex h-12 w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-[#22d3ee] via-[#ec4899] to-[#f59e0b] p-[1.5px] shadow-[0_8px_28px_rgba(236,72,153,0.32)] transition-all duration-300 ${
                    loading
                        ? 'animate-btn-glow-pulse cursor-wait'
                        : isMutedDisabled
                          ? 'cursor-not-allowed opacity-55 shadow-none'
                          : 'hover:-translate-y-0.5 hover:shadow-[0_12px_34px_rgba(34,211,238,0.45)] active:translate-y-0 active:scale-[0.98]'
                } ${className}`}
                {...props}
            >
                <span className="relative flex h-full w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-[#160b34]/95 px-6 text-sm font-semibold tracking-wide text-white backdrop-blur-xl transition group-hover:bg-[#1e1044]/95">
                    {/* Shimmer sweep */}
                    <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent ${
                            loading
                                ? 'animate-btn-shimmer'
                                : !isMutedDisabled
                                  ? 'hover-btn-shimmer -translate-x-[140%]'
                                  : 'hidden'
                        }`}
                    />
                    {loading ? (
                        <>
                            <SpinnerIcon className="relative h-4 w-4 animate-spin text-[#38bdf8]" />
                            <span className="relative inline-flex items-center gap-1">
                                <span>{activeLabel}</span>
                                <LoadingDots />
                            </span>
                        </>
                    ) : (
                        <>
                            <span className="relative">{children}</span>
                            {showIcon && (
                                <PaperPlaneIcon className="relative h-4 w-4 text-[#f472b6] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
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
            disabled={isBlocked}
            aria-busy={loading}
            className={`animate-gradient-border group relative inline-flex h-12 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[#38bdf8] via-[#6366f1] to-[#a855f7] px-6 text-sm font-semibold tracking-wide text-white shadow-[0_10px_28px_rgba(99,102,241,0.48),0_0_20px_rgba(56,189,248,0.28)] transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-[#6366f1]/35 ${
                loading
                    ? 'animate-btn-glow-pulse cursor-wait'
                    : isMutedDisabled
                      ? 'cursor-not-allowed opacity-50 shadow-none'
                      : 'hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(168,85,247,0.6),0_0_26px_rgba(56,189,248,0.42)] active:translate-y-0 active:scale-[0.98]'
            } ${className}`}
            {...props}
        >
            {/* Diagonal light shimmer sweep (hover + continuous when loading) */}
            <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent ${
                    loading
                        ? 'animate-btn-shimmer'
                        : !isMutedDisabled
                          ? 'hover-btn-shimmer -translate-x-[140%]'
                          : 'hidden'
                }`}
            />

            {/* Sliding bottom progress glow while loading */}
            {loading && (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] overflow-hidden bg-white/15"
                >
                    <span className="animate-btn-progress block h-full w-2/5 rounded-full bg-gradient-to-r from-transparent via-white/90 to-transparent" />
                </span>
            )}

            {loading ? (
                <>
                    <SpinnerIcon className="relative h-4 w-4 animate-spin text-white" />
                    <span className="relative inline-flex items-center gap-1">
                        <span>{activeLabel}</span>
                        <LoadingDots />
                    </span>
                </>
            ) : (
                <>
                    <span className="relative">{children}</span>
                    {showIcon && (
                        <PaperPlaneIcon className="relative h-4 w-4 text-white transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    )}
                </>
            )}
        </button>
    );
}
