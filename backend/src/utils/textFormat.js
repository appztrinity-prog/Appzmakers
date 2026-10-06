/**
 * Shared text formatting helpers for short/full descriptions.
 */

export const SHORT_DESCRIPTION_MAX_WORDS = 150;

export const countWords = (value = '') => {
  const text = String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .trim();
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
};

/** Collapse messy whitespace while keeping intentional paragraph breaks. */
export const normalizeDescription = (value = '') => {
  let text = String(value || '');

  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

  text = text
    .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(p|div|span|strong|em|b|i|u|ul|ol|li|h[1-6]|table|tbody|thead|tr|td|th)[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  text = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .split('\n')
    .map((line) => line.replace(/[ \t\u00A0]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return text;
};

export const normalizeShortDescription = (
  value = '',
  maxWords = SHORT_DESCRIPTION_MAX_WORDS
) => {
  let text = normalizeDescription(value)
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = text ? text.split(/\s+/).filter(Boolean) : [];
  if (words.length > maxWords) {
    text = words.slice(0, maxWords).join(' ');
  }
  return text;
};

export const isWithinWordLimit = (value, maxWords = SHORT_DESCRIPTION_MAX_WORDS) =>
  countWords(value) <= maxWords;

export default {
  SHORT_DESCRIPTION_MAX_WORDS,
  countWords,
  normalizeDescription,
  normalizeShortDescription,
  isWithinWordLimit,
};
