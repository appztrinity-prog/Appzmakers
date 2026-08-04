/**
 * Reusable upload helpers for use across modules.
 * Prefer these over calling Multer directly in controllers.
 */
export {
  deleteFile,
  fileExists,
  generateUniqueFilename,
  buildFileUrl,
  processImageBuffer,
  saveDocumentFile,
  resolveSafePath,
  getUploadsRoot,
  getFolderPath,
  ensureDir,
} from './imageHelper.js';

import uploadService from '../services/uploadService.js';

/** @see UploadService.uploadImage */
export const uploadImage = (file, options) =>
  uploadService.uploadImage(file, options);

/** @see UploadService.uploadDocument */
export const uploadDocument = (file, options) =>
  uploadService.uploadDocument(file, options);

/** @see UploadService.uploadResume */
export const uploadResume = (file, options) =>
  uploadService.uploadResume(file, options);

/** @see UploadService.uploadSrs */
export const uploadSrs = (file, options) =>
  uploadService.uploadSrs(file, options);

export default {
  uploadImage,
  uploadDocument,
  uploadResume,
  uploadSrs,
};
