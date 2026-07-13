import { Sequelize } from 'sequelize';
import { env } from './env.js';
import logger from '../utils/logger.js';

/**
 * Production-ready Sequelize MySQL connection.
 * Credentials come exclusively from environment variables.
 */
const sequelize = new Sequelize(
  env.db.name,
  env.db.user,
  env.db.password,
  {
    host: env.db.host,
    port: env.db.port,
    dialect: 'mysql',
    timezone: '+00:00',
    logging: env.isProduction
      ? false
      : (msg) => logger.debug(msg),
    pool: {
      max: parseInt(process.env.DB_POOL_MAX, 10) || 10,
      min: parseInt(process.env.DB_POOL_MIN, 10) || 0,
      acquire: parseInt(process.env.DB_POOL_ACQUIRE, 10) || 30000,
      idle: parseInt(process.env.DB_POOL_IDLE, 10) || 10000,
    },
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
      paranoid: false, // enable per-model when soft-delete is required
    },
    dialectOptions: {
      charset: 'utf8mb4',
      dateStrings: true,
      typeCast: true,
      connectTimeout: parseInt(process.env.DB_CONNECT_TIMEOUT, 10) || 10000,
    },
    retry: {
      max: 3,
    },
  }
);

/**
 * Lightweight status probe for health checks.
 */
export const getDatabaseStatus = async () => {
  try {
    await sequelize.authenticate();
    return 'Connected';
  } catch {
    return 'Disconnected';
  }
};

export default sequelize;
