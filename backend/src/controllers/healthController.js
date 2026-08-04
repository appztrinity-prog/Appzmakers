import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { getDatabaseStatus } from '../config/database.js';
import { env } from '../config/env.js';
import { HTTP_STATUS } from '../constants/index.js';

/**
 * GET /api/health
 */
export const getHealth = asyncHandler(async (_req, res) => {
  const database = await getDatabaseStatus();
  const uptimeSeconds = Math.floor(process.uptime());
  const isConnected = database === 'Connected';

  return successResponse(res, {
    message: isConnected ? 'Health check successful' : 'Database unreachable',
    statusCode: isConnected ? HTTP_STATUS.OK : HTTP_STATUS.SERVICE_UNAVAILABLE,
    data: {
      database,
      host: env.db.host,
      databaseName: env.db.name,
      uptime: `${uptimeSeconds}s`,
      uptimeSeconds,
      environment: env.nodeEnv,
      timestamp: new Date().toISOString(),
    },
  });
});

export default { getHealth };
