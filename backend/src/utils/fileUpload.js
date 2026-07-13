/**
 * Legacy upload utilities — prefer the new upload module:
 * - config/multer.js
 * - helpers/imageHelper.js
 * - services/uploadService.js
 * - middlewares/uploadMiddleware.js
 */
import multer from 'multer';
import { getUploader } from '../config/multer.js';
import {
  processImageBuffer,
  deleteFile,
  fileExists,
  generateUniqueFilename,
  buildFileUrl,
} from '../helpers/imageHelper.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, UPLOAD_MESSAGES, UPLOAD_LIMITS } from '../constants/index.js';

/**
 * @deprecated Use getUploader() from config/multer.js
 */
export const createUploader = (category = 'image') => {
  const typeMap = {
    images: 'image',
    image: 'image',
    documents: 'document',
    document: 'document',
    resumes: 'resume',
    resume: 'resume',
    srs: 'srs',
  };
  return {
    single: (field = 'file') => getUploader(typeMap[category] || 'image'),
  };
};

export const processImage = processImageBuffer;
export { deleteFile, fileExists, generateUniqueFilename, buildFileUrl };

/**
 * Multer / upload error handler for use in Express error pipelines.
 */
export const handleUploadError = (err, _req, _res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(
        new AppError(
          `${UPLOAD_MESSAGES.TOO_LARGE}. Max ${Math.round(UPLOAD_LIMITS.IMAGE / (1024 * 1024))}MB for images`,
          HTTP_STATUS.BAD_REQUEST
        )
      );
    }
    return next(new AppError(err.message, HTTP_STATUS.BAD_REQUEST));
  }
  if (err) {
    return next(new AppError(err.message, HTTP_STATUS.BAD_REQUEST));
  }
  next();
};

export default {
  createUploader,
  processImage,
  deleteFile,
  fileExists,
  generateUniqueFilename,
  buildFileUrl,
  handleUploadError,
};
