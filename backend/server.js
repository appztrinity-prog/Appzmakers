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

    // Sync models — alter only in development, never force
    if (env.isDevelopment) {
      await syncDatabase({ alter: true });
    }

    const server = app.listen(env.port, () => {
      logger.info(`Server running in ${env.nodeEnv} mode on port ${env.port}`);
      logger.info(`Health check: http://localhost:${env.port}/api/health`);
    });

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
