/**
 * Extract a user-facing message from an axios/API error.
 */

const FIELD_LABELS = {
  email: 'Email',
  contactEmail: 'Contact Email',
  supportEmail: 'Support Email',
  phone: 'Phone',
  phoneNumber: 'Phone',
  whatsapp: 'WhatsApp',
  whatsappNumber: 'WhatsApp',
  full_name: 'Full name',
  fullName: 'Full name',
  password: 'Password',
};

const GENERIC_MESSAGES = new Set([
  'validation failed',
  'verification failed',
  'request failed',
  'error',
]);

function humanizeField(field) {
  if (!field) return '';
  if (FIELD_LABELS[field]) return FIELD_LABELS[field];
  return String(field)
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase());
}

function friendlyValidationMessage(raw, field) {
  const text = String(raw || '').trim();
  const lower = text.toLowerCase();
  const label = humanizeField(field);

  if (!text || GENERIC_MESSAGES.has(lower) || lower === 'invalid value') {
    if (field && /email/i.test(field)) {
      return label
        ? `Please enter a valid ${label.toLowerCase()} (e.g. name@example.com).`
        : 'Please enter a valid email address (e.g. name@example.com).';
    }
    return label
      ? `Please check the ${label} field and try again.`
      : 'Please check the highlighted fields and try again.';
  }

  // Check specific validation error patterns before generic email matches
  if (/email verification/i.test(lower)) {
    return text;
  }

  if (/email/i.test(lower) && /(valid|invalid|format|must be)/i.test(lower)) {
    return label
      ? `Please enter a valid ${label.toLowerCase()} (e.g. name@example.com).`
      : 'Please enter a valid email address (e.g. name@example.com).';
  }

  if (/phone|whatsapp|mobile/i.test(lower) && /(valid|invalid|format|digit|must)/i.test(lower)) {
    return text.includes('Enter this format')
      ? text
      : 'Enter this format: 0771234567 or +94771234567';
  }

  if (/password/i.test(lower) || field === 'password') {
    if (/uppercase/i.test(lower)) return 'Password must include at least one uppercase letter (A–Z).';
    if (/lowercase/i.test(lower)) return 'Password must include at least one lowercase letter (a–z).';
    if (/number|digit/i.test(lower)) return 'Password must include at least one number (0–9).';
    if (/8 character/i.test(lower)) return 'Password must be at least 8 characters.';
    if (/required/i.test(lower)) return 'Password is required for new managers.';
  }

  if (/full name/i.test(lower) || field === 'full_name' || field === 'fullName') {
    if (/required|enter/i.test(lower)) return 'Please enter the manager\'s full name.';
    if (/2 character/i.test(lower)) return 'Full name must be at least 2 characters.';
    if (/150 character/i.test(lower)) return 'Full name must be at most 150 characters.';
  }

  if (/already registered|already in use/i.test(lower)) {
    return 'This email is already in use. Please use a different email.';
  }

  // "contactEmail must be a valid email" → keep if already friendly, else strip camelCase field prefix
  const stripped = text.replace(/^[a-zA-Z0-9_]+\s+(must be|cannot|is|should)\s+/i, (_, verb) => {
    return label ? `${label} ${verb} ` : `${verb} `;
  });

  return stripped.charAt(0).toUpperCase() + stripped.slice(1);
}

function firstErrorEntry(data) {
  const list = data?.errors;
  if (!Array.isArray(list) || !list.length) return null;
  const first = list[0];
  if (typeof first === 'string') return { message: first };
  return {
    field: first.field || first.path || first.param || '',
    message: first.message || first.msg || '',
  };
}

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;

  const status = error.response?.status;
  const data = error.response?.data;

  if (status === 429) {
    return data?.message || 'Too many attempts. Please wait a few minutes and try again.';
  }

  if (!error.response) {
    return 'Cannot reach the server. Make sure the backend is running and try again.';
  }

  const entry = firstErrorEntry(data);
  if (entry?.message) {
    return friendlyValidationMessage(entry.message, entry.field);
  }

  if (data?.message && !GENERIC_MESSAGES.has(String(data.message).toLowerCase())) {
    return friendlyValidationMessage(data.message);
  }

  if (/already registered/i.test(String(data?.message || ''))) {
    return 'This email is already in use. Please use a different email.';
  }

  if (GENERIC_MESSAGES.has(String(data?.message || '').toLowerCase())) {
    return 'Please check the highlighted fields and try again.';
  }

  return fallback;
}

function inferFieldFromMessage(message) {
  const lower = String(message || '').toLowerCase();
  if (lower.includes('full name') || lower.includes('manager\'s full name')) return 'full_name';
  if (lower.includes('password')) return 'password';
  if (lower.includes('email')) return 'email';
  return '';
}

/** Map API validation errors → { fieldKey: message } */
export function mapApiFieldErrors(error, fieldMap = {}) {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};

  const out = {};
  list.forEach((item) => {
    const apiField =
      item?.field ||
      item?.path ||
      item?.param ||
      inferFieldFromMessage(item?.message || item?.msg);
    const uiKey = fieldMap[apiField] || apiField;
    if (!uiKey) return;
    const msg = friendlyValidationMessage(item?.message || item?.msg, apiField);
    if (msg && !out[uiKey]) out[uiKey] = msg;
  });
  return out;
}

export function isValidEmail(value) {
  if (value === null || value === undefined) return true;
  const trimmed = String(value).trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export const EMAIL_HELP = 'Please enter a valid email address (e.g. name@example.com).';

export const PASSWORD_HELP =
  'Use at least 8 characters with one uppercase letter, one lowercase letter, and one number.';

export function validateManagerFullName(value) {
  const name = String(value || '').trim();
  if (!name) return 'Please enter the manager\'s full name.';
  if (name.length < 2) return 'Full name must be at least 2 characters.';
  if (name.length > 150) return 'Full name must be at most 150 characters.';
  return '';
}

export function getPasswordValidationError(value, { required = false } = {}) {
  const pwd = String(value ?? '');
  if (!pwd.trim()) {
    return required ? 'Password is required for new managers.' : '';
  }
  if (pwd.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Z]/.test(pwd)) return 'Password must include at least one uppercase letter (A–Z).';
  if (!/[a-z]/.test(pwd)) return 'Password must include at least one lowercase letter (a–z).';
  if (!/[0-9]/.test(pwd)) return 'Password must include at least one number (0–9).';
  return '';
}

export function mapManagerFormErrors(error) {
  const mapped = mapApiFieldErrors(error, {
    fullName: 'full_name',
    full_name: 'full_name',
    email: 'email',
    password: 'password',
  });

  const status = error?.response?.status;
  const message = error?.response?.data?.message || '';
  if (status === 409 || /already registered/i.test(message)) {
    mapped.email = 'This email is already in use. Please use a different email.';
  }

  return mapped;
}

export default {
  getApiErrorMessage,
  mapApiFieldErrors,
  mapManagerFormErrors,
  isValidEmail,
  EMAIL_HELP,
  PASSWORD_HELP,
  validateManagerFullName,
  getPasswordValidationError,
};
