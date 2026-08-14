import multer from 'multer';
import { getUploader } from '../config/multer.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, UPLOAD_MESSAGES, UPLOAD_LIMITS } from '../constants/index.js';

/**
 * Wrap Multer single-file upload and map errors to AppError.
 * @param {'image'|'document'|'resume'|'enquiry'|'srs'} type
 */
export const uploadSingle = (type) => {
  const middleware = getUploader(type);

  return (req, res, next) => {
    middleware(req, res, (err) => {
      if (!err) return next();

      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          const limits = {
            image: UPLOAD_LIMITS.IMAGE,
            document: UPLOAD_LIMITS.DOCUMENT,
            resume: UPLOAD_LIMITS.RESUME,
            enquiry: UPLOAD_LIMITS.ENQUIRY,
            srs: UPLOAD_LIMITS.SRS,
          };
          const maxMb = Math.round((limits[type] || UPLOAD_LIMITS.IMAGE) / (1024 * 1024));
          return next(
            new AppError(
              `${UPLOAD_MESSAGES.TOO_LARGE}. Maximum allowed size is ${maxMb}MB`,
              HTTP_STATUS.BAD_REQUEST
            )
          );
        }

        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return next(
            new AppError(
              'Unexpected file field. Use form field name "file"',
              HTTP_STATUS.BAD_REQUEST
            )
          );
        }

        return next(new AppError(err.message, HTTP_STATUS.BAD_REQUEST));
      }

      if (err instanceof AppError) {
        return next(err);
      }

      return next(
        new AppError(err.message || UPLOAD_MESSAGES.INVALID_TYPE, HTTP_STATUS.BAD_REQUEST)
      );
    });
  };
};

/**
 * Require that req.file exists after Multer runs.
 */
export const requireFile = (req, _res, next) => {
  if (!req.file) {
    return next(new AppError(UPLOAD_MESSAGES.NO_FILE, HTTP_STATUS.BAD_REQUEST));
  }
  next();
};

/**
 * For job apply: accept either an uploaded resume file or resumeUrl in body.
 */
export const requireResumeOrUrl = (req, _res, next) => {
  const hasFile = Boolean(req.file);
  const hasUrl =
    typeof req.body?.resumeUrl === 'string' &&
    req.body.resumeUrl.trim().length > 0;

  if (!hasFile && !hasUrl) {
    return next(
      new AppError(
        'Resume is required (upload file field "file" or provide resumeUrl)',
        HTTP_STATUS.BAD_REQUEST
      )
    );
  }
  next();
};

export default {
  uploadSingle,
  requireFile,
  requireResumeOrUrl,
};
