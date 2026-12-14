import { Router } from 'express';
import {
  login,
  logout,
  getProfile,
  requestChangePasswordOtp,
  verifyChangePasswordOtp,
  changePassword,
  requestChangeEmailCurrentOtp,
  verifyChangeEmailCurrentOtp,
  requestChangeEmailNewOtp,
  changeEmail,
  forgotPassword,
  verifyForgotPasswordOtp,
  resetPassword,
} from '../controllers/authController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validationMiddleware.js';
import {
  loginRateLimiter,
  authRateLimiter,
} from '../middlewares/rateLimiter.js';
import {
  loginValidator,
  requestChangePasswordOtpValidator,
  verifyChangePasswordOtpValidator,
  changePasswordValidator,
  requestChangeEmailCurrentOtpValidator,
  verifyChangeEmailCurrentOtpValidator,
  requestChangeEmailNewOtpValidator,
  changeEmailValidator,
  forgotPasswordValidator,
  verifyForgotPasswordOtpValidator,
  resetPasswordValidator,
} from '../validators/authValidator.js';

const router = Router();

// POST /api/auth/login
router.post(
  '/login',
  loginRateLimiter,
  loginValidator,
  validate,
  login
);

// POST /api/auth/logout
router.post('/logout', authenticate, logout);

// GET /api/auth/profile
router.get('/profile', authenticate, getProfile);

// POST /api/auth/change-password/request-otp
router.post(
  '/change-password/request-otp',
  authenticate,
  authRateLimiter,
  requestChangePasswordOtpValidator,
  validate,
  requestChangePasswordOtp
);

// POST /api/auth/change-password/verify-otp
router.post(
  '/change-password/verify-otp',
  authenticate,
  authRateLimiter,
  verifyChangePasswordOtpValidator,
  validate,
  verifyChangePasswordOtp
);

// PUT /api/auth/change-password
router.put(
  '/change-password',
  authenticate,
  changePasswordValidator,
  validate,
  changePassword
);

// POST /api/auth/change-email/request-current-otp
router.post(
  '/change-email/request-current-otp',
  authenticate,
  authRateLimiter,
  requestChangeEmailCurrentOtpValidator,
  validate,
  requestChangeEmailCurrentOtp
);

// POST /api/auth/change-email/verify-current-otp
router.post(
  '/change-email/verify-current-otp',
  authenticate,
  authRateLimiter,
  verifyChangeEmailCurrentOtpValidator,
  validate,
  verifyChangeEmailCurrentOtp
);

// POST /api/auth/change-email/request-new-otp
router.post(
  '/change-email/request-new-otp',
  authenticate,
  authRateLimiter,
  requestChangeEmailNewOtpValidator,
  validate,
  requestChangeEmailNewOtp
);

// PUT /api/auth/change-email
router.put(
  '/change-email',
  authenticate,
  changeEmailValidator,
  validate,
  changeEmail
);

// POST /api/auth/forgot-password
router.post(
  '/forgot-password',
  authRateLimiter,
  forgotPasswordValidator,
  validate,
  forgotPassword
);

// POST /api/auth/forgot-password/verify-otp
router.post(
  '/forgot-password/verify-otp',
  authRateLimiter,
  verifyForgotPasswordOtpValidator,
  validate,
  verifyForgotPasswordOtp
);

// POST /api/auth/reset-password
router.post(
  '/reset-password',
  authRateLimiter,
  resetPasswordValidator,
  validate,
  resetPassword
);

export default router;
