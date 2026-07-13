import logger from '../utils/logger.js';

/**
 * Custom request logger middleware
 * Logs method, URL, IP, and response time
 */
export const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      ip: req.ip || req.connection?.remoteAddress,
      duration: `${duration}ms`,
      userAgent: req.get('user-agent'),
    };

    if (res.statusCode >= 400) {
      logger.warn(
        `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`,
        logData
      );
    } else {
      logger.info(
        `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`
      );
    }
  });

  next();
};

export default requestLogger;
