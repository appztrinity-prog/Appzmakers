import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS, MESSAGES, ROLES, SETTINGS_ADMIN_ROLES } from '../constants/index.js';

/**
 * Role alias map — supports human-readable names and snake_case values.
 */
const ROLE_ALIASES = {
  superadmin: ROLES.SUPER_ADMIN,
  super_admin: ROLES.SUPER_ADMIN,
  admin: ROLES.ADMIN,
  contentmanager: ROLES.CONTENT_MANAGER,
  content_manager: ROLES.CONTENT_MANAGER,
  manager: ROLES.MANAGER,
};

const normalizeRole = (role) =>
  ROLE_ALIASES[role?.toLowerCase?.().replace(/-/g, '_')] || role;

/**
 * Restrict access to specific roles.
 * @param {...string} roles - Allowed roles (SuperAdmin, admin, content_manager, etc.)
 *
 * @example authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN)
 * @example authorize('SuperAdmin', 'Admin')
 */
export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(
      new AppError(MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED)
    );
  }

  const allowed = roles.map(normalizeRole);

  if (!allowed.includes(req.user.role)) {
    return next(
      new AppError(MESSAGES.FORBIDDEN, HTTP_STATUS.FORBIDDEN)
    );
  }

  next();
};

/** Full admin panel access (manager included; website settings excluded on dedicated routes). */
export const authorizeAdminPanel = authorize(
  ROLES.SUPER_ADMIN,
  ROLES.ADMIN,
  ROLES.CONTENT_MANAGER,
  ROLES.MANAGER
);

/** Website settings — super admin, admin, and content manager only. */
export const authorizeSettingsAdmin = authorize(...SETTINGS_ADMIN_ROLES);

export default authorize;
