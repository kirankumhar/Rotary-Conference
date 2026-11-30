# System Architecture

## 1. Tech Stack
- **Backend**: PHP 8.2+, Laravel 12
- **Frontend**: React 18+, Inertia.js (`@inertiajs/react`), Tailwind CSS v3/v4, Vite
- **Routing Bridge**: Tightenco Ziggy (`route()` helper in React)
- **Database**: MySQL (`rotary_conference_db` in `.env`; SQLite in-memory/configured for automated tests)
- **Testing**: PHPUnit 11

---

## 2. Request Lifecycle (Laravel + Inertia + React)
1. Browser requests a route (e.g., `GET /admin/login`).
2. Laravel matches the route in `routes/web.php` or `routes/auth.php` and runs middleware (`web`, `guest:admin`, `auth:admin`, etc.).
3. Controller returns `Inertia::render('Admin/Login', $props)`.
4. `HandleInertiaRequests` middleware attaches shared props (`auth.user`, `auth.admin`, flash/errors).
5. Inertia renders the corresponding React page under `resources/js/Pages/`.
6. Form submissions use Inertia's `useForm()` hook, which sends XHR requests to Laravel POST/PATCH/DELETE routes and automatically maps validation errors and redirects back into React state.

---

## 3. Multi-Auth Architecture
The application uses **two independent session guards** configured in `config/auth.php`:

| Guard | Provider | Model | Table | Purpose |
| --- | --- | --- | --- | --- |
| `web` (default) | `users` | `App\Models\User` | `users` | Conference attendees |
| `admin` | `admin_users` | `App\Models\AdminUser` | `admin_users` | Conference administrators |

### Redirect Rules (`bootstrap/app.php`)
- Unauthenticated requests to `/admin` or `/admin/*` redirect to `route('admin.login')`.
- Authenticated admins visiting `guest:admin` routes redirect to `route('admin.dashboard')`.
- Standard user routes follow default `login` and `dashboard` redirects.

---

## 4. Directory Structure (Key Paths)
- `app/Http/Controllers/Admin/` — Admin-specific controllers (`AuthController`, etc.)
- `app/Http/Controllers/Auth/` — Breeze user authentication controllers
- `app/Http/Middleware/HandleInertiaRequests.php` — Shared Inertia props (`auth.user`, `auth.admin`)
- `app/Models/` — Eloquent models (`User`, `AdminUser`)
- `resources/js/Pages/Admin/` — Admin React pages (`Login.jsx`, `Dashboard.jsx`)
- `resources/js/Pages/Auth/` — User auth React pages
- `resources/js/Components/` — Shared UI components (`InputError`, `PrimaryButton`, etc.)
- `routes/web.php` — Main web routes and `/admin` route group
- `tests/Feature/` — Feature test suites (`AdminAuthTest.php`, `Auth/*`)
