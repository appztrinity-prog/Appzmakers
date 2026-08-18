import AdminRepository from '../repositories/AdminRepository.js';
import { sendPasswordResetEmail } from './emailService.js';
import { signToken } from '../utils/jwt.js';
import {
  hashPassword,
  comparePassword,
  generateResetToken,
  hashResetToken,
} from '../utils/password.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, AUTH_MESSAGES, MESSAGES, ADMIN_ROLES } from '../constants/index.js';
import { env } from '../config/env.js';

const adminRepo = new AdminRepository();

/**
 * Format admin object for API responses (never expose sensitive fields).
 */
export const formatAdminProfile = (admin) => ({
  id: admin.id,
  fullName: admin.fullName,
  email: admin.email,
  role: admin.role,
  profileImage: admin.profileImage,
  lastLogin: admin.lastLogin,
});

/**
 * Parse JWT_RESET_EXPIRE env value (e.g. "1h", "30m") to milliseconds.
 */
const parseResetExpiry = () => {
  const raw = env.jwt.resetExpire;
  const match = raw.match(/^(\d+)([smhd])$/);

  if (!match) return 60 * 60 * 1000;

  const value = parseInt(match[1], 10);
  const unit = match[2];

  const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return value * multipliers[unit];
};

class AuthService {
  async login({ email, password }) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const plainPassword = String(password || '').trim();

    if (!normalizedEmail || !plainPassword) {
      throw new AppError(
        AUTH_MESSAGES.INVALID_CREDENTIALS,
        HTTP_STATUS.UNAUTHORIZED
      );
    }

    const admin = await adminRepo.findByEmail(normalizedEmail);

    if (!admin) {
      throw new AppError(
        AUTH_MESSAGES.INVALID_CREDENTIALS,
        HTTP_STATUS.UNAUTHORIZED
      );
    }

    if (!admin.isActive) {
      throw new AppError(
        AUTH_MESSAGES.ACCOUNT_INACTIVE,
        HTTP_STATUS.FORBIDDEN
      );
    }

    const isMatch = await comparePassword(plainPassword, admin.password);

    if (!isMatch) {
      throw new AppError(
        AUTH_MESSAGES.INVALID_CREDENTIALS,
        HTTP_STATUS.UNAUTHORIZED
      );
    }

    if (!ADMIN_ROLES.includes(admin.role)) {
      throw new AppError(
        AUTH_MESSAGES.INVALID_CREDENTIALS,
        HTTP_STATUS.UNAUTHORIZED
      );
    }

    await adminRepo.updateLastLogin(admin.id);
    await admin.reload();

    const token = signToken({
      id: admin.id,
      email: admin.email,
      role: admin.role,
    });

    return {
      token,
      admin: formatAdminProfile(admin),
    };
  }

  async getProfile(adminId) {
    const admin = await adminRepo.findById(adminId);

    if (!admin || !admin.isActive) {
      throw new AppError(MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    return formatAdminProfile(admin);
  }

  async changePassword(adminId, { currentPassword, newPassword }) {
    const admin = await adminRepo.findById(adminId);

    if (!admin) {
      throw new AppError(MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    const isMatch = await comparePassword(currentPassword, admin.password);

    if (!isMatch) {
      throw new AppError(
        AUTH_MESSAGES.CURRENT_PASSWORD_WRONG,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const hashed = await hashPassword(newPassword);
    await adminRepo.updatePassword(admin.id, hashed);

    return true;
  }

  async forgotPassword(email) {
    const admin = await adminRepo.findByEmail(email);

    // Always return success message to prevent email enumeration
    if (!admin || !admin.isActive) {
      return { message: AUTH_MESSAGES.FORGOT_PASSWORD_SENT };
    }

    const resetToken = generateResetToken();
    const hashedToken = hashResetToken(resetToken);
    const expiresAt = new Date(Date.now() + parseResetExpiry());

    await adminRepo.setPasswordReset(admin.id, hashedToken, expiresAt);

    const emailResult = await sendPasswordResetEmail({
      email: admin.email,
      fullName: admin.fullName,
      resetToken,
    });

    return {
      message: AUTH_MESSAGES.FORGOT_PASSWORD_SENT,
      ...(emailResult.resetUrl && { resetUrl: emailResult.resetUrl }),
    };
  }

  async resetPassword({ token, newPassword }) {
    const hashedToken = hashResetToken(token);
    const admin = await adminRepo.findByResetToken(hashedToken);

    if (!admin) {
      throw new AppError(
        AUTH_MESSAGES.RESET_TOKEN_INVALID,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    if (
      !admin.passwordResetExpires ||
      admin.passwordResetExpires < new Date()
    ) {
      await adminRepo.clearPasswordReset(admin.id);
      throw new AppError(
        AUTH_MESSAGES.RESET_TOKEN_INVALID,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const hashed = await hashPassword(newPassword);
    await adminRepo.updatePassword(admin.id, hashed);
    await adminRepo.clearPasswordReset(admin.id);

    return true;
  }
}

export default new AuthService();
