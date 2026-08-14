/**
 * Resolve a stored media path to a browser-loadable URL.
 * Backend stores paths like `/uploads/images/foo.webp`.
 */
export function resolveMediaUrl(src) {
  if (!src) return '';
  if (typeof src !== 'string') return '';

  // Already absolute (http, blob, data)
  if (/^(https?:|blob:|data:)/i.test(src)) return src;

  // Vite/public or backend uploads
  if (src.startsWith('/')) return src;

  return `/uploads/${src.replace(/^\/+/, '')}`;
}

/** Pick first non-empty image from common API field names. */
export function pickMediaUrl(item, ...keys) {
  if (!item) return '';
  for (const key of keys) {
    const val = item[key];
    if (val === null || val === undefined || val === '') continue;
    if (typeof val === 'string') return resolveMediaUrl(val);
  }
  return '';
}
