import sequelize, { getDatabaseStatus } from '../config/database.js';
import { env } from '../config/env.js';
import { loadModels } from './models/index.js';
import logger from '../utils/logger.js';

const SEPARATOR = '===================================';

/**
 * Map common MySQL / Sequelize connection errors to readable messages.
 */
const interpretConnectionError = (error) => {
  const code = error?.original?.code || error?.parent?.code || error?.code;
  const errno = error?.original?.errno || error?.parent?.errno;
  const message = error?.message || String(error);

  if (
    code === 'ER_ACCESS_DENIED_ERROR' ||
    errno === 1045 ||
    message.toLowerCase().includes('access denied')
  ) {
    return {
      title: 'Wrong Username or Password',
      detail:
        'MySQL rejected the credentials. Check DB_USER and DB_PASSWORD in your .env file.',
    };
  }

  if (
    code === 'ER_BAD_DB_ERROR' ||
    errno === 1049 ||
    message.toLowerCase().includes('unknown database')
  ) {
    return {
      title: 'Database Missing',
      detail: `Database "${env.db.name}" does not exist. Create it with: CREATE DATABASE \`${env.db.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
    };
  }

  if (
    code === 'ECONNREFUSED' ||
    code === 'ENOTFOUND' ||
    code === 'EHOSTUNREACH' ||
    errno === 'ECONNREFUSED'
  ) {
    return {
      title: 'Host Unreachable',
      detail: `Cannot reach MySQL at ${env.db.host}:${env.db.port}. Ensure the MySQL server is running and DB_HOST / DB_PORT are correct.`,
    };
  }

  if (
    code === 'ETIMEDOUT' ||
    code === 'PROTOCOL_CONNECTION_LOST' ||
    message.toLowerCase().includes('timeout')
  ) {
    return {
      title: 'Connection Timeout',
      detail:
        'The connection attempt timed out. Check network, firewall, and DB_CONNECT_TIMEOUT.',
    };
  }

  return {
    title: 'Database Connection Failed',
    detail: message,
  };
};

/**
 * Authenticate against MySQL and print a clear connection summary.
 * Exits the process on failure.
 */
export const connectDatabase = async () => {
  console.log(`\n${SEPARATOR}`);
  console.log('Connecting to MySQL...');

  try {
    await sequelize.authenticate();

    // Ensure models are registered after a successful connection
    const models = loadModels();

    console.log('Database Connected Successfully');
    console.log(`Host           : ${env.db.host}`);
    console.log(`Database Name  : ${env.db.name}`);
    console.log(`Port           : ${env.db.port}`);
    console.log(`Dialect        : mysql`);
    console.log(`Charset        : utf8mb4`);
    console.log(`Timezone       : UTC`);
    console.log(`Models Loaded  : ${Object.keys(models).filter((k) => !['sequelize', 'Sequelize'].includes(k)).length}`);
    console.log(`${SEPARATOR}\n`);

    logger.info('Database connection established successfully');
    return sequelize;
  } catch (error) {
    const interpreted = interpretConnectionError(error);

    console.error(`\n${SEPARATOR}`);
    console.error(`ERROR: ${interpreted.title}`);
    console.error(interpreted.detail);
    if (error?.original?.code || error?.code) {
      console.error(`Error Code    : ${error?.original?.code || error?.code}`);
    }
    console.error(`Host          : ${env.db.host}`);
    console.error(`Database      : ${env.db.name}`);
    console.error(`Port          : ${env.db.port}`);
    console.error(`${SEPARATOR}\n`);

    logger.error('Database connection failed', {
      title: interpreted.title,
      detail: interpreted.detail,
      code: error?.original?.code || error?.code,
    });

    process.exit(1);
  }
};

/**
 * Sync all registered models with the database.
 * - Never uses force: true (prevents data loss)
 * - alter: true only in development
 */
export const syncDatabase = async ({ alter } = {}) => {
  const useAlter =
    alter !== undefined ? alter : env.isDevelopment && !env.isProduction;

  try {
    console.log(`\n${SEPARATOR}`);
    console.log('Syncing database models...');
    console.log(`Mode: ${useAlter ? 'alter (development)' : 'safe (no alter)'}`);

    await sequelize.sync({ alter: useAlter, force: false });

    console.log('Database models synced successfully');
    console.log(`${SEPARATOR}\n`);

    logger.info(`Database synced (alter: ${useAlter})`);
    return true;
  } catch (error) {
    console.error(`\n${SEPARATOR}`);
    console.error('Database sync failed');
    console.error(error.message);
    console.error(`${SEPARATOR}\n`);
    logger.error('Database sync failed', error.message);
    throw error;
  }
};

/**
 * Close the Sequelize connection pool gracefully.
 */
export const closeDatabase = async () => {
  await sequelize.close();
  logger.info('Database connection closed');
};

export { sequelize, getDatabaseStatus };
export { loadModels, getModels } from './models/index.js';

export default {
  sequelize,
  connectDatabase,
  syncDatabase,
  closeDatabase,
  getDatabaseStatus,
};
