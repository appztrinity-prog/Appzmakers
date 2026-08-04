import bcrypt from 'bcrypt';
import crypto from 'crypto';

const SALT_ROUNDS = 12;

/**
 * Hash a plain-text password with bcrypt.
 */
export const hashPassword = async (password) =>
  bcrypt.hash(password, SALT_ROUNDS);

/**
 * Compare a plain-text password against a bcrypt hash.
 */
export const comparePassword = async (password, hash) =>
  bcrypt.compare(password, hash);

/**
 * Generate a cryptographically secure random reset token.
 */
export const generateResetToken = () => crypto.randomBytes(32).toString('hex');

/**
 * Hash a reset token for safe storage (SHA-256).
 */
export const hashResetToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

export default {
  hashPassword,
  comparePassword,
  generateResetToken,
  hashResetToken,
};
