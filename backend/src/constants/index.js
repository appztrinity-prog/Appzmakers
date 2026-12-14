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
  VALIDATION_ERROR: 'Please check the highlighted fields and try again.',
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
  ROLES.MANAGER,
];

/** Roles allowed to manage website settings (logo, banner, contact info, etc.) */
export const SETTINGS_ADMIN_ROLES = [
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
  EMAIL_CHANGED: 'Email updated successfully',
  CURRENT_PASSWORD_WRONG: 'Current password is incorrect',
  PASSWORD_MISMATCH: 'New password and confirm password do not match',
  FORGOT_PASSWORD_SENT:
    'If an account with that email exists, a 6-digit verification code has been sent',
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

/** Product module status */
export const PRODUCT_STATUS = {
  PUBLISHED: 'published',
  DRAFT: 'draft',
  ARCHIVED: 'archived',
};

/** Case Study module status */
export const CASE_STUDY_STATUS = {
  PUBLISHED: 'published',
  DRAFT: 'draft',
  ARCHIVED: 'archived',
};

/** Team / Team Member status */
export const TEAM_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

/** About page team grouping */
export const TEAM_SECTION = {
  EXECUTIVE: 'executive',
  LEADERSHIP: 'leadership',
  FAMILY: 'family',
};

/** Company leadership roles shown on About → Leadership team */
export const LEADERSHIP_ROLE = {
  CEO: 'ceo',
  CTO: 'cto',
  COO: 'coo',
  CFO: 'cfo',
  MANAGER: 'manager',
  OTHER: 'other',
};

/** Blog post status */
export const BLOG_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  SCHEDULED: 'scheduled',
  ARCHIVED: 'archived',
};

/** Blog category status */
export const BLOG_CATEGORY_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

/** Event types */
export const EVENT_TYPE = {
  WORKSHOP: 'workshop',
  SEMINAR: 'seminar',
  CONFERENCE: 'conference',
  WEBINAR: 'webinar',
  TRAINING: 'training',
  MEETUP: 'meetup',
  LAUNCH: 'launch',
  OTHER: 'other',
};

/** Event delivery mode */
export const EVENT_MODE = {
  ONLINE: 'online',
  OFFLINE: 'offline',
  HYBRID: 'hybrid',
};

/** Event status */
export const EVENT_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  ARCHIVED: 'archived',
};

/** Event registration status */
export const EVENT_REGISTRATION_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
};

/** Testimonial status */
export const TESTIMONIAL_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  PUBLISHED: 'published',
  REJECTED: 'rejected',
  ARCHIVED: 'archived',
};

/** Testimonial audience — client reviews vs employee stories on careers page */
export const TESTIMONIAL_TYPE = {
  CLIENT: 'client',
  EMPLOYEE: 'employee',
};

/** FAQ placement on public pages */
export const FAQ_SECTION = {
  HOME: 'home',
  SERVICES: 'services',
  CAREERS: 'careers',
  CONTACT: 'contact',
  ALL: 'all',
};

/** FAQ publish status */
export const FAQ_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
};

/** Director (About page) status */
export const DIRECTOR_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

/** Award (About page) status */
export const AWARD_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

/** Award vs participant entry type */
export const AWARD_TYPE = {
  AWARD: 'award',
  PARTICIPANT: 'participant',
};

/** Partner (About page) status */
export const PARTNER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

/** AppZ Social Responsibility (ASR) status */
export const ASR_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

/** Startup / incubator project status */
export const STARTUP_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

/** Startup project development stage */
export const STARTUP_STAGE = {
  IDEA: 'idea',
  PROTOTYPING: 'prototyping',
  DEVELOPMENT: 'development',
  BETA: 'beta',
  LAUNCHED: 'launched',
};

/** Legal page publish status */
export const LEGAL_PAGE_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
};

