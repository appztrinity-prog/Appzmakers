import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, AUTH_MESSAGES } from '../constants/index.js';

/**
 * Sign a JWT access token for an admin user.
 */
export const signToken = (payload) =>
  jwt.sign(payload, env.jwt.secret, {
    expiresIn: env.jwt.expire,
  });

/**
 * Verify and decode a JWT access token.
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, env.jwt.secret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError(AUTH_MESSAGES.TOKEN_EXPIRED, HTTP_STATUS.UNAUTHORIZED);
    }
    throw new AppError(AUTH_MESSAGES.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED);
  }
};

/**
 * Extract Bearer token from Authorization header.
 */
export const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }

  return req.cookies?.token || null;
};

export default {
  signToken,
  verifyToken,
  extractBearerToken,
};
