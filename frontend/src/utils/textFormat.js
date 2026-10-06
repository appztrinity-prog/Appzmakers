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

  // Decode common HTML entities if stored as plain text
  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#x27;/gi, "'");

  // Strip simple HTML tags but keep paragraph-ish structure
  text = text
    .replace(/<\/(p|div|h[1-6]|li|tr|blockquote)>/gi, '\n\n')
    .replace(/<(p|div|h[1-6]|li|blockquote)[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(span|strong|em|b|i|u|ul|ol|table|tbody|thead|tr|td|th)[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  text = text
    .replace(/\u2028|\u2029/g, '\n') // unicode line/paragraph separators
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Keep at most one blank line between paragraphs
    .replace(/\n{3,}/g, '\n\n')
    // Normalize spaces inside each line (not across paragraphs)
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
  // Short copy should be a single readable block (no multi-paragraph layout)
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

/** Split a long unbroken string into readable paragraphs by sentences. */
const splitBySentences = (text = '', sentencesPerParagraph = 2) => {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const sentences = cleaned.match(/[^.!?]+[.!?]+(?:["')\]]+)?(?=\s|$)|[^.!?]+$/g);
  if (!sentences || sentences.length <= 1) return [cleaned];

  const paragraphs = [];
  for (let i = 0; i < sentences.length; i += sentencesPerParagraph) {
    const chunk = sentences
      .slice(i, i + sentencesPerParagraph)
      .map((s) => s.trim())
      .filter(Boolean)
      .join(' ');
    if (chunk) paragraphs.push(chunk);
  }
  return paragraphs;
};

/** Split normalized description into paragraph strings for rendering. */
export const splitParagraphs = (value = '') => {
  const normalized = normalizeDescription(value);
  if (!normalized) return [];

  // Prefer blank-line separated paragraphs
  const byBlank = normalized
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  if (byBlank.length > 1) {
    return byBlank.flatMap((block) =>
      block.length > 320 ? splitBySentences(block) : [block]
    );
  }

  // Fallback: admins often use single line breaks between paragraphs
  const byLine = normalized
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (byLine.length > 1) {
    return byLine.flatMap((line) =>
      line.length > 280 ? splitBySentences(line) : [line]
    );
  }

  // No line breaks at all — break multi-sentence / long copy into readable groups
  const sentenceCount = (normalized.match(/[.!?](?:\s|$)/g) || []).length;
  if (sentenceCount >= 2 || normalized.length > 140 || countWords(normalized) > 28) {
    return splitBySentences(normalized, sentenceCount >= 4 ? 2 : 2);
  }

  return [normalized];
};

/** Split comma / pipe / slash tech stacks into clean chips. */
export const splitTechStack = (value = '') =>
  String(value || '')
    .split(/[,|/·•]+/)
    .map((t) => t.trim())
    .filter(Boolean);
