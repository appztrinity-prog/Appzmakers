import { verifyTurnstileToken } from '../services/turnstileService.js';
import { errorResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS } from '../constants/index.js';

/**
 * Middleware that validates Cloudflare Turnstile token on incoming form requests.
 * Extracts token from `req.body.turnstileToken`, `req.body['cf-turnstile-response']`,
 * or `req.headers['x-turnstile-token']`.
 */
export async function requireTurnstile(req, res, next) {
  const token =
    req.body?.turnstileToken ||
    req.body?.['cf-turnstile-response'] ||
    req.headers['x-turnstile-token'];

  const clientIp =
    req.headers['cf-connecting-ip'] ||
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress;

  const result = await verifyTurnstileToken(token, clientIp);

  if (!result.success) {
    return errorResponse(res, {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      message: result.error || 'Human verification failed. Please try again.',
      errors: [
        {
          field: 'turnstileToken',
          message: result.error || 'Human verification failed.',
        },
      ],
    });
  }

  return next();
}

export default requireTurnstile;
