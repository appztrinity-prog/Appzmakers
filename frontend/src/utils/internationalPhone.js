export function sanitizePhoneDigits(value, { allowLeadingPlus = false } = {}) {
  const raw = String(value ?? '');
  if (allowLeadingPlus && raw.startsWith('+')) {
    const digits = raw.slice(1).replace(/\D/g, '');
    return `+${digits}`;
  }
  return raw.replace(/\D/g, '');
}

/**
 * Build international phone from dial code (+94) and local digits (771234567 or 0771234567).
 */
export function buildInternationalPhone(dialCode, localNumber) {
  const rawLocal = String(localNumber ?? '').trim();
  const codeDigits = String(dialCode || '').replace(/\D/g, '');

  if (!codeDigits) {
    if (rawLocal.startsWith('+')) {
      const digits = rawLocal.replace(/\D/g, '');
      return digits ? `+${digits}` : '';
    }
    return '';
  }

  let local = rawLocal.replace(/\D/g, '');
  if (!local) return '';

  if (local.startsWith('0')) local = local.slice(1);

  return `+${codeDigits}${local}`;
}

export function validateInternationalPhone(dialCode, localNumber) {
  const codeDigits = String(dialCode || '').replace(/\D/g, '');
  const rawLocal = String(localNumber ?? '').trim();

  if (!codeDigits && !rawLocal) return 'Phone number is required.';
  if (!codeDigits && rawLocal && !rawLocal.startsWith('+')) {
    return 'For other countries, enter the full number starting with + and country code.';
  }

  const full = buildInternationalPhone(dialCode, localNumber);
  if (!full) return 'Phone number is required.';
  if (full.length < 8) return 'Please enter a valid phone number for your country.';
  if (full.length > 30) return 'Phone number is too long.';
  if (!/^\+[1-9]\d{6,29}$/.test(full)) return 'Please enter a valid phone number for your country.';
  return '';
}

export default {
  sanitizePhoneDigits,
  buildInternationalPhone,
  validateInternationalPhone,
};
