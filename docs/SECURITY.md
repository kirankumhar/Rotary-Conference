# Security Guidelines

## 1. Authentication & Guard Isolation
- **Separate Guards**: Admin routes must always use `auth:admin` and `guest:admin` middleware. Never rely on the default `auth` middleware (`web` guard) for admin endpoints.
- **Session Hardening**:
  - Regenerate session IDs on login (`$request->session()->regenerate()`).
  - Invalidate and regenerate CSRF tokens on logout (`$request->session()->invalidate()`, `$request->session()->regenerateToken()`).
- **Password Hashing**: Both `User` and `AdminUser` use Laravel's `'password' => 'hashed'` cast (bcrypt/argon2). Never store plaintext passwords.

---

## 2. Input Validation & CSRF
- **Server-Side Validation**: Validate all incoming requests in Laravel Controllers or FormRequest classes before touching the database. Client-side validation is UX only.
- **CSRF Protection**: Inertia.js automatically includes Laravel's CSRF token on non-GET requests; keep `web` middleware active on all web routes.
- **Mass Assignment**: Always define explicit `$fillable` arrays on Eloquent models (`User`, `AdminUser`, and future models). Never use `$guarded = []` on user-facing models.

---

## 3. OTP & Registration Security (Planned)
- **Hash OTPs**: Store hashed OTPs (`Hash::make($otp)`) in the database rather than plaintext.
- **Short Expiry & Attempt Limits**: Enforce a strict expiration window (e.g., 5–10 minutes) and limit verification attempts (e.g., max 5 tries) + rate limiting (`throttle` middleware) on OTP send/verify endpoints to prevent brute-force and SMS/email flooding.

---

## 4. Secrets & Environment
- Never commit `.env` or production credentials to version control.
- Change default seeded admin credentials (`admin@rotaryconference.com` / `password`) before any staging or production deployment.
- Keep `APP_DEBUG=false` in production.
