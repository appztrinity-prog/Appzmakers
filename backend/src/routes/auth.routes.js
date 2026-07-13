import { Router } from 'express';
import {
  login,
  logout,
  getProfile,
  changePassword,
  forgotPassword,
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
  changePasswordValidator,
  forgotPasswordValidator,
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

// PUT /api/auth/change-password
router.put(
  '/change-password',
  authenticate,
  changePasswordValidator,
  validate,
  changePassword
);

// POST /api/auth/forgot-password
router.post(
  '/forgot-password',
  authRateLimiter,
  forgotPasswordValidator,
  validate,
  forgotPassword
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
