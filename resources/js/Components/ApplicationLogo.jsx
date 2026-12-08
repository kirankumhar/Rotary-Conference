export default function ApplicationLogo({ className = '', ...props }) {
    return (
        <img
            src="/images/Cloud%209%20Logo.png"
            alt="Rotary Conference Logo"
            className={`object-contain ${className}`}
            {...props}
        />
    );
}
