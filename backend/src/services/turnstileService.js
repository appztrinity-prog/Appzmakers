import { env } from '../config/env.js';
import logger from '../utils/logger.js';

const CLOUDFLARE_SITEVERIFY_URL =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/**
 * Verifies a Cloudflare Turnstile token using Cloudflare Siteverify API.
 *
 * @param {string} token - The cf-turnstile-response token submitted from the client
 * @param {string} [remoteip] - Optional client IP address
 * @returns {Promise<{ success: boolean, error?: string, errorCodes?: string[] }>}
 */
export async function verifyTurnstileToken(token, remoteip = null) {
  const secretKey = env.turnstile?.secretKey;

  if (!secretKey) {
    logger.warn('TURNSTILE_SECRET is not configured in backend environment');
    return {
      success: false,
      error: 'Turnstile verification is not configured on the server',
    };
  }

  if (!token || typeof token !== 'string' || !token.trim()) {
    return {
      success: false,
      error: 'Human verification is required. Please complete the verification.',
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secretKey);
    formData.append('response', token.trim());
    if (remoteip) {
      formData.append('remoteip', remoteip);
    }

    const response = await fetch(CLOUDFLARE_SITEVERIFY_URL, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    if (!response.ok) {
      logger.error(`Turnstile siteverify responded with HTTP ${response.status}`);
      return {
        success: false,
        error: 'Failed to verify human challenge with Cloudflare.',
      };
    }

    const result = await response.json();

    if (result.success) {
      return { success: true };
    }

    logger.warn(
      'Turnstile verification failed:',
      result['error-codes']?.join(', ') || 'Unknown verification failure'
    );

    return {
      success: false,
      error: 'Human verification failed or expired. Please verify again.',
      errorCodes: result['error-codes'] || [],
    };
  } catch (err) {
    logger.error('Error contacting Cloudflare Turnstile API:', err.message);
    return {
      success: false,
      error: 'Unable to reach verification service. Please try again.',
    };
  }
}

export default {
  verifyTurnstileToken,
};
