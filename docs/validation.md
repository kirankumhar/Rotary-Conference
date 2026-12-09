# Cloud 9 Registration Form (Page 1) — Validation Spec
 
> **Agent instruction:** Whenever you build, edit, or review the Cloud 9 individual registration form (Rotary District Conference 2028, Jaipur, 7–9 Jan 2028), you MUST implement every rule in this file. Apply rules on **both** client side (JS, for UX) and server side (Laravel/PHP, for security). Server side is the source of truth; client side is never enough alone. Do not weaken, skip, or reinterpret a rule without being told to.
 
Scope: Page 1 of the PDF — Sections 1 to 4 (Personal, Spouse, Children, Registration charges & Hotel).
 
---
 
## 1. Global rules (apply to EVERY text input)
 
| # | Rule | Detail |
|---|------|--------|
| G1 | Trim | Trim leading/trailing whitespace. Collapse multiple inner spaces to one. |
| G2 | No HTML / script | Reject (do not silently strip) any value containing `<`, `>`, `</`, `javascript:`, `data:`, `vbscript:`, `on\w+=` (e.g. `onerror=`), `<script`, `&#`, `%3C`, `%3E`. Error: "Invalid characters are not allowed." |
| G3 | No SQL / code junk | Reject values containing `--`, `;`, `/*`, `*/`, backtick, `\|`, `{`, `}`, `$(`, `${`. Always use prepared statements / Eloquent anyway. |
| G4 | No control chars | Reject `\x00-\x1F`, `\x7F`. |
| G5 | No emoji | Reject anything outside the allowed charset of that field. |
| G6 | Max length | Every field has a max length (see field table). Enforce with `maxlength` attribute AND server check. |
| G7 | Required marker | Required fields show `*` and `aria-required="true"`. |
| G8 | Output escaping | Always escape on output (`{{ }}` in Blade, never `{!! !!}` for user data). |
| G9 | CSRF | Form must include `@csrf`. |
| G10 | Paste handling | Validate on `input`, `blur`, `paste`, and `submit`. Strip disallowed characters live for name fields (see below), but still validate again on submit. |
| G11 | Errors | Inline error under the field, red text, `aria-describedby` linked, focus moves to first invalid field on submit. One message per field at a time. |
| G12 | Double submit | Disable submit button after first valid click until response returns. |
 
---
 
## 2. Reusable patterns
 
```text
NAME_PATTERN        = ^[\p{L}\p{M}]+(?:[ .][\p{L}\p{M}]+)*\.?$        (letters, single spaces, dots; NO digits, NO other symbols)
ORG_PATTERN         = ^[\p{L}\p{M}0-9]+(?:[ .&\-][\p{L}\p{M}0-9]+)*$   (letters, digits, space . & -)
DESIGNATION_PATTERN = ^[\p{L}\p{M}0-9]+(?:[ .,&\-/][\p{L}\p{M}0-9]+)*$ (letters, digits, space . , & - /)
MOBILE_PATTERN      = ^[6-9][0-9]{9}$                                    (Indian 10-digit mobile, after normalisation)
EMAIL               = RFC-valid + DNS check; lowercase before save
DATE                = YYYY-MM-DD (ISO) stored; shown as DD/MM/YYYY
```
 
Notes:
- Name fields: **digits and special characters are blocked.** Only letters (any language via `\p{L}`), space, and dot (for `Dr.`, `K.`). Apostrophe and hyphen are **off by default**; enable only if the client asks (`D'Souza`, `Jean-Paul`).
- Mobile normalisation (run before validating): remove spaces, dashes, brackets; strip leading `+91`, `91` (only if length is 12) or `0` (only if length is 11). Then must match `MOBILE_PATTERN`. Store as plain 10 digits.
- Min length for names: 2 characters. Reject a name that is a single repeated character (`aaaa`) or only dots.
 
---
 
## 3. Section 1 — Personal Information
 
