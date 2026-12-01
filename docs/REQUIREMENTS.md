# Project Requirements — Rotary Conference Portal

## 1. Overview
The **Rotary Conference** web application is a conference registration and administration portal built with Laravel 12, Inertia.js, and React. It supports two distinct audiences:
- **Admins**: Conference organizers who manage and review attendee registrations.
- **Users (Attendees)**: Conference participants who register, verify via OTP, log in, and submit their conference registration details.

---

## 2. Functional Requirements

### 2.1 Admin Module
| ID | Requirement | Status |
| --- | --- | --- |
| ADM-01 | Admin login page (`/admin/login`) using dedicated `admin_users` authentication | Implemented |
| ADM-02 | Admin logout (`POST /admin/logout`) with session invalidation | Implemented |
| ADM-03 | Protected Admin Dashboard (`/admin/dashboard`) with summary metrics (total registrations, verified vs. pending OTP, etc.) | In Progress (Scaffolded) |
| ADM-04 | Admin registration list with search, filtering, and pagination | Planned |
| ADM-05 | Admin registration detail view showing full attendee & conference info | Planned |

### 2.2 User / Attendee Module
Two-phase onboarding:
1. **Phase 1 (Public `/` & `/login`):** Basic signup with Country, Full Name, Email + Inline OTP, Password, and Captcha; plus Email OTP or Password login.
2. **Phase 2 (Post-Login Multi-Step Registration):** 6-step conference registration wizard accessible after user login.

| ID | Requirement | Status |
| --- | --- | --- |
| USR-01 | Basic registration on `/` (Country, Full Name, Email, Inline OTP, Password, Captcha) | Implemented |
| USR-02 | Email OTP verification for registration and login | Implemented |
| USR-03 | User login (`/login` with Email → OTP, plus Password option) | Implemented |
| USR-04 | **Step 1 — Personal Info:** Address, Call name, Email, Phone (Optional), Emergency Contact (Name & Phone), Current/Former Classification, Dietary restriction, Special needs, Volunteer Sergeant-at-Arms & Privacy opt-out checkboxes | Planned |
| USR-05 | **Step 2 — Guests:** Add/remove guests (18+ online registration; Parent Consent note for age 18 and under) | Planned |
| USR-06 | **Step 3 — Sessions:** Optional ticketed sessions list with dates, prices, capacity/sold-out status, and multi-select | Planned |
| USR-07 | **Step 4 — Summary:** Itemized fee breakdown (Registration + Guests + Sessions), Subtotal, Total Due, and mandatory Policy/Cancellation agreement checkbox | Planned |
| USR-08 | **Step 5 — Make Payment:** Currency selector, `Pay now` (card/gateway) or `Pay Later` (with warning modal for ticketed sessions & late-fee rules) | Planned |
| USR-09 | **Step 6 — Confirmation:** Final registration confirmation ID, summary/receipt, and downloadable attendee pass | Planned |

---

## 3. Non-Functional Requirements
- **Authentication Isolation**: Admin and User accounts are stored in separate tables (`admin_users` vs. `users`) with separate session guards (`admin` vs. `web`).
- **Responsive UI**: All pages must work cleanly on desktop and mobile viewports using Tailwind CSS.
- **Automated Testing**: Core auth and registration flows must be covered by PHPUnit feature tests.
- **Performance**: Production frontend assets are compiled and bundled via Vite.
