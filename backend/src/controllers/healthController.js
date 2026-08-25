import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { getDatabaseStatus } from '../config/database.js';
import { createMailTransporter, getMailConfig } from '../config/mail.js';
import { env } from '../config/env.js';
import { HTTP_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

/**
 * GET /api/health
 */
export const getHealth = asyncHandler(async (_req, res) => {
  const database = await getDatabaseStatus();
  const uptimeSeconds = Math.floor(process.uptime());
  const isConnected = database === 'Connected';

  return successResponse(res, {
    message: isConnected ? 'Health check successful' : 'Database unreachable',
    statusCode: isConnected ? HTTP_STATUS.OK : HTTP_STATUS.SERVICE_UNAVAILABLE,
    data: {
      database,
      host: env.db.host,
      databaseName: env.db.name,
      uptime: `${uptimeSeconds}s`,
      uptimeSeconds,
      environment: env.nodeEnv,
      timestamp: new Date().toISOString(),
    },
  });
});

/**
 * GET /api/health/smtp
 * Tests the SMTP transporter connection and returns configuration details.
 */
export const getSmtpHealth = asyncHandler(async (_req, res) => {
  const configured = Boolean(env.smtp.host && env.smtp.user);
  const mailConfig = getMailConfig();

  if (!configured) {
    return successResponse(res, {
      message: 'SMTP not configured',
      statusCode: HTTP_STATUS.OK,
      data: {
        configured: false,
        connected: false,
        host: env.smtp.host || null,
        port: env.smtp.port,
        from: mailConfig.from || null,
        timestamp: new Date().toISOString(),
      },
    });
  }

  const transporter = createMailTransporter();
  if (!transporter) {
    return successResponse(res, {
      message: 'SMTP transporter could not be created',
      statusCode: HTTP_STATUS.SERVICE_UNAVAILABLE,
      data: {
        configured: true,
        connected: false,
        host: env.smtp.host,
        port: env.smtp.port,
        from: mailConfig.from || null,
        timestamp: new Date().toISOString(),
      },
    });
  }

  try {
    await transporter.verify();
    logger.info('SMTP connection verified successfully');
    return successResponse(res, {
      message: 'SMTP connection verified successfully',
      statusCode: HTTP_STATUS.OK,
      data: {
        configured: true,
        connected: true,
        host: env.smtp.host,
        port: env.smtp.port,
        from: mailConfig.from || null,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('SMTP connection verification failed:', error.message);
    return successResponse(res, {
      message: 'SMTP connection failed',
      statusCode: HTTP_STATUS.SERVICE_UNAVAILABLE,
      data: {
        configured: true,
        connected: false,
        host: env.smtp.host,
        port: env.smtp.port,
        from: mailConfig.from || null,
        error: error.message,
        timestamp: new Date().toISOString(),
      },
    });
  }
});

export default { getHealth, getSmtpHealth };
