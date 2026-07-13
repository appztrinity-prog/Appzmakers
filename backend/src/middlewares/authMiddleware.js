import { verifyToken, extractBearerToken } from '../utils/jwt.js';
import { getModels } from '../database/models/index.js';
import { AppError } from '../helpers/AppError.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import {
  HTTP_STATUS,
  AUTH_MESSAGES,
  MESSAGES,
  ADMIN_ROLES,
} from '../constants/index.js';

/**
 * Protect routes — verify JWT and load active admin from database.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);

  if (!token) {
    throw new AppError(AUTH_MESSAGES.TOKEN_REQUIRED, HTTP_STATUS.UNAUTHORIZED);
  }

  const decoded = verifyToken(token);
  const { Admin } = getModels();

  const admin = await Admin.findByPk(decoded.id, {
    attributes: [
      'id',
      'fullName',
      'email',
      'role',
      'profileImage',
      'isActive',
      'lastLogin',
    ],
  });

  if (!admin || !admin.isActive) {
    throw new AppError(MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
  }

  if (!ADMIN_ROLES.includes(admin.role)) {
    throw new AppError(MESSAGES.FORBIDDEN, HTTP_STATUS.FORBIDDEN);
  }

  req.user = {
    id: admin.id,
    email: admin.email,
    role: admin.role,
    fullName: admin.fullName,
    profileImage: admin.profileImage,
    lastLogin: admin.lastLogin,
  };

  next();
});

/**
 * Optional authentication — attaches user if valid token present.
 */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = verifyToken(token);
    const { Admin } = getModels();

    const admin = await Admin.findByPk(decoded.id, {
      attributes: ['id', 'email', 'role', 'fullName', 'isActive'],
    });

    req.user =
      admin && admin.isActive && ADMIN_ROLES.includes(admin.role)
        ? {
            id: admin.id,
            email: admin.email,
            role: admin.role,
            fullName: admin.fullName,
          }
        : null;
  } catch {
    req.user = null;
  }

  next();
});

export default { authenticate, optionalAuth };
