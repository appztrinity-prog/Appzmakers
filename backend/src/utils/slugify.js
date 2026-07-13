/**
 * Convert a string into a URL-safe slug.
 * @example slugify('Web Application Development') → 'web-application-development'
 */
export const slugify = (text = '') =>
  String(text)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 180);

/**
 * Ensure a unique slug by appending -2, -3, ... when needed.
 * @param {string} base
 * @param {(slug: string) => Promise<boolean>} existsFn - returns true if slug is taken
 */
export const ensureUniqueSlug = async (base, existsFn) => {
  let slug = slugify(base) || `item-${Date.now()}`;
  let candidate = slug;
  let counter = 2;

  while (await existsFn(candidate)) {
    candidate = `${slug}-${counter}`;
    counter += 1;
    if (counter > 1000) {
      candidate = `${slug}-${Date.now()}`;
      break;
    }
  }

  return candidate;
};

export default { slugify, ensureUniqueSlug };
