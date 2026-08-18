/**
 * Extract a user-facing message from an axios/API error.
 */
export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;

  const status = error.response?.status;
  const data = error.response?.data;

  if (status === 429) {
    return data?.message || 'Too many login attempts. Please wait a few minutes and try again.';
  }

  if (!error.response) {
    return 'Cannot reach the server. Make sure the backend is running and try again.';
  }

  if (data?.errors?.length) {
    const first = data.errors[0];
    if (typeof first === 'string') return first;
    if (first?.message) return first.message;
  }

  if (data?.message) return data.message;

  return fallback;
}
