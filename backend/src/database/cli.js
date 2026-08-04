import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { Sequelize, DataTypes } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const CLI_ARGS = process.argv.slice(2);
const COMMAND = CLI_ARGS[0];
const ENV = process.env.NODE_ENV || 'development';

const MIGRATIONS_DIR = path.resolve('src/database/migrations');
const SEEDERS_DIR = path.resolve('src/database/seeders');
const META_TABLE = 'SequelizeMeta';
const SEEDER_TABLE = 'SequelizeData';

/**
 * Load Sequelize CLI config via ESM dynamic import.
 */
const loadConfig = async () => {
  const configPath = path.resolve('src/config/sequelize-cli.js');
  const mod = await import(pathToFileURL(configPath).href);
  const config = mod.default;

  if (!config[ENV]) {
    throw new Error(`No database config found for environment: ${ENV}`);
  }

  return config[ENV];
};

/**
 * Create Sequelize instance from environment config.
 */
const createSequelize = async () => {
  const config = await loadConfig();
  const sequelize = new Sequelize(
    config.database,
    config.username,
    config.password,
    config
  );
  await sequelize.authenticate();
  return sequelize;
};

/**
 * Ensure meta table exists for tracking migrations/seeders.
 */
const ensureMetaTable = async (sequelize, tableName) => {
  const qi = sequelize.getQueryInterface();
  const tables = await qi.showAllTables();
  const normalized = tables.map((t) =>
    typeof t === 'object' ? t.tableName || t.TABLE_NAME : t
  );

  if (!normalized.includes(tableName)) {
    await qi.createTable(tableName, {
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        primaryKey: true,
      },
    });
  }
};

/**
 * List .js files in a directory sorted by name.
 */
const listFiles = (dir) =>
  fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.js') && f !== 'helpers.js')
    .sort();

/**
 * Dynamically import a migration or seeder module (ESM).
 */
const importModule = async (filePath) => {
  const mod = await import(pathToFileURL(filePath).href);
  return mod.default ?? mod;
};

/**
 * Get executed migration/seeder names from meta table.
 */
const getExecuted = async (sequelize, tableName) => {
  await ensureMetaTable(sequelize, tableName);
  const [rows] = await sequelize.query(
    `SELECT name FROM \`${tableName}\` ORDER BY name ASC`
  );
  return rows.map((r) => r.name);
};

/**
 * Record a migration/seeder as executed.
 */
const recordExecuted = async (sequelize, tableName, name) => {
  await sequelize.query(
    `INSERT INTO \`${tableName}\` (name) VALUES (:name)`,
    { replacements: { name } }
  );
};

/**
 * Remove a migration/seeder from meta table.
 */
const removeExecuted = async (sequelize, tableName, name) => {
  await sequelize.query(`DELETE FROM \`${tableName}\` WHERE name = :name`, {
    replacements: { name },
  });
};

// ─── Migration commands ───────────────────────────────────────────────

const migrate = async () => {
  const sequelize = await createSequelize();
  const qi = sequelize.getQueryInterface();
  const executed = await getExecuted(sequelize, META_TABLE);
  const all = listFiles(MIGRATIONS_DIR);
  const pending = all.filter((f) => !executed.includes(f));

  if (pending.length === 0) {
    console.log('No migrations were executed, database schema was already up to date.');
    await sequelize.close();
    return;
  }

  for (const file of pending) {
    const filePath = path.join(MIGRATIONS_DIR, file);
    const migration = await importModule(filePath);
    console.log(`== ${file}: migrating =======`);
    await migration.up(qi, Sequelize);
    await recordExecuted(sequelize, META_TABLE, file);
    console.log(`== ${file}: migrated (${new Date().toISOString().split('T')[0]})`);
  }

  console.log('All migrations completed successfully.');
  await sequelize.close();
};

