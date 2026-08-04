import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

/**
 * Standardized success response
 */
export const successResponse = (
  res,
  {
    message = MESSAGES.SUCCESS,
    data = null,
    statusCode = HTTP_STATUS.OK,
    meta = null,
  } = {}
) => {
  const payload = {
    success: true,
    message,
    ...(data !== null && { data }),
    ...(meta && { meta }),
  };

  return res.status(statusCode).json(payload);
};

/**
 * Standardized error response
 */
export const errorResponse = (
  res,
  {
    message = MESSAGES.INTERNAL_ERROR,
    statusCode = HTTP_STATUS.INTERNAL_SERVER,
    errors = null,
  } = {}
) => {
  const payload = {
    success: false,
    message,
    ...(errors && { errors }),
  };

  return res.status(statusCode).json(payload);
};

/**
 * Standardized validation error response
 */
export const validationResponse = (
  res,
  {
    message = MESSAGES.VALIDATION_ERROR,
    errors = [],
  } = {}
) => {
  return res.status(HTTP_STATUS.UNPROCESSABLE).json({
    success: false,
    message,
    errors,
  });
};

export default {
  successResponse,
  errorResponse,
  validationResponse,
};
