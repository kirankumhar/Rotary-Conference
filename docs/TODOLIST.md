1. Forget password page design and check full flow
2. login with mobile otp
3. add google login

# Cloud 9 Rotary Conference — TODO List

## Upcoming Features

### 1. Digital QR Ticket / Delegate Pass Card (`IdCard.jsx`)

- **When to build:** After NTT ATOM live payment credentials & registration testing are finalized.
- **Design reference:** Vertical ticket-style pass card with perforated notch divider:
    - **Header:** Event dates (`7–9 Jan 2028`), title (`Cloud 9 · Rotary District Conference`), and Cloud 9 logo.
    - **Category Pill:** Registration category badge (e.g. `Rotarian`, `Rotarian + Spouse`, `Rotaractor`, `Non-Rotarian Guest`).
    - **Center:** Real scannable QR code (for venue check-in & badge scanning).
    - **Delegate Info:** Role pill (`DELEGATE`), Delegate Name, and Email ID.
    - **Footer Strip (Dark):**
        - `Order ID` (`merchant_txn_id` / `gateway_txn_id`)
        - `Ticket ID` (`registration_code`)
        - `Booked By` & confirmation timestamp (`confirmed_at` in IST)
- **Integration:**
    - Upgrade `resources/js/Pages/IdCard.jsx` (`/id-card`) with this ticket card UI.
    - Optionally include a direct shareable ticket link in `RegistrationFinalSubmittedMail` (`emails/registration-final-submitted.blade.php`).

---

## Pending Configuration / Deployment

- [ ] Add live/UAT `NTT_ATOM_PASSWORD` (and production keys when received) in server `.env`.
- [ ] Run `php artisan migrate` on server (for `participant_type`, `registration_pricing_tiers` final rates, and `payments`/`payment_logs` columns).
- [ ] Run `npm run build` on server after pulling latest changes.
