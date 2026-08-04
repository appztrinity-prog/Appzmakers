import {
  connectDatabase,
  closeDatabase,
  sequelize,
} from './index.js';
import { env } from '../config/env.js';

/**
 * Standalone database connection test
 * Run: npm run db:test
 */
const testConnection = async () => {
  try {
    await connectDatabase();

    const [results] = await sequelize.query('SELECT 1 + 1 AS result');
    console.log('Query test passed:', results);

    const dialect = sequelize.getDialect();
    const version = await sequelize.databaseVersion();
    console.log(`Dialect : ${dialect}`);
    console.log(`Version : ${version}`);
    console.log(`Host    : ${env.db.host}`);
    console.log(`DB Name : ${env.db.name}`);
    console.log(`Port    : ${env.db.port}`);
    console.log('\nDatabase connection test SUCCESSFUL\n');

    await closeDatabase();
    process.exit(0);
  } catch (error) {
    // connectDatabase already exits on auth failure;
    // this catch covers unexpected errors after connect
    console.error('Database connection test FAILED:', error.message);
    process.exit(1);
  }
};

testConnection();
