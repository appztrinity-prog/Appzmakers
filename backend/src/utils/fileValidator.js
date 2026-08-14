import path from 'path';
import {
  UPLOAD_FOLDERS,
  IMAGE_FOLDERS,
  UPLOAD_LIMITS,
  UPLOAD_MESSAGES,
} from '../constants/index.js';

/** Image MIME → extensions */
export const IMAGE_MIME_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/svg+xml': ['.svg'],
};

/** Document MIME → extensions */
export const DOCUMENT_MIME_TYPES = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [
    '.docx',
  ],
};

export const RESUME_MIME_TYPES = { ...DOCUMENT_MIME_TYPES };

/** Quotation / SRS attachments — documents, archives, images */
export const SRS_MIME_TYPES = {
  ...DOCUMENT_MIME_TYPES,
  'application/zip': ['.zip'],
  'application/x-zip-compressed': ['.zip'],
  'application/x-rar-compressed': ['.rar'],
  'application/vnd.rar': ['.rar'],
  'application/octet-stream': ['.zip', '.rar'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};

/** Contact enquiry attachments — documents + common images */
export const ENQUIRY_ATTACHMENT_MIME_TYPES = {
  ...DOCUMENT_MIME_TYPES,
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};

const EXECUTABLE_EXTENSIONS = new Set([
  '.exe',
  '.bat',
  '.cmd',
  '.sh',
  '.ps1',
  '.js',
  '.mjs',
  '.cjs',
  '.php',
  '.py',
  '.rb',
  '.jar',
  '.dll',
  '.com',
  '.msi',
  '.vbs',
  '.wsf',
  '.scr',
]);

/**
 * Sanitize an original filename — strip path segments and unsafe chars.
 */
export const sanitizeFilename = (originalName = '') => {
  const base = path.basename(originalName).replace(/[^\w.\-() ]+/g, '_');
  return base.slice(0, 200) || 'file';
};

/**
 * Generate a unique, safe filename.
 * @example service-1724569871234.webp
 */
export const generateUniqueFilename = (prefix = 'file', extension = '') => {
  const safePrefix = String(prefix)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'file';

  const ext = extension.startsWith('.')
    ? extension.toLowerCase()
    : extension
      ? `.${extension.toLowerCase()}`
      : '';

  const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  return `${safePrefix}-${unique}${ext}`;
};

/**
 * Normalize and validate a folder name against the allow-list.
 */
export const validateFolder = (folder, { imageOnly = false } = {}) => {
  const normalized = String(folder || '')
    .toLowerCase()
    .trim()
    .replace(/\\/g, '/')
    .split('/')
    .filter(Boolean)[0];

  if (!normalized) {
    return { valid: false, message: UPLOAD_MESSAGES.INVALID_FOLDER };
  }

  // Block path traversal
  if (
    normalized.includes('..') ||
    normalized.includes('\0') ||
    path.isAbsolute(normalized)
  ) {
    return { valid: false, message: UPLOAD_MESSAGES.INVALID_FOLDER };
  }

  const allowed = imageOnly
    ? IMAGE_FOLDERS
    : Object.values(UPLOAD_FOLDERS);

  if (!allowed.includes(normalized)) {
    return {
      valid: false,
      message: `${UPLOAD_MESSAGES.INVALID_FOLDER}. Allowed: ${allowed.join(', ')}`,
    };
  }

  return { valid: true, folder: normalized };
};

/**
 * Validate file type against an allow-list of MIME → extensions.
 */
export const validateFileType = (file, allowedMimeMap) => {
  if (!file) {
    return { valid: false, message: UPLOAD_MESSAGES.NO_FILE };
  }

  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  if (EXECUTABLE_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      message: 'Executable files are not allowed',
    };
  }

  const allowedExts = allowedMimeMap[mime];

  if (!allowedExts) {
    return {
      valid: false,
      message: `${UPLOAD_MESSAGES.INVALID_TYPE}. Allowed MIME types: ${Object.keys(allowedMimeMap).join(', ')}`,
    };
  }

  if (!allowedExts.includes(ext)) {
    return {
      valid: false,
      message: `${UPLOAD_MESSAGES.INVALID_TYPE}. Expected extension: ${allowedExts.join(', ')}`,
    };
  }

  return { valid: true, extension: ext, mimeType: mime };
};

/**
 * Validate file size against a max byte limit.
 */
export const validateFileSize = (file, maxBytes) => {
  if (!file) {
    return { valid: false, message: UPLOAD_MESSAGES.NO_FILE };
  }

  if (file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return {
      valid: false,
      message: `${UPLOAD_MESSAGES.TOO_LARGE}. Maximum allowed size is ${maxMb}MB`,
    };
  }

  return { valid: true };
};

/**
 * Combined image validation (type + size).
 */
export const validateImage = (file) => {
  const type = validateFileType(file, IMAGE_MIME_TYPES);
  if (!type.valid) return type;
  return validateFileSize(file, UPLOAD_LIMITS.IMAGE);
};

/**
 * Combined document validation.
 */
export const validateDocument = (file) => {
  const type = validateFileType(file, DOCUMENT_MIME_TYPES);
  if (!type.valid) return type;
  return validateFileSize(file, UPLOAD_LIMITS.DOCUMENT);
};

/**
 * Combined resume validation.
 */
export const validateResume = (file) => {
  const type = validateFileType(file, RESUME_MIME_TYPES);
  if (!type.valid) return type;
  return validateFileSize(file, UPLOAD_LIMITS.RESUME);
};

/**
 * Contact enquiry attachment validation.
 */
export const validateEnquiryAttachment = (file) => {
  const type = validateFileType(file, ENQUIRY_ATTACHMENT_MIME_TYPES);
  if (!type.valid) return type;
  return validateFileSize(file, UPLOAD_LIMITS.ENQUIRY);
};

/**
 * Combined SRS validation.
 */
export const validateSrs = (file) => {
  const type = validateFileType(file, SRS_MIME_TYPES);
  if (!type.valid) return type;
  return validateFileSize(file, UPLOAD_LIMITS.SRS);
};

export default {
  sanitizeFilename,
  generateUniqueFilename,
  validateFolder,
  validateFileType,
  validateFileSize,
  validateImage,
  validateDocument,
  validateResume,
  validateEnquiryAttachment,
  validateSrs,
  IMAGE_MIME_TYPES,
  DOCUMENT_MIME_TYPES,
  ENQUIRY_ATTACHMENT_MIME_TYPES,
};
