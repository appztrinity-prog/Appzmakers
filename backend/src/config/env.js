import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const requiredVars = ['DB_HOST', 'DB_NAME', 'DB_USER', 'JWT_SECRET'];

const missing = requiredVars.filter((key) => !process.env[key]);

if (missing.length > 0 && process.env.NODE_ENV === 'production') {
  throw new Error(
    `Missing required environment variables: ${missing.join(', ')}`
  );
}

export const env = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV !== 'production',

  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    name: process.env.DB_NAME || 'appz_makers',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'dev_secret_change_me',
    expire: process.env.JWT_EXPIRE || '7d',
    resetExpire: process.env.JWT_RESET_EXPIRE || '1h',
  },

  app: {
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    apiUrl:
      process.env.API_URL ||
      `http://localhost:${parseInt(process.env.PORT, 10) || 5000}`,
  },

  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    fromName: process.env.SMTP_FROM_NAME || '',
    fromEmail: process.env.SMTP_FROM_EMAIL || '',
    from: process.env.SMTP_FROM || 'AppZ Makers <noreply@appzmakers.com>',
  },

  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
    redirectUri: process.env.GOOGLE_REDIRECT_URI || '',
    calendarId: process.env.GOOGLE_CALENDAR_ID || 'primary',
  },

  /** IANA timezone for business calendar events (e.g. Asia/Colombo) */
  businessTimezone:
    process.env.BUSINESS_TIMEZONE ||
    process.env.APP_TIMEZONE ||
    'Asia/Colombo',

  whatsapp: {
    apiKey: process.env.WHATSAPP_API_KEY,
  },

  uploadPath: process.env.UPLOAD_PATH || 'uploads',

  turnstile: {
    secretKey: process.env.TURNSTILE_SECRET || process.env.TURNSTILE_SECRET_KEY || '',
  },

  corsOrigin: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
    : ['http://localhost:3000'],

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || (process.env.NODE_ENV === 'production' ? 1000 : 10000),
  },
};

export default env;
