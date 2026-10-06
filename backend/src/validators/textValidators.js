import {
  SHORT_DESCRIPTION_MAX_WORDS,
  countWords,
  normalizeShortDescription,
  normalizeDescription,
} from '../utils/textFormat.js';

/**
 * express-validator custom check: optional/required shortDescription ≤ 150 words.
 */
export const shortDescriptionWordLimit =
  (options = { optional: true }) =>
  (value) => {
    if (value === undefined || value === null || value === '') {
      if (options.optional) return true;
      throw new Error('Short description is required');
    }
    const words = countWords(value);
    if (words > SHORT_DESCRIPTION_MAX_WORDS) {
      throw new Error(
        `Short description must be at most ${SHORT_DESCRIPTION_MAX_WORDS} words (currently ${words})`
      );
    }
    return true;
  };

export const sanitizeShortDescription = (value) => {
  if (value === undefined || value === null) return value;
  const cleaned = normalizeShortDescription(value);
  return cleaned || null;
};

export const sanitizeDescription = (value) => {
  if (value === undefined || value === null) return value;
  return normalizeDescription(value);
};

export { SHORT_DESCRIPTION_MAX_WORDS, countWords };
