# Coding Standards

## 1. PHP & Laravel Conventions
- **Style**: Follow PSR-12 / Laravel Pint (`./vendor/bin/pint` is installed in `require-dev`).
- **Controllers**:
  - Group admin controllers under `App\Http\Controllers\Admin\`.
  - Keep controller methods focused and thin (`index`, `create`, `store`, `show`, `update`, `destroy`).
  - Use explicit return types (`Response`, `RedirectResponse`).
- **Routes**:
  - Use named routes everywhere (e.g., `admin.login`, `admin.dashboard`, `admin.logout`) so React can reference them via Ziggy's `route(...)`.
  - Group routes by middleware and prefix (`Route::prefix('admin')->name('admin.')->group(...)`).
- **Models & Migrations**:
  - Use descriptive migration filenames and always implement both `up()` and `down()`.
  - Define casts via `protected function casts(): array`.

---

## 2. React & Inertia Conventions
- **Pages vs. Components**:
  - Page components live in `resources/js/Pages/` and match the `Inertia::render('Folder/Page')` path exactly.
  - Reusable UI primitives live in `resources/js/Components/`.
  - Shared page shells live in `resources/js/Layouts/`.
- **Forms & Navigation**:
  - Always use `@inertiajs/react`'s `useForm` for form state, submission, `processing` state, and `errors`.
  - Use Inertia's `<Link>` component for internal navigation instead of raw `<a>` tags so SPA transitions work without full page reloads.
  - Use `<Head title="..." />` on every page.
- **Styling**:
  - Prefer Tailwind CSS utility classes over custom CSS files.
  - Use inline `style` only for complex gradients or dynamic values (e.g., `translateX(-${activeSlide * 100}%)`).

---

## 3. Testing & Verification Workflow
- Write PHPUnit feature tests in `tests/Feature/` for every new auth, admin, or registration flow.
- Before finishing any task:
  1. Run `npm run build` to verify Vite/React compilation succeeds cleanly.
  2. Run `php artisan test` to verify all feature and unit tests pass.
