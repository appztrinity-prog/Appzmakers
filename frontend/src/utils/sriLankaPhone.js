/** Valid Sri Lanka mobile operator second digits after 7 (070–078, excluding unused ranges). */
const SL_MOBILE_OPERATOR_DIGIT = '[01245678]';

const SL_MOBILE_PATTERNS = [
  new RegExp(`^07${SL_MOBILE_OPERATOR_DIGIT}\\d{7}$`),      // 0771234567
  new RegExp(`^\\+947${SL_MOBILE_OPERATOR_DIGIT}\\d{7}$`),   // +94771234567
];

export const SRI_LANKA_MOBILE_HELP =
  'Enter this format: 0771234567 or +94771234567';

/**
 * Returns true for empty/whitespace values (optional fields) or valid SL mobile numbers.
 */
export function isValidSriLankaMobile(value) {
  if (value === null || value === undefined) return true;

  const trimmed = String(value).trim();
  if (!trimmed) return true;

  return SL_MOBILE_PATTERNS.some((pattern) => pattern.test(trimmed));
}

/** Strip everything except digits and leading +, cap at 12 chars (+94XXXXXXXXX). */
export function sanitizeSriLankaMobileInput(value) {
  const raw = String(value ?? '');
  const startsWithPlus = raw.startsWith('+');
  const digits = raw.replace(/\D/g, '').slice(0, startsWithPlus ? 11 : 10);
  return startsWithPlus ? `+${digits}` : digits;
}

export default {
  isValidSriLankaMobile,
  sanitizeSriLankaMobileInput,
  SRI_LANKA_MOBILE_HELP,
};
