/**
 * Legacy re-export — prefer importing from `src/config/multer.js`.
 */
export {
  imageUpload,
  documentUpload,
  resumeUpload,
  srsUpload,
  getUploader,
  memoryStorage,
  createDiskStorage,
} from './multer.js';

export { default } from './multer.js';
