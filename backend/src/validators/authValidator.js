import { body } from 'express-validator';
import { emailField, passwordField } from './common.validators.js';

export const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Valid email is required')
    .customSanitizer((value) => String(value || '').trim().toLowerCase()),
  body('password')
    .trim()
    .notEmpty()
    .withMessage('Password is required'),
];

export const requestChangePasswordOtpValidator = [
  emailField('currentEmail'),
];

export const verifyChangePasswordOtpValidator = [
  body('otp')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('A valid 6-digit verification code is required'),
];

export const changePasswordValidator = [
  body('verificationToken')
    .optional({ values: 'falsy' })
    .isString(),
  body('otp')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('A valid 6-digit verification code is required'),
  body().custom((_, { req }) => {
    if (!req.body.verificationToken && !req.body.otp) {
      throw new Error('OTP verification is required');
    }
    return true;
  }),
  passwordField('newPassword'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('Confirm password is required')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('New password and confirm password do not match');
      }
      return true;
    }),
];

export const requestChangeEmailCurrentOtpValidator = [
  emailField('currentEmail'),
];

export const verifyChangeEmailCurrentOtpValidator = [
  body('otp')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('A valid 6-digit verification code is required'),
];

export const requestChangeEmailNewOtpValidator = [
  body('currentEmailToken')
    .notEmpty()
    .withMessage('Current email verification is required'),
  emailField('newEmail'),
];

export const changeEmailValidator = [
  body('currentEmailToken')
    .notEmpty()
    .withMessage('Current email verification is required'),
  emailField('newEmail'),
  body('otp')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('A valid 6-digit verification code is required'),
];

export const forgotPasswordValidator = [emailField('email')];

export const verifyForgotPasswordOtpValidator = [
  emailField('email'),
  body('otp')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('A valid 6-digit verification code is required'),
];

export const resetPasswordValidator = [
  emailField('email'),
  body('resetToken')
    .optional({ values: 'falsy' })
    .isString(),
  body('otp')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('A valid 6-digit verification code is required'),
  body().custom((_, { req }) => {
    if (!req.body.resetToken && !req.body.otp) {
      throw new Error('OTP verification is required');
    }
    return true;
  }),
  passwordField('newPassword'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('Confirm password is required')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('New password and confirm password do not match');
      }
      return true;
    }),
];

export default {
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
};