export const FORM_STATUS = {
  NEW: 'new',
  IN_PROGRESS: 'in_progress',
  CONTACTED: 'contacted',
  QUOTED: 'quoted',
  CLOSED: 'closed',
  REJECTED: 'rejected',
};

/** Contact enquiry status */
export const ENQUIRY_STATUS = {
  NEW: 'new',
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  WAITING_FOR_CUSTOMER: 'waiting_for_customer',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
  ARCHIVED: 'archived',
};

export const ENQUIRY_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

export const ENQUIRY_SOURCE = {
  WEBSITE: 'website',
  LANDING_PAGE: 'landing_page',
  REFERRAL: 'referral',
  GOOGLE: 'google',
  SOCIAL_MEDIA: 'social_media',
  DIRECT: 'direct',
};

export const PREFERRED_CONTACT_METHOD = {
  EMAIL: 'email',
  PHONE: 'phone',
  WHATSAPP: 'whatsapp',
};

/** IT project quotation request */
export const QUOTATION_STATUS = {
  SUBMITTED: 'submitted',
  UNDER_REVIEW: 'under_review',
  NEED_MORE_INFORMATION: 'need_more_information',
  QUOTATION_PREPARED: 'quotation_prepared',
  QUOTATION_SENT: 'quotation_sent',
  NEGOTIATION: 'negotiation',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  CLOSED: 'closed',
};

export const PRODUCT_REQUEST_TYPE = {
  BOOK_DEMO: 'book_demo',
  ORDER_PRODUCT: 'order_product',
};