| Field | Name attr | Required | Rules | Max |
|-------|-----------|----------|-------|-----|
| Full Name | `full_name` | Yes | `NAME_PATTERN`, min 2 | 80 |
| Call Name | `call_name` | Yes | `NAME_PATTERN`, min 2 | 40 |
| Club | `club` | Yes | `ORG_PATTERN`, min 3 | 100 |
| Designation 2027-28 | `designation` | Yes | `DESIGNATION_PATTERN`, min 2 (e.g. President, Secretary, Member, DGN). Allow "Member" as default option. | 60 |
| WhatsApp | `whatsapp` | Yes | `MOBILE_PATTERN` after normalisation | 10 digits |
| Alternate contact | `alt_contact` | No | If filled: `MOBILE_PATTERN`. Must **not** equal `whatsapp`. | 10 digits |
| Email ID | `email` | Yes | Valid email, lowercase, no spaces, no `+` tricks blocked (allow `+`), block disposable domains if a blocklist exists | 120 |
| Meal preference | `meal` | Yes | Radio. Allowed values exactly: `veg`, `non_veg`, `jain`. Exactly one. | — |
| First district conference? | `first_conference` | Yes | Radio. Allowed: `yes`, `no`. | — |
| Emergency contact name | `emergency_name` | Yes | `NAME_PATTERN`, min 2. Should not be identical to `full_name` (case-insensitive). | 80 |
| Emergency Phone | `emergency_phone` | Yes | `MOBILE_PATTERN`. Must **not** equal the delegate's own `whatsapp` or `alt_contact`. | 10 digits |
 
Input UX hints: `whatsapp`/`alt_contact`/`emergency_phone` use `type="tel" inputmode="numeric" maxlength="10"` and block non-digit keystrokes. `email` uses `type="email" autocomplete="email"`.
 
---
 
## 4. Section 2 — Spouse Details (only if accompanying)
 
Spouse section is **conditional**. It is required if and only if the selected registration type is **Rotarian + Spouse**. For any other registration type, spouse fields must be empty (server rejects or ignores them, and client hides/disables the section).
 
| Field | Name attr | Required when RS | Rules | Max |
|-------|-----------|------------------|-------|-----|
| Spouse Name | `spouse_name` | Yes | `NAME_PATTERN`, min 2. Must not equal `full_name`. | 80 |
| Call Name | `spouse_call_name` | Yes | `NAME_PATTERN`, min 2 | 40 |
| Club | `spouse_club` | Only if spouse is a Rotarian | `ORG_PATTERN`. If spouse is not a Rotarian, field must be empty or disabled. | 100 |
| Designation 2027-28 | `spouse_designation` | Only if spouse is a Rotarian | `DESIGNATION_PATTERN`. Same conditional as above. | 60 |
| WhatsApp | `spouse_whatsapp` | Yes | `MOBILE_PATTERN`. May equal delegate's number only if client confirms; default: allowed (families share numbers) but warn. | 10 digits |
| Alternate contact | `spouse_alt_contact` | No | If filled: `MOBILE_PATTERN` | 10 digits |
| Spouse is a Rotarian / not | `spouse_is_rotarian` | Yes | Radio. Allowed: `yes`, `no`. | — |
| Meal | `spouse_meal` | Yes | Radio. Allowed: `veg`, `non_veg`, `jain`. | — |
 
---
 
## 5. Section 3 — Children Details (only if accompanying)
 
Up to **2 child rows**. Each row is optional, but if **any** field in a row is filled then **all three** fields of that row are required.
 
| Field | Name attr | Rules | Max |
|-------|-----------|-------|-----|
| Child Name | `children[i][name]` | `NAME_PATTERN`, min 2 | 60 |
| Date of birth | `children[i][dob]` | Valid real date, not in future, not before 2000-01-01. Format `DD/MM/YYYY` input, ISO stored. Reject `31/02/xxxx` style invalid dates. | — |
| Meal | `children[i][meal]` | Radio. Allowed: `veg`, `non_veg`, `jain`. | — |
 
