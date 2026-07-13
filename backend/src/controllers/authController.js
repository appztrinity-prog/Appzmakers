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
 * POST /api/auth/forgot-password
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email);

  return successResponse(res, {
    message: result.message,
    data: result.resetUrl ? { resetUrl: result.resetUrl } : null,
  });
});

/**
 * POST /api/auth/reset-password
 */
export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword({
    token: req.body.token,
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
  changePassword,
  forgotPassword,
  resetPassword,
};
