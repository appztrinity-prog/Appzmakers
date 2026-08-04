import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { Sequelize } from 'sequelize';
import sequelize from '../../config/database.js';
import logger from '../../utils/logger.js';

// Models — import order follows FK dependency chain
import Admin from './Admin.js';
import ServiceCategory from './ServiceCategory.js';
import Service from './Service.js';
import Product from './Product.js';
import CaseStudy from './CaseStudy.js';
import TeamMember from './TeamMember.js';
import BlogCategory from './BlogCategory.js';
import Blog from './Blog.js';
import Event from './Event.js';
import Testimonial from './Testimonial.js';
import Career from './Career.js';
import JobApplication from './JobApplication.js';
import Consultation from './Consultation.js';
import Quotation from './Quotation.js';
import ContactMessage from './ContactMessage.js';
import Setting from './Setting.js';
import WebsiteSetting from './WebsiteSetting.js';
import ActivityLog from './ActivityLog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SKIP_FILES = new Set(['index.js', 'BaseModel.js']);

/** @type {object|null} */
let cachedModels = null;

/**
 * Register all models in FK-safe order, then wire associations.
 */
export const loadModels = () => {
  if (cachedModels) {
    return cachedModels;
  }

  const db = { sequelize, Sequelize };

  // --- Register in dependency order ---
  db.Admin = Admin.initModel(sequelize);
  db.ServiceCategory = ServiceCategory.initModel(sequelize);
  db.Service = Service.initModel(sequelize);
  db.Product = Product.initModel(sequelize);
  db.CaseStudy = CaseStudy.initModel(sequelize);
  db.TeamMember = TeamMember.initModel(sequelize);
  db.BlogCategory = BlogCategory.initModel(sequelize);
  db.Blog = Blog.initModel(sequelize);
  db.Event = Event.initModel(sequelize);
  db.Testimonial = Testimonial.initModel(sequelize);
  db.Career = Career.initModel(sequelize);
  db.JobApplication = JobApplication.initModel(sequelize);
  db.Consultation = Consultation.initModel(sequelize);
  db.Quotation = Quotation.initModel(sequelize);
  db.ContactMessage = ContactMessage.initModel(sequelize);
  db.Setting = Setting.initModel(sequelize);
  db.WebsiteSetting = WebsiteSetting.initModel(sequelize);
  db.ActivityLog = ActivityLog.initModel(sequelize);

  // --- Associations ---
  Object.keys(db).forEach((key) => {
    if (typeof db[key]?.associate === 'function') {
      db[key].associate(db);
    }
  });

  const modelNames = Object.keys(db).filter(
    (k) => !['sequelize', 'Sequelize'].includes(k)
  );

  const files = fs
    .readdirSync(__dirname)
    .filter(
      (file) =>
        file.endsWith('.js') &&
        !SKIP_FILES.has(file) &&
        !file.endsWith('.test.js')
    )
    .map((f) => f.replace(/\.js$/, ''));

  const unregistered = files.filter((name) => !db[name]);
  if (unregistered.length > 0) {
    logger.warn(
      `Model files found but not registered: ${unregistered.join(', ')}`
    );
  }

  logger.debug(`Models loaded (${modelNames.length}): ${modelNames.join(', ')}`);
  cachedModels = db;
  return db;
};

/**
 * Async discovery loader for CLI tooling.
 */
export const loadModelsAsync = async () => {
  if (cachedModels) {
    return cachedModels;
  }

  const db = { sequelize, Sequelize };

  const files = fs
    .readdirSync(__dirname)
    .filter(
      (file) =>
        file.endsWith('.js') &&
        !SKIP_FILES.has(file) &&
        !file.endsWith('.test.js')
    );

  const imported = [];

  for (const file of files) {
    const filePath = path.join(__dirname, file);
    const moduleUrl = pathToFileURL(filePath).href;
    const mod = await import(moduleUrl);
    const ModelClass = mod.default;

    if (!ModelClass || typeof ModelClass.initModel !== 'function') {
      continue;
    }

    const model = ModelClass.initModel(sequelize);
    const name = model.name || ModelClass.name;
    if (!db[name]) {
      db[name] = model;
      imported.push(name);
    }
  }

  Object.keys(db).forEach((key) => {
    if (typeof db[key]?.associate === 'function') {
      db[key].associate(db);
    }
  });

  cachedModels = db;
  logger.debug(`Models loaded (async): ${imported.join(', ') || '(none)'}`);
  return db;
};

export const getModels = () => {
  if (!cachedModels) {
    return loadModels();
  }
  return cachedModels;
};

export default { loadModels, loadModelsAsync, getModels };
