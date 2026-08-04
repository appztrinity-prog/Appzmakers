/**
 * Centralized HTTP status codes
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER: 500,
  SERVICE_UNAVAILABLE: 503,
};

export const MESSAGES = {
  SUCCESS: 'Request successful',
  CREATED: 'Resource created successfully',
  UPDATED: 'Resource updated successfully',
  DELETED: 'Resource deleted successfully',
  NOT_FOUND: 'Resource not found',
  UNAUTHORIZED: 'Authentication required',
  FORBIDDEN: 'You do not have permission to perform this action',
  VALIDATION_ERROR: 'Validation failed',
  INTERNAL_ERROR: 'Internal server error',
  RATE_LIMIT: 'Too many requests, please try again later',
  DB_ERROR: 'Database operation failed',
};

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  CONTENT_MANAGER: 'content_manager',
  MANAGER: 'manager',
  STAFF: 'staff',
  CLIENT: 'client',
  USER: 'user',
};

/** All roles allowed to access the admin panel */
export const ADMIN_ROLES = [
  ROLES.SUPER_ADMIN,
  ROLES.ADMIN,
  ROLES.CONTENT_MANAGER,
];

export const AUTH_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logged out successfully',
  INVALID_CREDENTIALS: 'Invalid email or password',
  ACCOUNT_INACTIVE: 'Your account has been deactivated. Contact support.',
  PROFILE_FETCHED: 'Profile retrieved successfully',
  PASSWORD_CHANGED: 'Password changed successfully',
  CURRENT_PASSWORD_WRONG: 'Current password is incorrect',
  PASSWORD_MISMATCH: 'New password and confirm password do not match',
  FORGOT_PASSWORD_SENT:
    'If an account with that email exists, a password reset link has been sent',
  RESET_PASSWORD_SUCCESS: 'Password has been reset successfully',
  RESET_TOKEN_INVALID: 'Password reset token is invalid or has expired',
  TOKEN_REQUIRED: 'Authentication token is required',
  TOKEN_EXPIRED: 'Token has expired',
  TOKEN_INVALID: 'Invalid authentication token',
};

export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending',
  SUSPENDED: 'suspended',
};

export const PUBLISH_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
};

/** Service module status */
export const SERVICE_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  DRAFT: 'draft',
};

export const FORM_STATUS = {
  NEW: 'new',
  IN_PROGRESS: 'in_progress',
  CONTACTED: 'contacted',
  QUOTED: 'quoted',
  CLOSED: 'closed',
  REJECTED: 'rejected',
};

export const APPLICATION_STATUS = {
  NEW: 'new',
  REVIEWING: 'reviewing',
  SHORTLISTED: 'shortlisted',
  INTERVIEWED: 'interviewed',
  HIRED: 'hired',
  REJECTED: 'rejected',
};

export const EMPLOYMENT_TYPE = {
  FULL_TIME: 'full_time',
  PART_TIME: 'part_time',
  CONTRACT: 'contract',
  INTERNSHIP: 'internship',
  REMOTE: 'remote',
};

export const SETTING_TYPE = {
  STRING: 'string',
  NUMBER: 'number',
  BOOLEAN: 'boolean',
  JSON: 'json',
  TEXT: 'text',
};

/** Allowed upload destination folders (path-traversal safe) */
export const UPLOAD_FOLDERS = {
  IMAGES: 'images',
  SERVICES: 'services',
  PRODUCTS: 'products',
  BLOGS: 'blogs',
  EVENTS: 'events',
  TEAM: 'team',
  TESTIMONIALS: 'testimonials',
  FOUNDERS: 'founders',
  LOGOS: 'logos',
  DOCUMENTS: 'documents',
  RESUMES: 'resumes',
  QUOTATIONS: 'quotations',
  SRS: 'srs',
  TEMP: 'temp',
};

export const IMAGE_FOLDERS = [
  UPLOAD_FOLDERS.IMAGES,
  UPLOAD_FOLDERS.SERVICES,
  UPLOAD_FOLDERS.PRODUCTS,
  UPLOAD_FOLDERS.BLOGS,
  UPLOAD_FOLDERS.EVENTS,
  UPLOAD_FOLDERS.TEAM,
  UPLOAD_FOLDERS.TESTIMONIALS,
  UPLOAD_FOLDERS.FOUNDERS,
  UPLOAD_FOLDERS.LOGOS,
];

export const UPLOAD_LIMITS = {
  IMAGE: 5 * 1024 * 1024,
  DOCUMENT: 20 * 1024 * 1024,
  RESUME: 10 * 1024 * 1024,
  SRS: 20 * 1024 * 1024,
};

export const UPLOAD_MESSAGES = {
  UPLOADED: 'File uploaded successfully',
  DELETED: 'File deleted successfully',
  NO_FILE: 'No file uploaded',
  INVALID_TYPE: 'Unsupported file type',
  TOO_LARGE: 'File size exceeds the allowed limit',
  NOT_FOUND: 'File not found',
  INVALID_FOLDER: 'Invalid upload folder',
  PROCESSING_ERROR: 'Failed to process image',
  DISK_ERROR: 'Failed to save file to disk',
};

export default {
  HTTP_STATUS,
  MESSAGES,
  ROLES,
  ADMIN_ROLES,
  AUTH_MESSAGES,
  USER_STATUS,
  PUBLISH_STATUS,
  SERVICE_STATUS,
  FORM_STATUS,
  APPLICATION_STATUS,
  EMPLOYMENT_TYPE,
  SETTING_TYPE,
  UPLOAD_FOLDERS,
  IMAGE_FOLDERS,
  UPLOAD_LIMITS,
  UPLOAD_MESSAGES,
};
