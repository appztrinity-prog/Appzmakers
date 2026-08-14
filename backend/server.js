import dotenv from 'dotenv';
import app from './src/app.js';
import {
  connectDatabase,
  syncDatabase,
  closeDatabase,
} from './src/database/index.js';
import { env } from './src/config/env.js';
import logger from './src/utils/logger.js';

dotenv.config();

const startServer = async () => {
  try {
    await connectDatabase();

    // Schema changes are handled by migrations (npm run db:migrate).
    // Avoid sequelize.sync({ alter: true }) — it can fail on stale FK names.
    if (env.isDevelopment) {
      try {
        await syncDatabase({ alter: false });
      } catch (err) {
        logger.warn('Database sync skipped:', err.message);
      }
    }

    const server = app.listen(env.port, () => {
      logger.info(`Server running in ${env.nodeEnv} mode on port ${env.port}`);
      logger.info(`Health check: http://localhost:${env.port}/api/health`);
    });

    // Process due newsletter campaigns every 60s
    try {
      const { default: campaignService } = await import(
        './src/services/campaignService.js'
      );
      campaignService.startScheduler(60000);
    } catch (err) {
      logger.warn('Newsletter scheduler not started:', err.message);
    }

    const shutdown = (signal) => {
      logger.info(`${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        try {
          await closeDatabase();
        } catch (err) {
          logger.error('Error closing database:', err.message);
        }
        logger.info('HTTP server closed');
        process.exit(0);
      });

      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    process.on('unhandledRejection', (reason) => {
      logger.error('Unhandled Rejection:', reason);
      server.close(() => process.exit(1));
    });

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      process.exit(1);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
