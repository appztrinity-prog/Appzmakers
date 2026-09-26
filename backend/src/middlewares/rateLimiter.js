import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

/**
 * Global API rate limiter
 */
export const globalRateLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max: env.isDevelopment ? 10000 : env.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => env.isDevelopment || req.method === 'OPTIONS',
  message: {
    success: false,
    message: MESSAGES.RATE_LIMIT,
  },
  statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
});

/**
 * Stricter limiter for login endpoint (brute-force protection)
 */
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isDevelopment ? 30 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: 'Too many login attempts, please try again after 15 minutes',
  },
  statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
});

/**
 * Stricter limiter for auth endpoints (register, password reset)
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later',
  },
  statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
});

/**
 * Limiter for contact / form submission endpoints
 */
export const formRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many form submissions, please try again later',
  },
  statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
});

export default {
  globalRateLimiter,
  loginRateLimiter,
  authRateLimiter,
  formRateLimiter,
};
