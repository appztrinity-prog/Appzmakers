import { AppError } from '../helpers/AppError.js';
import { errorResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';
import { env } from '../config/env.js';
import logger from '../utils/logger.js';

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (req, _res, next) => {
  next(
    new AppError(
      `Route ${req.method} ${req.originalUrl} not found`,
      HTTP_STATUS.NOT_FOUND
    )
  );
};

/**
 * Global error handler
 */
export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER;
  let message = err.message || MESSAGES.INTERNAL_ERROR;
  let errors = err.errors || null;

  // Sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    statusCode = HTTP_STATUS.UNPROCESSABLE;
    message = MESSAGES.VALIDATION_ERROR;
    errors = err.errors?.map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // Sequelize unique constraint
  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = HTTP_STATUS.CONFLICT;
    message = 'A record with this value already exists';
    errors = err.errors?.map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // Sequelize foreign key
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    message = 'Related resource not found or constraint violation';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    message = 'Token has expired';
  }

  // CORS errors
  if (err.message?.includes('not allowed by CORS')) {
    statusCode = HTTP_STATUS.FORBIDDEN;
  }

  // Log non-operational / server errors
  if (!err.isOperational || statusCode >= 500) {
    logger.error(message, {
      stack: err.stack,
      statusCode,
    });
  }

  return errorResponse(res, {
    message:
      env.isProduction && statusCode >= 500
        ? MESSAGES.INTERNAL_ERROR
        : message,
    statusCode,
    errors:
      env.isProduction && statusCode >= 500 ? null : errors,
  });
};

export default { notFoundHandler, errorHandler };
