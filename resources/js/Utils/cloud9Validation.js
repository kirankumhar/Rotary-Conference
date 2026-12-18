export const MEAL_OPTIONS = ['Veg', 'Non-veg', 'Jain'];

export function formatInr(amount) {
    const value = Number(amount || 0);
    if (value === 0) return 'Free';
    return `Rs ${value.toLocaleString('en-IN')}`;
}

export function formatInrAmount(amount) {
    const value = Number(amount || 0);
    return `Rs ${value.toLocaleString('en-IN')}`;
}

export const RX = {
    name: /^[\p{L}\p{M}]+(?:[ .][\p{L}\p{M}]+)*\.?$/u,
    org: /^[\p{L}\p{M}0-9]+(?:[ .,&\-()]+[\p{L}\p{M}0-9]+)*\)?$/u,
    desg: /^[\p{L}\p{M}0-9]+(?:[ .,&\-/()]+[\p{L}\p{M}0-9]+)*\)?$/u,
    phone: /^[6-9][0-9]{9}$/,
    xss: /(<|>|<\/|javascript:|vbscript:|data:|on\w+\s*=|--|;|\/\*|\*\/|`|\$\(|\$\{|&#|%3c|%3e|\||\{|\})/i,
};

export function cleanText(value = '') {
    return String(value ?? '')
        .replace(/[\u0000-\u001F\u007F]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

export function normPhone(value = '') {
    let digits = String(value ?? '').replace(/[\s\-()]/g, '');
    if (digits.startsWith('+91')) digits = digits.slice(3);
    else if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
    else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
    return digits;
}

export function filterLiveName(value = '') {
    return String(value ?? '').replace(/[^\p{L}\p{M} .]/gu, '');
}

export function filterLivePhone(value = '') {
    return String(value ?? '').replace(/\D/g, '').slice(0, 10);
}

export function isDegenerateName(value = '') {
    const lettersOnly = String(value ?? '').replace(/[ .]+/g, '');
    if (!lettersOnly) return true;
    return /^(.)\1+$/u.test(lettersOnly.toLowerCase());
}

export function ageOnCutoff(dobISO, refISO = '2027-12-31') {
    if (!dobISO) return null;
    const d = new Date(dobISO);
    const r = new Date(refISO);
    if (Number.isNaN(d.getTime())) return null;
    let age = r.getFullYear() - d.getFullYear();
    const m = r.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && r.getDate() < d.getDate())) {
        age -= 1;
    }
    return age;
}

export function validateTextField(
    value,
    { required = false, rx = null, min = 0, max = 255, label, patternMsg, isName = false },
) {
    const v = cleanText(value);
    if (!v) return required ? `${label} is required.` : '';
    if (RX.xss.test(v)) return 'Invalid characters are not allowed.';
    if (v.length < min) return `${label} must be at least ${min} characters.`;
    if (v.length > max) return `${label} must not exceed ${max} characters.`;
    if (rx && !rx.test(v)) {
        return patternMsg || `${label} can contain only letters, spaces and dots.`;
    }
    if (isName && isDegenerateName(v)) {
        return `${label} can contain only letters, spaces and dots.`;
    }
    return '';
}

export function validatePhoneField(value, { required = false, label }) {
    const raw = cleanText(value);
    if (!raw) return required ? `${label} is required.` : '';
    if (RX.xss.test(raw)) return 'Invalid characters are not allowed.';
    const d = normPhone(raw);
    if (!RX.phone.test(d)) return 'Enter a valid 10-digit mobile number.';
    return '';
}
