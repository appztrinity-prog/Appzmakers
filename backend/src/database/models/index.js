import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { Sequelize } from 'sequelize';
import sequelize from '../../config/database.js';
import logger from '../../utils/logger.js';

// Models — import order follows FK dependency chain
import Admin from './Admin.js';
import ServiceCategory from './ServiceCategory.js';
import ServiceSubcategory from './ServiceSubcategory.js';
import Service from './Service.js';
import Product from './Product.js';
import CaseStudy from './CaseStudy.js';
import Team from './Team.js';
import TeamMember from './TeamMember.js';
import TeamMemberCaseStudy from './TeamMemberCaseStudy.js';
import TeamCaseStudy from './TeamCaseStudy.js';
import TeamService from './TeamService.js';
import BlogCategory from './BlogCategory.js';
import Blog from './Blog.js';
import BlogTag from './BlogTag.js';
import BlogTagMap from './BlogTagMap.js';
import Event from './Event.js';
import EventSpeaker from './EventSpeaker.js';
import EventSchedule from './EventSchedule.js';
import EventRegistration from './EventRegistration.js';
import Testimonial from './Testimonial.js';
import Faq from './Faq.js';
import Director from './Director.js';
import Award from './Award.js';
import Partner from './Partner.js';
import SocialResponsibility from './SocialResponsibility.js';
import Startup from './Startup.js';
import Vacancy from './Vacancy.js';
import JobApplication from './JobApplication.js';
import Country from './Country.js';
import CountryManager from './CountryManager.js';
import ConsultationBooking from './ConsultationBooking.js';
import QuotationRequest from './QuotationRequest.js';
import ContactEnquiry from './ContactEnquiry.js';
import Setting from './Setting.js';
import WebsiteSetting from './WebsiteSetting.js';
import LegalPage from './LegalPage.js';
import ActivityLog from './ActivityLog.js';
import DashboardNotification from './DashboardNotification.js';
import NewsletterSubscriber from './NewsletterSubscriber.js';
import NewsletterCampaign from './NewsletterCampaign.js';
import NewsletterHistory from './NewsletterHistory.js';
import EmailOtpChallenge from './EmailOtpChallenge.js';
import ProductRequest from './ProductRequest.js';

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
  db.ServiceSubcategory = ServiceSubcategory.initModel(sequelize);
  db.Service = Service.initModel(sequelize);
  db.Product = Product.initModel(sequelize);
  db.CaseStudy = CaseStudy.initModel(sequelize);
  db.Team = Team.initModel(sequelize);
  db.TeamMember = TeamMember.initModel(sequelize);
  db.TeamMemberCaseStudy = TeamMemberCaseStudy.initModel(sequelize);
  db.TeamCaseStudy = TeamCaseStudy.initModel(sequelize);
  db.TeamService = TeamService.initModel(sequelize);
  db.BlogCategory = BlogCategory.initModel(sequelize);
  db.Blog = Blog.initModel(sequelize);
  db.BlogTag = BlogTag.initModel(sequelize);
  db.BlogTagMap = BlogTagMap.initModel(sequelize);
  db.Event = Event.initModel(sequelize);
  db.EventSpeaker = EventSpeaker.initModel(sequelize);
  db.EventSchedule = EventSchedule.initModel(sequelize);
  db.EventRegistration = EventRegistration.initModel(sequelize);
  db.Testimonial = Testimonial.initModel(sequelize);
  db.Faq = Faq.initModel(sequelize);
  db.Director = Director.initModel(sequelize);
  db.Award = Award.initModel(sequelize);
  db.Partner = Partner.initModel(sequelize);
  db.SocialResponsibility = SocialResponsibility.initModel(sequelize);
  db.Startup = Startup.initModel(sequelize);
  db.Vacancy = Vacancy.initModel(sequelize);
  db.JobApplication = JobApplication.initModel(sequelize);
  db.Country = Country.initModel(sequelize);
  db.CountryManager = CountryManager.initModel(sequelize);
  db.ConsultationBooking = ConsultationBooking.initModel(sequelize);
  db.QuotationRequest = QuotationRequest.initModel(sequelize);
  db.ContactEnquiry = ContactEnquiry.initModel(sequelize);
  db.Setting = Setting.initModel(sequelize);
  db.WebsiteSetting = WebsiteSetting.initModel(sequelize);
  db.LegalPage = LegalPage.initModel(sequelize);
  db.ActivityLog = ActivityLog.initModel(sequelize);
  db.DashboardNotification = DashboardNotification.initModel(sequelize);
  db.NewsletterSubscriber = NewsletterSubscriber.initModel(sequelize);
  db.NewsletterCampaign = NewsletterCampaign.initModel(sequelize);
  db.NewsletterHistory = NewsletterHistory.initModel(sequelize);
  db.EmailOtpChallenge = EmailOtpChallenge.initModel(sequelize);
  db.ProductRequest = ProductRequest.initModel(sequelize);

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
