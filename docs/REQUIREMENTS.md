# Project Requirements — Rotary Conference Portal

## 1. Overview
The **Rotary Conference** web application is a conference registration and administration portal built with Laravel 12, Inertia.js, and React. It supports two distinct audiences:
- **Admins**: Conference organizers who manage and review attendee registrations.
- **Users (Attendees)**: Conference participants who register, verify via OTP, and submit conference registration details.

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
*(Note: Final user onboarding flow is under confirmation — supporting either direct multi-step registration or basic signup + OTP verification followed by post-login detail completion.)*

| ID | Requirement | Status |
| --- | --- | --- |
| USR-01 | User registration with basic details (or multi-step registration) | Planned |
| USR-02 | OTP verification after registration before activating/confirming registration | Planned |
| USR-03 | User login & session management (via Laravel Breeze `web` guard) | Scaffolded |
| USR-04 | Multi-step conference details form (club, district, category, companions, etc.) | Planned |
| USR-05 | Registration confirmation / attendee pass view | Planned |

---

## 3. Non-Functional Requirements
- **Authentication Isolation**: Admin and User accounts are stored in separate tables (`admin_users` vs. `users`) with separate session guards (`admin` vs. `web`).
- **Responsive UI**: All pages must work cleanly on desktop and mobile viewports using Tailwind CSS.
- **Automated Testing**: Core auth and registration flows must be covered by PHPUnit feature tests.
- **Performance**: Production frontend assets are compiled and bundled via Vite.
