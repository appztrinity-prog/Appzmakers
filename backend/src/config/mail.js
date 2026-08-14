import nodemailer from 'nodemailer';
import { env } from './env.js';
import logger from '../utils/logger.js';

let transporter = null;

export const createMailTransporter = () => {
  if (transporter) return transporter;

  if (!env.smtp.host || !env.smtp.user) {
    logger.warn('SMTP not configured — email sending will be disabled');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });

  return transporter;
};

export const getMailConfig = () => {
  const from =
    env.smtp.fromName && env.smtp.fromEmail
      ? `"${env.smtp.fromName}" <${env.smtp.fromEmail}>`
      : env.smtp.from;

  return {
    from,
    host: env.smtp.host,
    port: env.smtp.port,
  };
};

export default { createMailTransporter, getMailConfig };
