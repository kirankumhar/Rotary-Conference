export default function ApplicationLogo({ className = '', ...props }) {
    return (
        <img
            src="/images/328-3284714_rotary-logo-rotary-rotary-club-logo.png"
            alt="Rotary Conference Logo"
            className={`object-contain ${className}`}
            {...props}
        />
    );
}
