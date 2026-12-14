import crypto from 'crypto';
import EmailOtpChallengeRepository from '../repositories/EmailOtpChallengeRepository.js';
import { sendProductRequestOtpEmail } from './emailService.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, EMAIL_OTP_PURPOSE } from '../constants/index.js';
import { hashResetToken, generateResetToken } from '../utils/password.js';
import { env } from '../config/env.js';
import logger from '../utils/logger.js';

const otpRepo = new EmailOtpChallengeRepository();

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const VERIFY_TOKEN_TTL_MS = 30 * 60 * 1000;
const MAX_VERIFY_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 60 * 1000;

/** Parse stored UTC date string/Date to epoch millis reliably across environments */
const toEpochMs = (dateVal) => {
  if (!dateVal) return 0;
  if (dateVal instanceof Date) return dateVal.getTime();
  if (typeof dateVal === 'number') return dateVal;
  const str = String(dateVal).trim();
  if (str.endsWith('Z')) return new Date(str).getTime();
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}/.test(str)) {
    return new Date(str.replace(' ', 'T') + 'Z').getTime();
  }
  return new Date(str).getTime();
};

const hashOtp = (otp) =>
  crypto.createHash('sha256').update(String(otp)).digest('hex');

const generateNumericOtp = () =>
  String(crypto.randomInt(100000, 1000000));

const normalizeEmail = (email) =>
  String(email || '')
    .trim()
    .toLowerCase();

const purposeForRequestType = (requestType) => {
  if (requestType === 'book_demo') return EMAIL_OTP_PURPOSE.PRODUCT_BOOK_DEMO;
  if (requestType === 'order_product') return EMAIL_OTP_PURPOSE.PRODUCT_ORDER;
  return null;
};

class EmailOtpService {
  resolvePurpose(purposeOrType) {
    const direct = Object.values(EMAIL_OTP_PURPOSE).includes(purposeOrType)
      ? purposeOrType
      : purposeForRequestType(purposeOrType);
    if (!direct) {
      throw new AppError('Invalid OTP purpose', HTTP_STATUS.BAD_REQUEST);
    }
    return direct;
  }

  async sendOtp({ email, purpose: purposeInput }) {
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) {
      throw new AppError('Email is required', HTTP_STATUS.BAD_REQUEST);
    }

    const purpose = this.resolvePurpose(purposeInput);

    const existing = await otpRepo.findLatestForEmailPurpose(
      normalizedEmail,
      purpose
    );
    if (existing?.createdAt) {
      const elapsed = Date.now() - toEpochMs(existing.createdAt);
      if (elapsed < RESEND_COOLDOWN_MS) {
        throw new AppError(
          'Please wait a minute before requesting another code',
          HTTP_STATUS.TOO_MANY_REQUESTS
        );
      }
    }

    const otp = generateNumericOtp();
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await otpRepo.create({
      email: normalizedEmail,
      purpose,
      otpHash: hashOtp(otp),
      attempts: 0,
      expiresAt,
      verifiedTokenHash: null,
      verifiedExpiresAt: null,
    });

    const mailResult = await sendProductRequestOtpEmail({
      email: normalizedEmail,
      otp,
      purpose,
    });

    if (!mailResult.sent && env.isDevelopment) {
      logger.warn(
        `[dev] Product request OTP for ${normalizedEmail}: ${otp} (purpose: ${purpose})`
      );
    }

