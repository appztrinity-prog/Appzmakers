import { createMailTransporter, getMailConfig } from '../config/mail.js';
import { env } from '../config/env.js';
import logger from '../utils/logger.js';

/**
 * Send a password reset email.
 * Falls back to logging the reset URL when SMTP is not configured.
 */
export const sendPasswordResetEmail = async ({ email, fullName, resetToken }) => {
  const resetUrl = `${env.app.frontendUrl}/reset-password?token=${resetToken}`;
  const transporter = createMailTransporter();
  const mailConfig = getMailConfig();

  const mailOptions = {
    from: mailConfig.from,
    to: email,
    subject: 'AppZ Makers — Password Reset Request',
    html: `
      <p>Hello ${fullName},</p>
      <p>You requested a password reset for your AppZ Makers admin account.</p>
      <p><a href="${resetUrl}">Reset your password</a></p>
      <p>This link expires in ${env.jwt.resetExpire}.</p>
      <p>If you did not request this, please ignore this email.</p>
    `,
    text: `Reset your password: ${resetUrl}\nThis link expires in ${env.jwt.resetExpire}.`,
  };

  if (!transporter) {
    logger.warn('SMTP not configured — password reset URL (dev only):', resetUrl);
    return { sent: false, resetUrl: env.isDevelopment ? resetUrl : undefined };
  }

  try {
    await transporter.sendMail(mailOptions);
    logger.info(`Password reset email sent to ${email}`);
    return { sent: true };
  } catch (error) {
    logger.error('Failed to send password reset email:', error.message);
    return {
      sent: false,
      resetUrl: env.isDevelopment ? resetUrl : undefined,
    };
  }
};

export default { sendPasswordResetEmail };
