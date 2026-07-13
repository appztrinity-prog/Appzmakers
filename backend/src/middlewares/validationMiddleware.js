import { validationResult } from 'express-validator';
import { validationResponse } from '../helpers/responseHelper.js';

/**
 * Runs express-validator checks and returns a standardized response on failure
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
      value: err.value,
    }));

    return validationResponse(res, { errors: formatted });
  }

  next();
};

export default validate;