**Age rule (from the form's terms):** age is calculated **as on 31 December 2027** (not today).
 
```
age = full years between dob and 2027-12-31
age < 5   → Child up to 5   (Free, registration still compulsory)
5 ≤ age ≤ 12 → Child of Rotarian (5 to 12)
age > 12  → NOT a child; must register as Rotarian (pays Rotarian fee)
```
 
- If a child's computed age is **> 12**, block with: "Children above 12 must register as Rotarian."
- Boundary note (**open question for client**): the PDF says "up to 5" and "5 to 12", which overlaps at exactly 5. Default implemented above is: under 5 = free, 5 and above = paid child. Keep this in one config constant (`FREE_CHILD_MAX_AGE_EXCLUSIVE = 5`) so it can be flipped easily.
- Proof of age (Aadhaar showing DOB) is checked at the venue/office; the form only needs a correct DOB. Show helper text: "Aadhaar with date of birth is required as proof."
- The child count in this section must match the registration-type selection in Section 4 (see cross-field rules).
 
---
 
## 6. Section 4 — Registration Type & Hotel
 
### 6.1 Registration type (required, pick exactly one)
 
| Value | Label |
|-------|-------|
| `rotarian` | Rotarian |
| `rotarian_spouse` | Rotarian + Spouse |
| `child_5_12` | Child of Rotarian (5 to 12) |
| `child_up_to_5` | Child of Rotarian (up to 5) |
| `rotaractor` | Rotaractor |
| `non_rotarian_guest` | Non-Rotarian Guest |
 
Phase/price is determined **server side from the current date**, never trusted from the client:
 
| Type | Goa launch (8–10 Jan 2027) | Early bird (11 Jan–30 Apr 2027) | Regular (1 May–31 Jul 2027) | Last call (from 1 Aug 2027) |
|------|------|------|------|------|
| rotarian | 12000 | 13000 | 15000 | 17000 |
| rotarian_spouse | 19500 | 21000 | 26000 | 31000 |
| child_5_12 | 9000 | 10000 | 12000 | 14000 |
| child_up_to_5 | 0 | 0 | 0 | 0 |
| rotaractor | 10000 | 11000 | 13000 | 15000 |
| non_rotarian_guest | 14500 | 15500 | 17500 | 19500 |
 
Rules:
- Reject any posted amount; recompute total on the server from type + phase + hotel.
- If today is outside all phases (before 8 Jan 2027 or form closed), block submission with a clear message.
- "Rotarian + Spouse" means a Rotarian with a non-Rotarian spouse, **or** a couple who are both Rotarians.
 
### 6.2 Hotel (optional, pick one, stay 7–9 Jan 2028, 2 nights)
 
| Value | Hotel | Per night | GST | Total per room (2 nights) |
|-------|-------|-----------|-----|---------------------------|
| `1` | Hotel Royal Orchid, Durgapura (8 km) | 9500 | 18% | 22420 |
| `2` | Hotel Leisure Inn, Grand Chanakya, MI Road (1.2 km) | 6500 | 5% | 13650 |
| `3` | Hotel Lords Plaza (1.3 km) | 6000 | 5% | 12600 |
| `4` | Hotel Polo Inn & Suite (0.9 km) | 5000 | 5% | 10500 |
 
- `hotel` empty → `rooms` must be empty/0 and `hotel_total` = 0.
- `hotel` selected → `rooms` required: integer, min 1, max 5 (config constant `MAX_ROOMS`), digits only, no decimals, no leading zeros.
- `hotel_total = total_per_room × rooms` (server computed; client display only).
- Verify: `per_night × 2 × (1 + gst)` = total per room (e.g. 9500×2×1.18 = 22420). Keep rates in config, not hard-coded in the view.
- Show the note: "Hotel prices are Early bird prices and subject to change as per hotel policy. Charges are for up to two adults with breakfast; extra bed is charged separately for every person above 5."
- Hotel is not allowed for a standalone `child_up_to_5` or `child_5_12` registration (children share the parent's room).
 
---
 
## 7. Cross-field rules (all enforced server side)
 
1. `rotarian_spouse` ⇒ spouse section complete; every other type ⇒ spouse section empty.
2. `child_5_12` / `child_up_to_5` as the main type ⇒ they are a child registering under a Rotarian; the form must collect the parent's Rotary details (ask client; do not invent). If not supported, block these two types on the **individual** form and allow them only through the spouse/children sections.
3. Children rows: each child's computed age decides their category; total child fee = sum per child by phase. A child aged > 12 is rejected.
4. `whatsapp`, `alt_contact`, `emergency_phone` — emergency phone ≠ delegate's own numbers.
5. `spouse_is_rotarian = no` ⇒ `spouse_club`, `spouse_designation` must be empty.
6. Duplicate guard: same `email` or same `whatsapp` already registered for this event ⇒ "This email/number is already registered."
7. Meal values must be one of `veg`, `non_veg`, `jain` everywhere (delegate, spouse, each child).
8. Consents (from page 2) are required before final submit: contact storage, photo/video, badge QR scan; plus terms acceptance and signature/e-sign. Do not allow submit without them.
 
---
 
## 8. Error messages (use these exact strings)
 
| Case | Message |
|------|---------|
| Empty required | `{Field} is required.` |
| Name has digit/symbol | `{Field} can contain only letters, spaces and dots.` |
| Too short | `{Field} must be at least {n} characters.` |
| Too long | `{Field} must not exceed {n} characters.` |
| Script/HTML/SQL | `Invalid characters are not allowed.` |
| Mobile invalid | `Enter a valid 10-digit mobile number.` |
| Same number | `Emergency number must be different from your own number.` |
| Email invalid | `Enter a valid email address.` |
| Radio missing | `Please select one option.` |
| DOB invalid | `Enter a valid date of birth (DD/MM/YYYY).` |
| DOB future | `Date of birth cannot be in the future.` |
| Child too old | `Children above 12 must register as Rotarian.` |
| Rooms invalid | `Enter a number of rooms between 1 and {max}.` |
| Duplicate | `This email or mobile number is already registered.` |
 
---
 
## 9. Reference implementation — Laravel (server side)
 
```php
// app/Http/Requests/Cloud9RegistrationRequest.php
public function rules(): array
{
    $name  = ['regex:/^[\p{L}\p{M}]+(?:[ .][\p{L}\p{M}]+)*\.?$/u'];
    $org   = ['regex:/^[\p{L}\p{M}0-9]+(?:[ .&\-][\p{L}\p{M}0-9]+)*$/u'];
    $desg  = ['regex:/^[\p{L}\p{M}0-9]+(?:[ .,&\-\/][\p{L}\p{M}0-9]+)*$/u'];
    $phone = ['regex:/^[6-9][0-9]{9}$/'];
    $noXss = ['not_regex:/(<|>|javascript:|vbscript:|data:|on\w+\s*=|--|;|\/\*|\*\/|`|\$\(|\$\{)/i'];
 
    return [
        'full_name'        => array_merge(['required','string','min:2','max:80'], $name, $noXss),
        'call_name'        => array_merge(['required','string','min:2','max:40'], $name, $noXss),
        'club'             => array_merge(['required','string','min:3','max:100'], $org, $noXss),
        'designation'      => array_merge(['required','string','min:2','max:60'], $desg, $noXss),
        'whatsapp'         => array_merge(['required'], $phone),
        'alt_contact'      => array_merge(['nullable','different:whatsapp'], $phone),
        'email'            => ['required','email:rfc,dns','max:120'],
        'meal'             => ['required','in:veg,non_veg,jain'],
        'first_conference' => ['required','in:yes,no'],
        'emergency_name'   => array_merge(['required','string','min:2','max:80'], $name, $noXss),
        'emergency_phone'  => array_merge(['required','different:whatsapp','different:alt_contact'], $phone),
 
        'reg_type'         => ['required','in:rotarian,rotarian_spouse,child_5_12,child_up_to_5,rotaractor,non_rotarian_guest'],
 
        // spouse (conditional)
        'spouse_name'      => array_merge(['required_if:reg_type,rotarian_spouse','nullable','string','min:2','max:80'], $name, $noXss),
        'spouse_call_name' => array_merge(['required_if:reg_type,rotarian_spouse','nullable','string','min:2','max:40'], $name, $noXss),
        'spouse_is_rotarian' => ['required_if:reg_type,rotarian_spouse','nullable','in:yes,no'],
        'spouse_club'      => array_merge(['required_if:spouse_is_rotarian,yes','nullable','string','max:100'], $org, $noXss),
        'spouse_designation' => array_merge(['required_if:spouse_is_rotarian,yes','nullable','string','max:60'], $desg, $noXss),
        'spouse_whatsapp'  => array_merge(['required_if:reg_type,rotarian_spouse','nullable'], $phone),
        'spouse_alt_contact' => array_merge(['nullable'], $phone),
        'spouse_meal'      => ['required_if:reg_type,rotarian_spouse','nullable','in:veg,non_veg,jain'],
 
        // children (max 2 rows)
        'children'         => ['nullable','array','max:2'],
        'children.*.name'  => array_merge(['required_with:children.*.dob,children.*.meal','nullable','string','min:2','max:60'], $name, $noXss),
        'children.*.dob'   => ['required_with:children.*.name,children.*.meal','nullable','date_format:Y-m-d','before_or_equal:today','after_or_equal:2000-01-01'],
        'children.*.meal'  => ['required_with:children.*.name,children.*.dob','nullable','in:veg,non_veg,jain'],
 
        // hotel
        'hotel'            => ['nullable','in:1,2,3,4'],
        'rooms'            => ['required_with:hotel','nullable','integer','min:1','max:'.config('cloud9.max_rooms', 5)],
    ];
}
 
protected function prepareForValidation(): void
{
    // normalise mobiles, trim and collapse spaces on all strings, lowercase email
}
 
public function withValidator($validator): void
{
    $validator->after(function ($v) {
        // 1. children age on 2027-12-31 must be <= 12
        // 2. spouse section must be empty unless reg_type === rotarian_spouse
        // 3. spouse club/designation must be empty when spouse_is_rotarian === 'no'
        // 4. hotel empty => rooms empty
        // 5. duplicate email / whatsapp for this event
        // 6. recompute amounts from config + current phase; ignore any posted amount
    });
}
```
 
---
 
## 10. Reference implementation — client side (JS)
 
```js
const RX = {
  name:  /^[\p{L}\p{M}]+(?:[ .][\p{L}\p{M}]+)*\.?$/u,
  org:   /^[\p{L}\p{M}0-9]+(?:[ .&\-][\p{L}\p{M}0-9]+)*$/u,
  desg:  /^[\p{L}\p{M}0-9]+(?:[ .,&\-\/][\p{L}\p{M}0-9]+)*$/u,
  phone: /^[6-9][0-9]{9}$/,
  xss:   /(<|>|javascript:|vbscript:|data:|on\w+\s*=|--|;|\/\*|\*\/|`|\$\(|\$\{|&#|%3c|%3e)/i,
};
 
const clean = v => v.replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
 
const normPhone = v => {
  let d = v.replace(/[\s\-()]/g, '');
  if (d.startsWith('+91')) d = d.slice(3);
  else if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
};
 
// live filtering while typing
const liveName  = el => el.addEventListener('input', () => el.value = el.value.replace(/[^\p{L}\p{M} .]/gu, ''));
const livePhone = el => el.addEventListener('input', () => el.value = el.value.replace(/\D/g, '').slice(0, 10));
 
function ageOn(dobISO, refISO = '2027-12-31') {
  const d = new Date(dobISO), r = new Date(refISO);
  let a = r.getFullYear() - d.getFullYear();
  const m = r.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && r.getDate() < d.getDate())) a--;
  return a;
}
 
function validateField(value, { required, rx, min = 0, max = 255, label }) {
  const v = clean(value);
  if (!v) return required ? `${label} is required.` : '';
  if (RX.xss.test(v)) return 'Invalid characters are not allowed.';
  if (v.length < min) return `${label} must be at least ${min} characters.`;
  if (v.length > max) return `${label} must not exceed ${max} characters.`;
  if (rx && !rx.test(v)) return `${label} can contain only letters, spaces and dots.`; // use field-specific text
  return '';
}
```
 
---
 
## 11. Test cases (must all pass)
 
| Input | Field | Expected |
|-------|-------|----------|
| `Ravi Kumar` | full_name | Valid |
| `Dr. A. K. Singh` | full_name | Valid |
| `Ravi123` | full_name | Reject (digit) |
| `Ravi@Kumar` | full_name | Reject (symbol) |
| `<script>alert(1)</script>` | any text | Reject (script) |
| `" onmouseover="x()` | any text | Reject |
| `javascript:alert(1)` | any text | Reject |
| `'; DROP TABLE users;--` | any text | Reject |
| `Rotary Club of Ranchi` | club | Valid |
| `Rotary Club of Ranchi #1` | club | Reject (`#`) |
| `9876543210` | whatsapp | Valid |
| `+91 98765 43210` | whatsapp | Valid (normalised) |
| `1234567890` | whatsapp | Reject (starts 1) |
| `98765` | whatsapp | Reject |
| `abc@x` | email | Reject |
| Emergency phone = own WhatsApp | emergency_phone | Reject |
| DOB `31/02/2020` | child dob | Reject (invalid date) |
| DOB tomorrow | child dob | Reject (future) |
| Child born 2010 (age 17 on 31 Dec 2027) | child dob | Reject (above 12) |
| Child born 2024 | child dob | Valid, free |
| `reg_type=rotarian` + spouse name filled | form | Reject |
| `hotel=2` and `rooms=0` | hotel | Reject |
| `hotel` empty and `rooms=2` | hotel | Reject |
| Posted `total=1` | amount | Ignored; server recomputes |
 
---
 
## 12. Do NOT
 
- Do not trust `disabled`, `hidden`, or `readonly` inputs from the browser; re-validate everything on the server.
- Do not render user input with unescaped output.
- Do not accept prices, phase, or totals from the client.
- Do not store Aadhaar numbers on this form (only DOB is collected).
- Do not invent extra fields; if the PDF changes, update this file first.
 