export const PRODUCT_REQUEST_STATUS = {
  SUBMITTED: 'submitted',
  UNDER_REVIEW: 'under_review',
  CONTACTED: 'contacted',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const EMAIL_OTP_PURPOSE = {
  PRODUCT_BOOK_DEMO: 'product_book_demo',
  PRODUCT_ORDER: 'product_order',
  ADMIN_CHANGE_EMAIL: 'admin_change_email',
  ADMIN_CHANGE_PASSWORD: 'admin_change_password',
  ADMIN_FORGOT_PASSWORD: 'admin_forgot_password',
};

export const QUOTATION_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

export const PROJECT_CATEGORY = {
  WEBSITE: 'website',
  WEB_APPLICATION: 'web_application',
  MOBILE_APP: 'mobile_app',
  DESKTOP_APPLICATION: 'desktop_application',
  ERP: 'erp',
  CRM: 'crm',
  AI_SOLUTION: 'ai_solution',
  CLOUD_SOLUTION: 'cloud_solution',
  UI_UX_DESIGN: 'ui_ux_design',
  OTHER: 'other',
};

/** Consultation booking */
export const CONSULTATION_TYPE = {
  GENERAL: 'general_consultation',
  SOFTWARE_DEVELOPMENT: 'software_development',
  WEB_DEVELOPMENT: 'web_development',
  MOBILE_APPLICATION: 'mobile_application',
  UI_UX_DESIGN: 'ui_ux_design',
  CLOUD_SERVICES: 'cloud_services',
  AI_SOLUTIONS: 'ai_solutions',
  ERP: 'erp',
  CRM: 'crm',
  DIGITAL_TRANSFORMATION: 'digital_transformation',
  CYBER_SECURITY: 'cyber_security',
  OTHER: 'other',
};

export const MEETING_PLATFORM = {
  GOOGLE_MEET: 'google_meet',
  ZOOM: 'zoom',
  MICROSOFT_TEAMS: 'microsoft_teams',
  PHONE_CALL: 'phone_call',
  OFFICE_MEETING: 'office_meeting',
};

export const CONSULTATION_STATUS = {
  PENDING: 'pending',
  ASSIGNED: 'assigned',
  CONFIRMED: 'confirmed',
  RESCHEDULED: 'rescheduled',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show',
};

export const CALENDAR_SYNC_STATUS = {
  PENDING: 'pending',
  SYNCED: 'synced',
  FAILED: 'failed',
  SKIPPED: 'skipped',
};

export const NOTIFICATION_TYPE = {
  CONSULTATION_BOOKING: 'consultation_booking',
  PRODUCT_REQUEST: 'product_request',
  SYSTEM: 'system',
};

/** Newsletter module */
export const NEWSLETTER_SUBSCRIBER_STATUS = {
  PENDING_VERIFICATION: 'pending_verification',
  SUBSCRIBED: 'subscribed',
  UNSUBSCRIBED: 'unsubscribed',
  BLOCKED: 'blocked',
};

export const NEWSLETTER_SOURCE = {
  HOMEPAGE: 'homepage',
  FOOTER: 'footer',
  BLOG: 'blog',
  POPUP: 'popup',
  LANDING_PAGE: 'landing_page',
  MANUAL: 'manual',
};

export const NEWSLETTER_CAMPAIGN_STATUS = {
  DRAFT: 'draft',
  SCHEDULED: 'scheduled',
  SENDING: 'sending',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const NEWSLETTER_EMAIL_TEMPLATE = {
  COMPANY_UPDATES: 'company_updates',
  NEW_BLOGS: 'new_blogs',
  EVENTS: 'events',
  PRODUCT_LAUNCH: 'product_launch',
  OFFERS: 'offers',
  CUSTOM: 'custom',
};

export const NEWSLETTER_DELIVERY_STATUS = {
  PENDING: 'pending',
  SENT: 'sent',
  FAILED: 'failed',
  BOUNCED: 'bounced',
};

export const APPLICATION_STATUS = {
  APPLIED: 'applied',
  UNDER_REVIEW: 'under_review',
  SHORTLISTED: 'shortlisted',
  INTERVIEW_SCHEDULED: 'interview_scheduled',
  INTERVIEW_COMPLETED: 'interview_completed',
  TECHNICAL_ROUND: 'technical_round',
  HR_ROUND: 'hr_round',
  SELECTED: 'selected',
  OFFER_SENT: 'offer_sent',
  HIRED: 'hired',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
};

export const INTERVIEW_MODE = {
  ONLINE: 'online',
  ON_SITE: 'on_site',
  PHONE: 'phone',
  HYBRID: 'hybrid',
};

export const APPLICANT_GENDER = {
  MALE: 'male',
  FEMALE: 'female',
  OTHER: 'other',
  PREFER_NOT_TO_SAY: 'prefer_not_to_say',
};

export const EMPLOYMENT_TYPE = {
  FULL_TIME: 'full_time',
  PART_TIME: 'part_time',
  CONTRACT: 'contract',
  INTERNSHIP: 'internship',
  REMOTE: 'remote',
};

/** Vacancy employment types (careers module) */
export const VACANCY_EMPLOYMENT_TYPE = {
  FULL_TIME: 'full_time',
  PART_TIME: 'part_time',
  INTERNSHIP: 'internship',
  CONTRACT: 'contract',
  FREELANCE: 'freelance',
  TEMPORARY: 'temporary',
};

export const VACANCY_WORK_MODE = {
  REMOTE: 'remote',
  HYBRID: 'hybrid',
  ON_SITE: 'on_site',
};

export const VACANCY_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  CLOSED: 'closed',
  ARCHIVED: 'archived',
};

export const VACANCY_SALARY_TYPE = {
  FIXED: 'fixed',
  RANGE: 'range',
  NEGOTIABLE: 'negotiable',
  CONFIDENTIAL: 'confidential',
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
  CASE_STUDIES: 'case-studies',
  BLOGS: 'blogs',
  EVENTS: 'events',
  TEAM: 'team',
  TESTIMONIALS: 'testimonials',
  FOUNDERS: 'founders',
  DIRECTORS: 'directors',
  AWARDS: 'awards',
  PARTNERS: 'partners',
  ASR: 'asr',
  LOGOS: 'logos',
  STARTUPS: 'startups',
  DOCUMENTS: 'documents',
  RESUMES: 'resumes',
  ENQUIRIES: 'enquiries',
  QUOTATIONS: 'quotations',
  SRS: 'srs',
  TEMP: 'temp',
};

export const IMAGE_FOLDERS = [
  UPLOAD_FOLDERS.IMAGES,
  UPLOAD_FOLDERS.SERVICES,
  UPLOAD_FOLDERS.PRODUCTS,
  UPLOAD_FOLDERS.CASE_STUDIES,
  UPLOAD_FOLDERS.BLOGS,
  UPLOAD_FOLDERS.EVENTS,
  UPLOAD_FOLDERS.TEAM,
  UPLOAD_FOLDERS.TESTIMONIALS,
  UPLOAD_FOLDERS.FOUNDERS,
  UPLOAD_FOLDERS.DIRECTORS,
  UPLOAD_FOLDERS.AWARDS,
  UPLOAD_FOLDERS.PARTNERS,
  UPLOAD_FOLDERS.ASR,
  UPLOAD_FOLDERS.LOGOS,
  UPLOAD_FOLDERS.STARTUPS,
];

export const UPLOAD_LIMITS = {
  IMAGE: 5 * 1024 * 1024,
  DOCUMENT: 20 * 1024 * 1024,
  RESUME: 10 * 1024 * 1024,
  ENQUIRY: 10 * 1024 * 1024,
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
  SETTINGS_ADMIN_ROLES,
  AUTH_MESSAGES,
  USER_STATUS,
  PUBLISH_STATUS,
  SERVICE_STATUS,
  PRODUCT_STATUS,
  CASE_STUDY_STATUS,
  TEAM_STATUS,
  TEAM_SECTION,
  LEADERSHIP_ROLE,
  BLOG_STATUS,
  BLOG_CATEGORY_STATUS,
  EVENT_TYPE,
  EVENT_MODE,
  EVENT_STATUS,
  EVENT_REGISTRATION_STATUS,
  TESTIMONIAL_STATUS,
  TESTIMONIAL_TYPE,
  FAQ_SECTION,
  FAQ_STATUS,
  DIRECTOR_STATUS,
  AWARD_STATUS,
  AWARD_TYPE,
  PARTNER_STATUS,
  ASR_STATUS,
  STARTUP_STATUS,
  STARTUP_STAGE,
  LEGAL_PAGE_STATUS,
  FORM_STATUS,
  ENQUIRY_STATUS,
  ENQUIRY_PRIORITY,
  ENQUIRY_SOURCE,
  PREFERRED_CONTACT_METHOD,
  QUOTATION_STATUS,
  QUOTATION_PRIORITY,
  PRODUCT_REQUEST_TYPE,
  PRODUCT_REQUEST_STATUS,
  EMAIL_OTP_PURPOSE,
  PROJECT_CATEGORY,
  CONSULTATION_TYPE,
  MEETING_PLATFORM,
  CONSULTATION_STATUS,
  CALENDAR_SYNC_STATUS,
  NOTIFICATION_TYPE,
  NEWSLETTER_SUBSCRIBER_STATUS,
  NEWSLETTER_SOURCE,
  NEWSLETTER_CAMPAIGN_STATUS,
  NEWSLETTER_EMAIL_TEMPLATE,
  NEWSLETTER_DELIVERY_STATUS,
  APPLICATION_STATUS,
  INTERVIEW_MODE,
  APPLICANT_GENDER,
  EMPLOYMENT_TYPE,
  VACANCY_EMPLOYMENT_TYPE,
  VACANCY_WORK_MODE,
  VACANCY_STATUS,
  VACANCY_SALARY_TYPE,
  SETTING_TYPE,
  UPLOAD_FOLDERS,
  IMAGE_FOLDERS,
  UPLOAD_LIMITS,
  UPLOAD_MESSAGES,
};
