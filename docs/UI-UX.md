# UI / UX Guidelines

## 1. Visual Direction
The Rotary Conference portal uses a **warm editorial aesthetic** balancing high-contrast dark surfaces with warm cream, peach, and amber tones:
- **Primary Dark**: `#0b0a09` (frames, primary CTA buttons, high-emphasis text)
- **Warm Surface Gradient**: `#f7efe8` → `#f4dec7` → `#f1be8a` → `#eda667`
- **Ambient Page Backdrop**: `#f9efe5` → `#efe3d5` → `#e2d1be`
- **Muted / Secondary Text**: `#5e5246`, `#6b5e51`
- **Input Surfaces**: Translucent warm glass (`bg-white/25`, `border-[#111111]/15`, focus `border-[#111111]/45 bg-white/40`)

---

## 2. Admin Login Design (`resources/js/Pages/Admin/Login.jsx`)
- **Split-Card Layout**:
  - Outer dark rounded frame (`rounded-[28px] bg-[#0b0a09] p-3`) with two inner `rounded-[20px]` panels.
  - Center 4-pointed concave star bridge connecting both panels on desktop (`md:flex`), housing interactive slide indicator dots.
- **Left Panel (Editorial Slider)**:
  - 3-slide auto-playing carousel (4.5s interval, pauses on hover) with local conference imagery (`public/images/admin-login-hero.jpg`, `admin-login-slide-2.jpg`, `admin-login-slide-3.jpg`).
  - Hover prev/next chevron controls and bottom-left glassmorphic caption badge (`backdrop-blur-md bg-black/45`).
- **Right Panel (Login Form)**:
  - Clean single-column form (`max-w-[340px]`), icon-prefixed inputs, password visibility toggle, remember-me checkbox, and full-width dark submit button with loading state (`Signing in...`).

---

## 3. UX & Accessibility Standards
- **Responsive Design**: Mobile-first layout; decorative left slider hides on small screens (`hidden md:block`) so the form remains fast and focused on mobile.
- **Feedback States**:
  - Disable submit buttons while `processing === true` to prevent double submissions.
  - Display field-level Laravel validation errors via `<InputError />` directly beneath the relevant input.
  - Provide `aria-label` attributes on icon-only buttons (e.g., password visibility toggle, slider navigation arrows, slide dots).
- **Consistent Layouts**:
  - Use `GuestLayout` or custom auth layouts for public/login pages.
  - Use a dedicated `AdminLayout` (to be extracted from `Admin/Dashboard.jsx` as admin pages grow) for all authenticated admin screens.
