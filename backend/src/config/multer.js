import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { env } from './env.js';
import {
  UPLOAD_LIMITS,
  UPLOAD_FOLDERS,
  UPLOAD_MESSAGES,
} from '../constants/index.js';
import {
  IMAGE_MIME_TYPES,
  DOCUMENT_MIME_TYPES,
  RESUME_MIME_TYPES,
  SRS_MIME_TYPES,
  ENQUIRY_ATTACHMENT_MIME_TYPES,
  validateFileType,
  generateUniqueFilename,
  sanitizeFilename,
} from '../utils/fileValidator.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS } from '../constants/index.js';

const uploadsRoot = path.resolve(process.cwd(), env.uploadPath);

const ensureDirSync = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

/**
 * Memory storage — used for images (Sharp processes buffer before disk write).
 */
export const memoryStorage = multer.memoryStorage();

/**
 * Disk storage for documents/resumes/srs into a target folder.
 */
export const createDiskStorage = (folder) => {
  const dest = path.join(uploadsRoot, folder);
  ensureDirSync(dest);

  return multer.diskStorage({
    destination(_req, _file, cb) {
      ensureDirSync(dest);
      cb(null, dest);
    },
    filename(_req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const prefix = folder.replace(/s$/, '') || 'file';
      cb(null, generateUniqueFilename(prefix, ext));
    },
  });
};

/**
 * Build a Multer fileFilter from a MIME allow-map.
 */
const createFileFilter = (mimeMap, label) => (_req, file, cb) => {
  const result = validateFileType(file, mimeMap);

  if (!result.valid) {
    return cb(
      new AppError(
        result.message || `${UPLOAD_MESSAGES.INVALID_TYPE} for ${label}`,
        HTTP_STATUS.BAD_REQUEST
      ),
      false
    );
  }

  // Attach sanitized original name for downstream use
  file.sanitizedOriginalName = sanitizeFilename(file.originalname);
  cb(null, true);
};

/**
 * Image uploader — memory storage, 5MB limit.
 * Field name: "file"
 */
export const imageUpload = multer({
  storage: memoryStorage,
  limits: { fileSize: UPLOAD_LIMITS.IMAGE, files: 1 },
  fileFilter: createFileFilter(IMAGE_MIME_TYPES, 'images'),
});

/**
 * Document uploader — disk storage, 20MB limit.
 */
export const documentUpload = multer({
  storage: createDiskStorage(UPLOAD_FOLDERS.DOCUMENTS),
  limits: { fileSize: UPLOAD_LIMITS.DOCUMENT, files: 1 },
  fileFilter: createFileFilter(DOCUMENT_MIME_TYPES, 'documents'),
});

/**
 * Resume uploader — disk storage, 10MB limit.
 */
export const resumeUpload = multer({
  storage: createDiskStorage(UPLOAD_FOLDERS.RESUMES),
  limits: { fileSize: UPLOAD_LIMITS.RESUME, files: 1 },
  fileFilter: createFileFilter(RESUME_MIME_TYPES, 'resumes'),
});

/**
 * Contact enquiry attachment uploader — PDF/DOC/DOCX/images, 10MB.
 */
export const enquiryUpload = multer({
  storage: createDiskStorage(UPLOAD_FOLDERS.ENQUIRIES),
  limits: { fileSize: UPLOAD_LIMITS.ENQUIRY, files: 1 },
  fileFilter: createFileFilter(ENQUIRY_ATTACHMENT_MIME_TYPES, 'enquiries'),
});

/**
 * SRS / quotation document uploader — disk storage, 20MB limit.
 */
export const srsUpload = multer({
  storage: createDiskStorage(UPLOAD_FOLDERS.SRS),
  limits: { fileSize: UPLOAD_LIMITS.SRS, files: 1 },
  fileFilter: createFileFilter(SRS_MIME_TYPES, 'srs'),
});

/**
 * Generic single-file middleware factory.
 * @param {'image'|'document'|'resume'|'enquiry'|'srs'} type
 */
export const getUploader = (type) => {
  const map = {
    image: imageUpload,
    document: documentUpload,
    resume: resumeUpload,
    enquiry: enquiryUpload,
    srs: srsUpload,
  };

  const uploader = map[type];
  if (!uploader) {
    throw new Error(`Unknown upload type: ${type}`);
  }

  return uploader.single('file');
};

export default {
  imageUpload,
  documentUpload,
  resumeUpload,
  enquiryUpload,
  srsUpload,
  getUploader,
  memoryStorage,
  createDiskStorage,
};
