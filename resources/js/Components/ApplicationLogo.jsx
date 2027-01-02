export default function ApplicationLogo({ className = '', ...props }) {
    return (
        <img
            src="/images/logo-new.jpeg"
            alt="Rotary Conference Logo"
            className={`object-contain ${className}`}
            {...props}
        />
    );
}
