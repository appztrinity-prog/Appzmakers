import { getModels } from '../database/models/index.js';
import logger from '../utils/logger.js';

/**
 * Persist an activity log entry (best-effort — never throws to callers).
 */
export const logActivity = async ({
  adminId = null,
  action,
  entityType = null,
  entityId = null,
  details = null,
  ipAddress = null,
}) => {
  try {
    const { ActivityLog } = getModels();
    await ActivityLog.create({
      adminId,
      action,
      entityType,
      entityId,
      details,
      ipAddress,
    });
    logger.info(`Activity: ${action}`, { entityType, entityId, adminId });
  } catch (error) {
    logger.error('Failed to write activity log:', error.message);
  }
};

export default { logActivity };