const migrateUndo = async () => {
  const sequelize = await createSequelize();
  const qi = sequelize.getQueryInterface();
  const executed = await getExecuted(sequelize, META_TABLE);

  if (executed.length === 0) {
    console.log('No migrations were executed, nothing to undo.');
    await sequelize.close();
    return;
  }

  const last = executed[executed.length - 1];
  const filePath = path.join(MIGRATIONS_DIR, last);
  const migration = await importModule(filePath);

  console.log(`== ${last}: reverting =======`);
  await migration.down(qi, Sequelize);
  await removeExecuted(sequelize, META_TABLE, last);
  console.log(`== ${last}: reverted`);

  await sequelize.close();
};

const migrateUndoAll = async () => {
  const sequelize = await createSequelize();
  const qi = sequelize.getQueryInterface();
  const executed = await getExecuted(sequelize, META_TABLE);

  if (executed.length === 0) {
    console.log('No migrations were executed, nothing to undo.');
    await sequelize.close();
    return;
  }

  for (const file of [...executed].reverse()) {
    const filePath = path.join(MIGRATIONS_DIR, file);
    const migration = await importModule(filePath);
    console.log(`== ${file}: reverting =======`);
    await migration.down(qi, Sequelize);
    await removeExecuted(sequelize, META_TABLE, file);
    console.log(`== ${file}: reverted`);
  }

  await sequelize.close();
};

const migrateStatus = async () => {
  const sequelize = await createSequelize();
  const executed = await getExecuted(sequelize, META_TABLE);
  const all = listFiles(MIGRATIONS_DIR);

  for (const file of all) {
    const status = executed.includes(file) ? 'up' : 'down';
    console.log(status, file);
  }

  await sequelize.close();
};

// ─── Seeder commands ──────────────────────────────────────────────────

const seed = async () => {
  const sequelize = await createSequelize();
  const qi = sequelize.getQueryInterface();
  const executed = await getExecuted(sequelize, SEEDER_TABLE);
  const all = listFiles(SEEDERS_DIR);
  const pending = all.filter((f) => !executed.includes(f));

  if (pending.length === 0) {
    console.log('No seeders found or all seeders already executed.');
    await sequelize.close();
    return;
  }

  for (const file of pending) {
    const filePath = path.join(SEEDERS_DIR, file);
    const seeder = await importModule(filePath);
    console.log(`== ${file}: seeding =======`);
    await seeder.up(qi, Sequelize);
    await recordExecuted(sequelize, SEEDER_TABLE, file);
    console.log(`== ${file}: seeded`);
  }

  console.log('All seeders completed successfully.');
  await sequelize.close();
};

const seedUndo = async () => {
  const sequelize = await createSequelize();
  const qi = sequelize.getQueryInterface();
  const executed = await getExecuted(sequelize, SEEDER_TABLE);

  if (executed.length === 0) {
    console.log('No seeders were executed, nothing to undo.');
    await sequelize.close();
    return;
  }

  for (const file of [...executed].reverse()) {
    const filePath = path.join(SEEDERS_DIR, file);
    const seeder = await importModule(filePath);
    console.log(`== ${file}: reverting =======`);
    await seeder.down(qi, Sequelize);
    await removeExecuted(sequelize, SEEDER_TABLE, file);
    console.log(`== ${file}: reverted`);
  }

  await sequelize.close();
};

// ─── Command router ───────────────────────────────────────────────────

const commands = {
  migrate,
  'migrate:undo': migrateUndo,
  'migrate:undo:all': migrateUndoAll,
  'migrate:status': migrateStatus,
  seed,
  'seed:undo': seedUndo,
};

const main = async () => {
  if (!COMMAND || !commands[COMMAND]) {
    console.error('Usage: node src/database/cli.js <command>');
    console.error('Commands:', Object.keys(commands).join(', '));
    process.exit(1);
  }

  try {
    await commands[COMMAND]();
  } catch (error) {
    console.error('CLI Error:', error.message);
    if (process.env.DEBUG) console.error(error);
    process.exit(1);
  }
};

main();
