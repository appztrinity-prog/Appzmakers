import authService from '../services/authService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { AUTH_MESSAGES, HTTP_STATUS } from '../constants/index.js';
import { env } from '../config/env.js';

const TOKEN_COOKIE = 'token';

const setTokenCookie = (res, token) => {
  res.cookie(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const clearTokenCookie = (res) => {
  res.clearCookie(TOKEN_COOKIE, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'strict',
  });
};

/**
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { token, admin } = await authService.login(req.body);

  setTokenCookie(res, token);

  return successResponse(res, {
    message: AUTH_MESSAGES.LOGIN_SUCCESS,
    data: { token, admin },
  });
});

/**
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (_req, res) => {
  clearTokenCookie(res);

  return successResponse(res, {
    message: AUTH_MESSAGES.LOGOUT_SUCCESS,
    data: null,
  });
});

/**
 * GET /api/auth/profile
 */
export const getProfile = asyncHandler(async (req, res) => {
  const profile = await authService.getProfile(req.user.id);

  return successResponse(res, {
    message: AUTH_MESSAGES.PROFILE_FETCHED,
    data: profile,
  });
});

/**
 * POST /api/auth/change-password/request-otp
 */
export const requestChangePasswordOtp = asyncHandler(async (req, res) => {
  const data = await authService.requestChangePasswordOtp(req.user.id, req.body);

  return successResponse(res, {
    message: 'Verification code sent to your email',
    data,
  });
});

/**
 * POST /api/auth/change-password/verify-otp
 */
export const verifyChangePasswordOtp = asyncHandler(async (req, res) => {
  const data = await authService.verifyChangePasswordOtp(req.user.id, req.body);

  return successResponse(res, {
    message: 'Verification code verified',
    data,
  });
});

/**
 * PUT /api/auth/change-password
 */
export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user.id, req.body);

  clearTokenCookie(res);

  return successResponse(res, {
    message: AUTH_MESSAGES.PASSWORD_CHANGED,
    data: null,
  });
});

/**
 * POST /api/auth/change-email/request-current-otp
 */
export const requestChangeEmailCurrentOtp = asyncHandler(async (req, res) => {
  const data = await authService.requestChangeEmailCurrentOtp(req.user.id, req.body);

  return successResponse(res, {
    message: 'Verification code sent to your current email',
    data,
  });
});

/**
 * POST /api/auth/change-email/verify-current-otp
 */
export const verifyChangeEmailCurrentOtp = asyncHandler(async (req, res) => {
  const data = await authService.verifyChangeEmailCurrentOtp(req.user.id, req.body);

  return successResponse(res, {
    message: 'Current email verified',
    data,
  });
});

/**
 * POST /api/auth/change-email/request-new-otp
 */
export const requestChangeEmailNewOtp = asyncHandler(async (req, res) => {
  const data = await authService.requestChangeEmailNewOtp(req.user.id, req.body);

  return successResponse(res, {
    message: 'Verification code sent to your new email',
    data,
  });
});

/**
 * PUT /api/auth/change-email
 */
export const changeEmail = asyncHandler(async (req, res) => {
  const { token, admin } = await authService.changeEmail(req.user.id, req.body);

  setTokenCookie(res, token);

  return successResponse(res, {
    message: AUTH_MESSAGES.EMAIL_CHANGED,
    data: { token, admin },
  });
});

/**
 * POST /api/auth/forgot-password
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email);

  return successResponse(res, {
    message: result.message,
    data: result.expiresInSeconds ? { expiresInSeconds: result.expiresInSeconds } : null,
  });
});

/**
 * POST /api/auth/forgot-password/verify-otp
 */
export const verifyForgotPasswordOtp = asyncHandler(async (req, res) => {
  const data = await authService.verifyForgotPasswordOtp({
    email: req.body.email,
    otp: req.body.otp,
  });

  return successResponse(res, {
    message: 'Verification code verified',
    data,
  });
});

/**
 * POST /api/auth/reset-password
 */
export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword({
    email: req.body.email,
    otp: req.body.otp,
    resetToken: req.body.resetToken,
    newPassword: req.body.newPassword,
  });

  return successResponse(res, {
    message: AUTH_MESSAGES.RESET_PASSWORD_SUCCESS,
    statusCode: HTTP_STATUS.OK,
    data: null,
  });
});

export default {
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
};
