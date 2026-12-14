import AdminRepository from '../repositories/AdminRepository.js';
import emailOtpService from './emailOtpService.js';
import { signToken } from '../utils/jwt.js';
import {
  hashPassword,
  comparePassword,
} from '../utils/password.js';
import { AppError } from '../helpers/AppError.js';
import {
  HTTP_STATUS,
  AUTH_MESSAGES,
  MESSAGES,
  ADMIN_ROLES,
  EMAIL_OTP_PURPOSE,
} from '../constants/index.js';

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

  async requestChangePasswordOtp(adminId, { currentEmail }) {
    const admin = await adminRepo.findById(adminId);
    if (!admin || !admin.isActive) {
      throw new AppError(MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    const normalized = String(currentEmail || '').trim().toLowerCase();
    if (!normalized || normalized !== admin.email.toLowerCase()) {
      throw new AppError(
        'Entered email does not match your current admin email',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    return emailOtpService.sendOtp({
      email: admin.email,
      purpose: EMAIL_OTP_PURPOSE.ADMIN_CHANGE_PASSWORD,
    });
  }

  async verifyChangePasswordOtp(adminId, { otp }) {
    const admin = await adminRepo.findById(adminId);
    if (!admin || !admin.isActive) {
      throw new AppError(MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    const result = await emailOtpService.verifyOtp({
      email: admin.email,
      purpose: EMAIL_OTP_PURPOSE.ADMIN_CHANGE_PASSWORD,
      otp,
    });

    return {
      verificationToken: result.emailVerificationToken,
      expiresInSeconds: result.expiresInSeconds,
    };
  }

  async changePassword(adminId, { newPassword, otp, verificationToken }) {
    const admin = await adminRepo.findById(adminId);

    if (!admin) {
      throw new AppError(MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    if (verificationToken) {
      await emailOtpService.assertVerifiedEmail({
        email: admin.email,
        purpose: EMAIL_OTP_PURPOSE.ADMIN_CHANGE_PASSWORD,
        emailVerificationToken: verificationToken,
      });
    } else {
      await emailOtpService.verifyAndConsumeOtp({
        email: admin.email,
        purpose: EMAIL_OTP_PURPOSE.ADMIN_CHANGE_PASSWORD,
        otp,
      });
    }

    const hashed = await hashPassword(newPassword);
    await adminRepo.updatePassword(admin.id, hashed);

    return true;
  }

  async requestChangeEmailCurrentOtp(adminId, { currentEmail }) {
    const admin = await adminRepo.findById(adminId);
    if (!admin || !admin.isActive) {
      throw new AppError(MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    const normalized = String(currentEmail || '').trim().toLowerCase();
    if (!normalized || normalized !== admin.email.toLowerCase()) {
      throw new AppError(
        'Entered email does not match your current admin email',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    return emailOtpService.sendOtp({
      email: admin.email,
      purpose: EMAIL_OTP_PURPOSE.ADMIN_CHANGE_EMAIL,
    });
  }

  async verifyChangeEmailCurrentOtp(adminId, { otp }) {
    const admin = await adminRepo.findById(adminId);
    if (!admin || !admin.isActive) {
      throw new AppError(MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    const result = await emailOtpService.verifyOtp({
      email: admin.email,
      purpose: EMAIL_OTP_PURPOSE.ADMIN_CHANGE_EMAIL,
      otp,
    });

    return {
      currentEmailToken: result.emailVerificationToken,
      expiresInSeconds: result.expiresInSeconds,
    };
  }

  async requestChangeEmailNewOtp(adminId, { currentEmailToken, newEmail }) {
    const admin = await adminRepo.findById(adminId);
    if (!admin || !admin.isActive) {
      throw new AppError(MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    await emailOtpService.checkVerifiedEmail({
      email: admin.email,
      purpose: EMAIL_OTP_PURPOSE.ADMIN_CHANGE_EMAIL,
      emailVerificationToken: currentEmailToken,
    });

    const normalizedNewEmail = String(newEmail || '').trim().toLowerCase();
    if (!normalizedNewEmail) {
      throw new AppError('New email is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (normalizedNewEmail === admin.email.toLowerCase()) {
      throw new AppError(
        'New email must be different from your current email',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const existing = await adminRepo.findByEmail(normalizedNewEmail);
    if (existing && existing.id !== admin.id) {
      throw new AppError(
        'An account with this email already exists',
        HTTP_STATUS.CONFLICT
      );
    }

    return emailOtpService.sendOtp({
      email: normalizedNewEmail,
      purpose: EMAIL_OTP_PURPOSE.ADMIN_CHANGE_EMAIL,
    });
  }

  async changeEmail(adminId, { currentEmailToken, newEmail, otp }) {
    const admin = await adminRepo.findById(adminId);
    if (!admin || !admin.isActive) {
      throw new AppError(MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    const normalizedNewEmail = String(newEmail || '').trim().toLowerCase();
    if (!normalizedNewEmail) {
      throw new AppError('New email is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (normalizedNewEmail === admin.email.toLowerCase()) {
      throw new AppError(
        'New email must be different from your current email',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const existing = await adminRepo.findByEmail(normalizedNewEmail);
    if (existing && existing.id !== admin.id) {
      throw new AppError(
        'An account with this email already exists',
        HTTP_STATUS.CONFLICT
      );
    }

    // 1. Verify & consume current email verification token
    await emailOtpService.assertVerifiedEmail({
      email: admin.email,
      purpose: EMAIL_OTP_PURPOSE.ADMIN_CHANGE_EMAIL,
      emailVerificationToken: currentEmailToken,
    });

    // 2. Verify & consume 6-digit OTP sent to the new email (prevents fake emails)
    await emailOtpService.verifyAndConsumeOtp({
      email: normalizedNewEmail,
      purpose: EMAIL_OTP_PURPOSE.ADMIN_CHANGE_EMAIL,
      otp,
    });

    await adminRepo.update(admin.id, { email: normalizedNewEmail });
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

  async forgotPassword(email) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const admin = await adminRepo.findByEmail(normalizedEmail);

    // Always return success message to prevent email enumeration
    if (!admin || !admin.isActive) {
      return { message: AUTH_MESSAGES.FORGOT_PASSWORD_SENT };
    }

    const otpResult = await emailOtpService.sendOtp({
      email: admin.email,
      purpose: EMAIL_OTP_PURPOSE.ADMIN_FORGOT_PASSWORD,
    });

    return {
      message: AUTH_MESSAGES.FORGOT_PASSWORD_SENT,
      expiresInSeconds: otpResult.expiresInSeconds,
    };
  }

  async verifyForgotPasswordOtp({ email, otp }) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const admin = await adminRepo.findByEmail(normalizedEmail);

    if (!admin || !admin.isActive) {
      throw new AppError(
        'Invalid or expired verification code',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const result = await emailOtpService.verifyOtp({
      email: admin.email,
      purpose: EMAIL_OTP_PURPOSE.ADMIN_FORGOT_PASSWORD,
      otp,
    });

    return {
      resetToken: result.emailVerificationToken,
      expiresInSeconds: result.expiresInSeconds,
    };
  }

  async resetPassword({ email, otp, resetToken, newPassword }) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const admin = await adminRepo.findByEmail(normalizedEmail);

    if (!admin || !admin.isActive) {
      throw new AppError(
        'Invalid or expired verification code',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    if (resetToken) {
      await emailOtpService.assertVerifiedEmail({
        email: admin.email,
        purpose: EMAIL_OTP_PURPOSE.ADMIN_FORGOT_PASSWORD,
        emailVerificationToken: resetToken,
      });
    } else {
      await emailOtpService.verifyAndConsumeOtp({
        email: admin.email,
        purpose: EMAIL_OTP_PURPOSE.ADMIN_FORGOT_PASSWORD,
        otp,
      });
    }

    const hashed = await hashPassword(newPassword);
    await adminRepo.updatePassword(admin.id, hashed);
    await adminRepo.clearPasswordReset(admin.id);

    return true;
  }
}

export default new AuthService();
