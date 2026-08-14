/**
 * Estimate blog reading time from HTML/Markdown/plain content.
 * Average adult reading speed ≈ 200 words per minute.
 * @returns {number} minutes (minimum 1)
 */
export const calculateReadingTime = (content = '', wordsPerMinute = 200) => {
  const text = String(content || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#*_`>~\[\]()!-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return 1;

  const words = text.split(' ').filter(Boolean).length;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
};

/**
 * Human-readable reading time label.
 * @example formatReadingTime(5) → '5 Minutes Read'
 */
export const formatReadingTime = (minutes = 1) => {
  const mins = Math.max(1, parseInt(minutes, 10) || 1);
  return `${mins} Minute${mins === 1 ? '' : 's'} Read`;
};

export default { calculateReadingTime, formatReadingTime };
