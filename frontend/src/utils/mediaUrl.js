/**
 * Resolve a stored media path to a browser-loadable URL.
 *
 * Backend stores paths like `/uploads/images/foo.webp`.
 * In production the API lives on a different origin (e.g. Render), so those
 * paths must be prefixed with the backend host derived from VITE_API_URL —
 * never hard-code a domain.
 *
 * Examples:
 *   VITE_API_URL=/api
 *     → /uploads/foo.webp  (Vite proxy / same origin)
 *   VITE_API_URL=https://appz-website.onrender.com/api
 *     → https://appz-website.onrender.com/uploads/foo.webp
 *   VITE_API_URL=https://api.clientdomain.com/api
 *     → https://api.clientdomain.com/uploads/foo.webp
 */

const API_URL = String(import.meta.env.VITE_API_URL || '/api').trim();

/**
 * Backend origin for static uploads (no trailing slash).
 * Relative API URLs (local Vite proxy) → empty string.
 */
export function getMediaBaseUrl() {
  if (!API_URL || API_URL.startsWith('/')) return '';

  try {
    const url = new URL(API_URL);
    // Strip a trailing /api path segment so uploads stay at the server root.
    const pathname = url.pathname.replace(/\/+$/, '');
    if (pathname === '/api' || pathname.endsWith('/api')) {
      url.pathname = pathname.replace(/\/api$/, '') || '/';
    }
    // Origin only — uploads are served at /uploads on the API host.
    return url.origin;
  } catch {
    // Fallback for odd env values: strip trailing /api manually
    return API_URL.replace(/\/api\/?$/, '').replace(/\/+$/, '');
  }
}

const MEDIA_BASE = getMediaBaseUrl();

function joinBase(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (!MEDIA_BASE) return normalized;
  return `${MEDIA_BASE}${normalized}`;
}

/**
 * @param {unknown} src
 * @returns {string}
 */
export function resolveMediaUrl(src) {
  if (!src) return '';
  if (typeof src !== 'string') return '';

  const value = src.trim();
  if (!value) return '';

  // Already absolute (http, https, blob, data) — leave unchanged (CDN, etc.)
  if (/^(https?:|blob:|data:)/i.test(value)) return value;

  // Protocol-relative URLs
  if (value.startsWith('//')) return value;

  // Backend upload paths — map to API host in production
  if (value.startsWith('/uploads/') || value === '/uploads') {
    return joinBase(value);
  }
  if (value.startsWith('uploads/')) {
    return joinBase(`/${value}`);
  }

  // Other root-relative paths (Vite /public assets, /assets/…, etc.)
  if (value.startsWith('/')) return value;

  // Bare stored filenames / relative upload keys → under /uploads
  return joinBase(`/uploads/${value.replace(/^\/+/, '')}`);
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
