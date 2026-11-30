# Rotary Conference Portal

A conference registration and administration web application built with **Laravel 12**, **Inertia.js**, **React**, and **Tailwind CSS**.

---

## Tech Stack

- **Backend:** PHP 8.2+, Laravel 12, Laravel Breeze (Multi-Auth with `web` & `admin` guards)
- **Frontend:** React, Inertia.js (`@inertiajs/react`), Tightenco Ziggy, Tailwind CSS, Vite
- **Database:** MySQL (`rotary_conference_db`)
- **Testing:** PHPUnit 11

---

## Features

### Implemented
- **Admin Multi-Auth (`admin` guard / `admin_users` table):** Isolated admin authentication separate from attendee `users`.
- **Admin Login (`/admin/login`):** Split-panel UI with an interactive 3-slide conference hero carousel, password visibility toggle, and Inertia `useForm` validation.
- **Admin Dashboard (`/admin/dashboard`):** Protected dashboard shell with authenticated admin session info and logout.
- **User Auth Scaffolding:** Laravel Breeze React/Inertia user authentication routes and views.

### Planned
- **Admin Registration Management:** Summary stats on Admin Dashboard, searchable registration list, and detailed attendee view.
- **Attendee Registration & OTP Verification:** Multi-step conference registration flow and OTP verification.

---

## Local Setup

1. **Install dependencies**
   ```bash
   composer install
   npm install
   ```

2. **Environment configuration**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
   Update database settings in `.env` (default: `DB_CONNECTION=mysql`, `DB_DATABASE=rotary_conference_db`).

3. **Run migrations and seed default admin**
   ```bash
   php artisan migrate
   php artisan db:seed --class=AdminUserSeeder
   ```

4. **Start development servers**
   ```bash
   composer run dev
   ```
   *(Or run `php artisan serve` and `npm run dev` in separate terminals.)*

---

## Admin Portal Access (Development)

- **URL:** `http://127.0.0.1:8000/admin/login`
- **Email:** `admin@rotaryconference.com`
- **Password:** `password`

> Change default credentials before deploying to staging or production.

---

## Build & Testing

- **Build production assets:**
  ```bash
  npm run build
  ```
- **Run test suite:**
  ```bash
  php artisan test
  ```

---

## Project Documentation

Detailed project documentation is available in the `docs/` directory:

- [Requirements](docs/REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database Design](docs/DATABASE.md)
- [UI / UX Guidelines](docs/UI-UX.md)
- [Security Guidelines](docs/SECURITY.md)
- [Coding Standards](docs/CODING-STANDARDS.md)