    return {
      email: normalizedEmail,
      purpose,
      expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
      emailSent: mailResult.sent,
    };
  }

  async verifyOtp({ email, purpose: purposeInput, otp }) {
    const normalizedEmail = normalizeEmail(email);
    const purpose = this.resolvePurpose(purposeInput);
    const code = String(otp || '').trim();

    if (!/^\d{6}$/.test(code)) {
      throw new AppError('Enter the 6-digit verification code', HTTP_STATUS.BAD_REQUEST);
    }

    const challenge = await otpRepo.findLatestForEmailPurpose(
      normalizedEmail,
      purpose
    );
    if (!challenge) {
      throw new AppError('No verification code found. Request a new one.', HTTP_STATUS.BAD_REQUEST);
    }

    if (toEpochMs(challenge.expiresAt) < Date.now()) {
      throw new AppError('Verification code expired. Request a new one.', HTTP_STATUS.BAD_REQUEST);
    }

    if (challenge.attempts >= MAX_VERIFY_ATTEMPTS) {
      throw new AppError(
        'Too many failed attempts. Request a new verification code.',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const otpOk = hashOtp(code) === challenge.otpHash;
    if (!otpOk) {
      await challenge.update({ attempts: challenge.attempts + 1 });
      throw new AppError('Invalid verification code', HTTP_STATUS.BAD_REQUEST);
    }

    const emailVerificationToken = generateResetToken();
    const verifiedExpiresAt = new Date(Date.now() + VERIFY_TOKEN_TTL_MS);

    await challenge.update({
      verifiedTokenHash: hashResetToken(emailVerificationToken),
      verifiedExpiresAt,
    });

    return {
      email: normalizedEmail,
      purpose,
      emailVerificationToken,
      expiresInSeconds: Math.floor(VERIFY_TOKEN_TTL_MS / 1000),
    };
  }

  async checkVerifiedEmail({ email, purpose: purposeInput, emailVerificationToken }) {
    const normalizedEmail = normalizeEmail(email);
    const purpose = this.resolvePurpose(purposeInput);
    const token = String(emailVerificationToken || '').trim();

    if (!token) {
      throw new AppError('Email verification is required', HTTP_STATUS.BAD_REQUEST);
    }

    const challenge = await otpRepo.findLatestForEmailPurpose(
      normalizedEmail,
      purpose
    );
    if (
      !challenge?.verifiedTokenHash ||
      !challenge.verifiedExpiresAt ||
      hashResetToken(token) !== challenge.verifiedTokenHash
    ) {
      throw new AppError(
        'Email verification expired or invalid. Verify your email again.',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    if (toEpochMs(challenge.verifiedExpiresAt) < Date.now()) {
      throw new AppError(
        'Email verification expired. Verify your email again.',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    return challenge;
  }

  async assertVerifiedEmail({ email, purpose: purposeInput, emailVerificationToken }) {
    const challenge = await this.checkVerifiedEmail({
      email,
      purpose: purposeInput,
      emailVerificationToken,
    });

    await challenge.update({
      verifiedTokenHash: null,
      verifiedExpiresAt: null,
    });
  }

  /**
   * Verify a 6-digit OTP and immediately consume (invalidate) it so it cannot be reused.
   */
  async verifyAndConsumeOtp({ email, purpose: purposeInput, otp }) {
    const normalizedEmail = normalizeEmail(email);
    const purpose = this.resolvePurpose(purposeInput);
    const code = String(otp || '').trim();

    if (!/^\d{6}$/.test(code)) {
      throw new AppError('Enter the 6-digit verification code', HTTP_STATUS.BAD_REQUEST);
    }

    const challenge = await otpRepo.findLatestForEmailPurpose(
      normalizedEmail,
      purpose
    );
    if (!challenge) {
      throw new AppError('No verification code found. Request a new one.', HTTP_STATUS.BAD_REQUEST);
    }

    if (toEpochMs(challenge.expiresAt) < Date.now()) {
      throw new AppError('Verification code expired. Request a new one.', HTTP_STATUS.BAD_REQUEST);
    }

    if (challenge.attempts >= MAX_VERIFY_ATTEMPTS) {
      throw new AppError(
        'Too many failed attempts. Request a new verification code.',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const otpOk = hashOtp(code) === challenge.otpHash;
    if (!otpOk) {
      await challenge.update({ attempts: challenge.attempts + 1 });
      throw new AppError('Invalid verification code', HTTP_STATUS.BAD_REQUEST);
    }

    // Consume immediately so the same OTP cannot be replayed
    await challenge.update({
      expiresAt: new Date(0),
      verifiedTokenHash: null,
      verifiedExpiresAt: null,
    });

    return true;
  }
}

export default new EmailOtpService();
