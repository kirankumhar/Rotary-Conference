# Database Design

## 1. Current Tables

### `users` (Default Breeze)
Stores conference attendee accounts.
- `id` (PK, bigint unsigned)
- `name` (string)
- `email` (string, unique)
- `email_verified_at` (timestamp, nullable)
- `password` (string, hashed)
- `remember_token` (string, nullable)
- `created_at`, `updated_at` (timestamps)

### `admin_users`
Stores conference administrator accounts separately from attendees.
- `id` (PK, bigint unsigned)
- `name` (string)
- `email` (string, unique)
- `email_verified_at` (timestamp, nullable)
- `password` (string, hashed)
- `remember_token` (string, nullable)
- `created_at`, `updated_at` (timestamps)

*Seeded via `Database\Seeders\AdminUserSeeder`.*

### Framework Support Tables
- `password_reset_tokens` — User password reset tokens
- `sessions` — Database-backed user/admin sessions (`SESSION_DRIVER=database`)
- `cache`, `cache_locks` — Application cache
- `jobs`, `job_batches`, `failed_jobs` — Queue processing

---

## 2. Planned Tables (Upcoming Modules)

### `registrations` (Planned)
Decouples conference-specific registration data from `users` authentication so the onboarding flow (single multi-step vs. post-login completion) remains flexible.
- `id` (PK)
- `user_id` (FK -> `users.id`, cascade on delete)
- Conference details (e.g., Rotary club name, district, registration category, companion count, dietary/accommodation notes)
- `status` (e.g., `draft`, `pending_otp`, `verified`, `confirmed`)
- `created_at`, `updated_at`

### `otp_verifications` (Planned)
Stores short-lived OTP codes for registration verification.
- `id` (PK)
- `user_id` (FK -> `users.id`) or target identifier (`email` / `phone`)
- `otp_hash` (string — never store plaintext OTPs in production)
- `expires_at` (timestamp)
- `verified_at` (timestamp, nullable)
- `attempts` (unsignedTinyInteger, default `0`)
- `created_at`, `updated_at`

---

## 3. Conventions
- Use Laravel migrations for all schema changes; never modify tables manually in production.
- Add foreign key constraints and indexes on lookup columns (`user_id`, `email`, `status`).
- Keep seeders idempotent (`firstOrCreate` / `updateOrCreate`).
