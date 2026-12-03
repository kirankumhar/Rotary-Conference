# Database Design

## 1. Current Tables

### `users` (Default Breeze + `country`, `status`, `softDeletes`)
Stores conference attendee accounts.
- `id` (PK, bigint unsigned)
- `name` (string)
- `country` (string, nullable)
- `status` (string, default `'active'`, indexed — e.g. `active`, `inactive`, `suspended`)
- `email` (string, unique)
- `email_verified_at` (timestamp, nullable)
- `password` (string, hashed)
- `remember_token` (string, nullable)
- `created_at`, `updated_at`, `deleted_at` (timestamps + soft deletes)

### `otp_verifications`
Stores short-lived hashed OTP codes for registration and login verification.
- `id` (PK)
- `email` (string, indexed)
- `otp_hash` (string)
- `expires_at` (timestamp)
- `verified_at` (timestamp, nullable)
- `attempts` (unsignedTinyInteger, default `0`)
- `created_at`, `updated_at`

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

### `countries`
Master list of countries used across registration, profile, and delegate forms.
- `id` (PK)
- `name` (string, unique)
- `iso_code` (string(3), unique)
- `dial_code` (string(10))
- `currency` (string(10), default `'USD'`)
- `is_active` (boolean, default `true`, indexed)
- `sort_order` (unsignedSmallInteger, default `100`)
- `created_at`, `updated_at` (timestamps)

*Seeded via `Database\Seeders\CountrySeeder`.*

### Framework Support Tables
- `password_reset_tokens` — User password reset tokens
- `sessions` — Database-backed user/admin sessions (`SESSION_DRIVER=database`)
- `cache`, `cache_locks` — Application cache
- `jobs`, `job_batches`, `failed_jobs` — Queue processing

---

## 2. Planned Tables (Post-Login 6-Step Registration)

### `registrations` (Planned)
Stores the attendee's 6-step conference registration progress, personal info, consents, and fee/payment state.
- `id` (PK)
- `user_id` (FK -> `users.id`, unique, cascade on delete)
- `registration_code` (string, unique, nullable — generated on confirmation)
- `current_step` (unsignedTinyInteger, default `1` — tracks steps 1..6)
- **Step 1 — Personal Info:**
  - `address_line` (string), `city` (string), `state` (string), `postal_code` (string), `country` (string)
  - `call_name` (string — badge/preferred name)
  - `phone` (string, nullable)
  - `emergency_contact_name` (string), `emergency_contact_phone` (string)
  - `classification` (string — Current or Former Classification)
  - `dietary_restriction` (string, nullable)
  - `special_needs` (text, nullable)
  - `volunteer_sergeant_at_arms` (boolean, default `false`)
  - `opt_out_personal_info_sharing` (boolean, default `false`)
- **Step 4 — Summary & Policy Consent:**
  - `accepted_policies_at` (timestamp, nullable — Data Sharing, Photography Release, Code of Conduct, Cancellation Policy)
- **Step 5 & 6 — Pricing, Payment & Status:**
  - `currency` (string, default `'USD'`)
  - `base_fee` (decimal 10,2)
  - `total_amount` (decimal 10,2)
  - `payment_option` (enum/string: `pay_now`, `pay_later`, nullable)
  - `payment_status` (enum/string: `unpaid`, `pending`, `paid`, `failed`)
  - `status` (enum/string: `draft`, `submitted`, `confirmed`, `cancelled`)
- `confirmed_at` (timestamp, nullable)
- `created_at`, `updated_at`

### `registration_guests` (Planned)
Stores guests added in **Step 2 (Guests)**.
- `id` (PK)
- `registration_id` (FK -> `registrations.id`, cascade on delete)
- `full_name` (string)
- `call_name` (string, nullable)
- `email` (string, nullable)
- `relationship` (string, nullable)
- `is_adult` (boolean, default `true` — 18+ requirement)
- `dietary_restriction` (string, nullable)
- `special_needs` (text, nullable)
- `fee` (decimal 10,2, default `0`)
- `created_at`, `updated_at`

### `conference_sessions` (Planned)
Master table of optional/ticketed conference sessions shown in **Step 3 (Sessions)**.
- `id` (PK)
- `title` (string)
- `description` (text, nullable)
- `starts_at` (date/datetime), `ends_at` (date/datetime)
- `price` (decimal 10,2)
- `currency` (string, default `'USD'`)
- `capacity` (unsignedInteger, nullable)
- `is_active` (boolean, default `true`)
- `created_at`, `updated_at`

### `registration_sessions` (Planned)
Pivot table linking selected sessions in **Step 3** to a registration.
- `id` (PK)
- `registration_id` (FK -> `registrations.id`, cascade on delete)
- `conference_session_id` (FK -> `conference_sessions.id`, cascade on delete)
- `price_at_booking` (decimal 10,2)
- `created_at`, `updated_at`

### `payments` (Planned)
Tracks payment attempts and receipts for **Step 5 (Make Payment)**.
- `id` (PK)
- `registration_id` (FK -> `registrations.id`, cascade on delete)
- `currency` (string)
- `amount` (decimal 10,2)
- `method` (string — e.g., `card`, `pay_later`)
- `gateway_reference` (string, nullable)
- `status` (string: `pending`, `paid`, `failed`, `refunded`)
- `paid_at` (timestamp, nullable)
- `created_at`, `updated_at`

---

## 3. Conventions
- Use Laravel migrations for all schema changes; never modify tables manually in production.
- Add foreign key constraints and indexes on lookup columns (`user_id`, `email`, `status`).
- Keep seeders idempotent (`firstOrCreate` / `updateOrCreate`).
