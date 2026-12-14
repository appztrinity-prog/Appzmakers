import path from 'path';
import WebsiteSettingRepository from '../repositories/WebsiteSettingRepository.js';
import { uploadImage, uploadDocument, deleteFile } from '../helpers/uploadHelpers.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const settingRepo = new WebsiteSettingRepository();

/** @type {object|null} In-memory cache of website settings */
let settingsCache = null;

const DEFAULT_SETTINGS = {
  companyName: 'AppZ Makers',
  companyTagline: 'Innovative IT Solutions for Your Business',
  companyShortDescription: 'Trusted software partner for digital growth.',
  companyDescription:
    'AppZ Makers is a trusted software development company specializing in Web Applications, Mobile Applications, AI Solutions, Cloud Technologies, UI/UX Design, Digital Marketing, and Enterprise Software Development.\n\nFor more than 12 years, we have helped startups, SMEs, and enterprises transform their ideas into scalable digital products. Our experienced team of developers, designers, and technology consultants is committed to delivering innovative, secure, and high-performance solutions that drive business growth.',
  companyLogo: null,
  favicon: null,
  homeBanner: null,
  companyProfile: null,
  whyChooseTagline: 'Why Choose Us',
  whyChooseTitle: 'Why Choose AppZ Makers',
  whyChooseDescription:
    'We combine strategic thinking, modern engineering, and premium design to deliver technology solutions that are reliable, scalable, and built for long-term success.',
  whyChooseImage: null,
  whyChooseFeatures: [
    { title: 'Experienced Team', desc: 'Senior engineers, designers, and consultants with enterprise delivery expertise.' },
    { title: 'Modern Technologies', desc: 'Cloud-native stacks, AI-ready architecture, and future-proof engineering practices.' },
    { title: 'Fast Delivery', desc: 'Agile execution with transparent milestones and rapid iteration cycles.' },
    { title: '24/7 Support', desc: 'Dedicated support and maintenance to keep your systems running smoothly.' },
  ],
  overviewTitle: 'Purpose That Drives Our Innovation',
  overviewSubtitle: 'Discover the guiding principles, dedication, and strategic vision that shape every digital solution we engineer.',
  missionTitle: 'Our Mission',
  missionContent:
    'To deliver innovative software solutions that empower businesses through technology, automation, and digital transformation. We are committed to creating exceptional value for our clients by combining expertise, creativity, and a relentless focus on quality.',
  missionPoints: ['Innovate', 'Empower', 'Excel'],
  visionTitle: 'Our Vision',
  visionContent:
    'To be a trusted global technology partner, helping organizations innovate, scale, and succeed in a digital-first world. We envision a future where technology creates endless opportunities and a better tomorrow for businesses and communities.',
  visionPoints: ['Global Reach', 'Transformative Tech', 'Trusted Partnership'],
  valuesTitle: 'Our Values',
  valuesSubtitle: 'The core principles that guide everything we do and define who we are.',
  valuesItems: [
    { title: 'Innovation', desc: 'We embrace new ideas and emerging technologies to build smarter, faster, and future-ready solutions.' },
    { title: 'Integrity', desc: 'We operate with honesty, transparency, and ethical responsibility in everything we do.' },
    { title: 'Excellence', desc: 'We are committed to delivering the highest quality through continuous improvement and attention to detail.' },
    { title: 'Collaboration', desc: 'We believe in the power of teamwork and partnerships to achieve greater results together.' },
    { title: 'Customer Success', desc: "Our clients' success is our success. We build solutions that create real impact and long-term value." },
    { title: 'Continuous Improvement', desc: 'We learn, adapt, and evolve constantly to stay ahead and deliver lasting value to our clients.' },
  ],
  journeyTitle: 'Milestones That Shaped AppZ Makers',
  journeySubtitle: 'A decade and a half of engineering breakthroughs, innovation, and trusted partnerships across the globe.',
  journeyItems: [
    { year: '2010', title: 'Founded', description: 'AppZ Makers started with a vision to bridge technology and business growth.' },
    { year: '2014', title: 'First Product', description: 'Launched our first enterprise-ready product suite for modern teams.' },
    { year: '2018', title: 'International Expansion', description: 'Expanded delivery across regions and multi-market clients.' },
    { year: '2021', title: '100 Projects', description: 'Crossed 100 successful digital transformation engagements.' },
    { year: '2024', title: '250 Projects', description: 'Scaled to 250+ projects with global enterprise partnerships.' },
    { year: '2026', title: 'Future Vision', description: 'Investing deeper in AI, cloud platforms, and product innovation.' },
  ],
  pageBanners: {
    home: null,
    about: null,
    mission: null,
    vision: null,
    services: null,
    products: null,
    case_studies: null,
    startups: null,
    careers: null,
    contact: null,
    events: null,
    blogs: null,
  },
  contactEmail: 'info@appzmakers.com',
  supportEmail: 'support@appzmakers.com',
  phoneNumber: '+91 9876543210',
  whatsappNumber: '+91 9876543210',
  address: 'Business District',
  city: 'Mumbai',
  state: 'Maharashtra',
  country: 'India',
  postalCode: '400001',
  googleMapEmbed: null,
  businessHours: {
    monday: '09:00 - 18:00',
    tuesday: '09:00 - 18:00',
    wednesday: '09:00 - 18:00',
    thursday: '09:00 - 18:00',
    friday: '09:00 - 18:00',
    saturday: '10:00 - 14:00',
    sunday: 'Closed',
  },
  linkedin: '',
  facebook: '',
  instagram: '',
  youtube: '',
  tiktok: '',
  x: '',
  github: '',
  website: 'https://appzmakers.com',
  primaryColor: '#0F766E',
  secondaryColor: '#134E4A',
  copyrightText: `© ${new Date().getFullYear()} AppZ Makers. All rights reserved.`,
  privacyPolicyUrl: '/privacy-policy',
  termsUrl: '/terms',
  defaultMetaTitle: 'AppZ Makers — IT Services & Solutions',
  defaultMetaDescription:
    'AppZ Makers delivers custom software development, web & mobile apps, cloud solutions, and IT consulting.',
  defaultMetaKeywords:
    'IT services, software development, web development, mobile apps, AppZ Makers',
};

/** Fields allowed for mass update via PUT */
const UPDATABLE_FIELDS = [
  'companyName',
  'companyTagline',
  'companyShortDescription',
  'companyDescription',
  'homeBanner',
  'whyChooseTagline',
  'whyChooseTitle',
  'whyChooseDescription',
  'whyChooseImage',
  'whyChooseFeatures',
  'overviewTitle',
  'overviewSubtitle',
  'missionTitle',
  'missionContent',
  'missionPoints',
  'visionTitle',
  'visionContent',
  'visionPoints',
  'valuesTitle',
  'valuesSubtitle',
  'valuesItems',
  'journeyTitle',
  'journeySubtitle',
  'journeyItems',
  'pageBanners',
  'contactEmail',
  'supportEmail',
  'phoneNumber',
  'whatsappNumber',
  'address',
  'city',
  'state',
  'country',
  'postalCode',
  'googleMapEmbed',
  'businessHours',
  'linkedin',
  'facebook',
  'instagram',
  'youtube',
  'tiktok',
  'x',
  'github',
  'website',
  'copyrightText',
  'privacyPolicyUrl',
  'termsUrl',
  'defaultMetaTitle',
  'defaultMetaDescription',
  'defaultMetaKeywords',
];

/**
 * Serialize a Sequelize instance / plain object for API responses.
 */
const formatSettings = (record) => {
  const data = typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
  return data;
};

/**
 * Extract filename from a stored upload URL like /uploads/logos/file.webp
 */
const extractUploadParts = (url) => {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/^\/uploads\/([^/]+)\/(.+)$/);
  if (!match) return null;
  return { folder: match[1], fileName: path.basename(match[2]) };
};

class SettingsService {
  /**
   * Ensure exactly one settings row exists; create defaults if missing.
   */
  async ensureSettings() {
    let settings = await settingRepo.findSingleton();

    if (!settings) {
      settings = await settingRepo.create(DEFAULT_SETTINGS);
      logger.info('Default website settings created');
    }

    return settings;
  }

  /**
   * Refresh in-memory cache from DB.
   */
  async refreshCache() {
    const settings = await this.ensureSettings();
    settingsCache = formatSettings(settings);
    return settingsCache;
  }

  /**
   * Invalidate and clear cache (forces next read from DB).
   */
  clearCache() {
    settingsCache = null;
  }

  /**
   * Public settings — served from memory cache when available.
   */
  async getPublicSettings() {
    if (settingsCache) {
      return settingsCache;
    }
    return this.refreshCache();
  }

  /**
   * Full admin settings — always refresh from DB then cache.
   */
  async getAdminSettings() {
    return this.refreshCache();
  }

  /**
   * Update settings fields and refresh cache.
   */
  async updateSettings(payload = {}) {
    const settings = await this.ensureSettings();

    const updates = {};
    for (const field of UPDATABLE_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(payload, field)) {
        updates[field] = payload[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      throw new AppError('No valid fields provided for update', HTTP_STATUS.BAD_REQUEST);
    }

    // Parse businessHours if sent as JSON string
    if (
      typeof updates.businessHours === 'string' &&
      updates.businessHours.trim()
    ) {
      try {
        updates.businessHours = JSON.parse(updates.businessHours);
      } catch {
        throw new AppError(
          'businessHours must be a valid JSON object',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    // Parse whyChooseFeatures if sent as JSON string
    if (typeof updates.whyChooseFeatures === 'string') {
      try {
        updates.whyChooseFeatures = updates.whyChooseFeatures.trim()
          ? JSON.parse(updates.whyChooseFeatures)
          : [];
      } catch {
        throw new AppError(
          'whyChooseFeatures must be a valid JSON array or object',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    // Parse missionPoints if sent as JSON string
    if (typeof updates.missionPoints === 'string') {
      try {
        updates.missionPoints = updates.missionPoints.trim()
          ? JSON.parse(updates.missionPoints)
          : [];
      } catch {
        throw new AppError(
          'missionPoints must be a valid JSON array',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    // Parse visionPoints if sent as JSON string
    if (typeof updates.visionPoints === 'string') {
      try {
        updates.visionPoints = updates.visionPoints.trim()
          ? JSON.parse(updates.visionPoints)
          : [];
      } catch {
        throw new AppError(
          'visionPoints must be a valid JSON array',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    // Parse valuesItems if sent as JSON string
    if (typeof updates.valuesItems === 'string') {
      try {
        updates.valuesItems = updates.valuesItems.trim()
          ? JSON.parse(updates.valuesItems)
          : [];
      } catch {
        throw new AppError(
          'valuesItems must be a valid JSON array',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    // Parse journeyItems if sent as JSON string
    if (typeof updates.journeyItems === 'string') {
      try {
        updates.journeyItems = updates.journeyItems.trim()
          ? JSON.parse(updates.journeyItems)
          : [];
      } catch {
        throw new AppError(
          'journeyItems must be a valid JSON array',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    // Parse pageBanners if sent as JSON string
    if (typeof updates.pageBanners === 'string') {
      try {
        updates.pageBanners = updates.pageBanners.trim()
          ? JSON.parse(updates.pageBanners)
          : {};
      } catch {
        throw new AppError(
          'pageBanners must be a valid JSON object',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    await settings.update(updates);
    await settings.reload();

    settingsCache = formatSettings(settings);
    return settingsCache;
  }

  /**
   * Upload company logo via existing upload module; store URL only.
   */
  async updateLogo(file) {
    if (!file) {
      throw new AppError('No logo file uploaded', HTTP_STATUS.BAD_REQUEST);
    }

    const settings = await this.ensureSettings();
    const previous = settings.companyLogo;

    const uploaded = await uploadImage(file, {
      folder: 'logos',
      prefix: 'logo',
      replaceFile: previous ? path.basename(previous) : undefined,
    });

    // If previous was in logos folder, replaceFile handles it;
    // also clean any other folder path
    if (previous && previous !== uploaded.url) {
      const parts = extractUploadParts(previous);
      if (parts && parts.folder !== 'logos') {
        await deleteFile(parts.folder, parts.fileName);
      }
    }

    await settings.update({ companyLogo: uploaded.url });
    await settings.reload();

    settingsCache = formatSettings(settings);
    return {
      settings: settingsCache,
      upload: uploaded,
    };
  }

  /**
   * Upload favicon via existing upload module; store URL only.
   */
  async updateFavicon(file) {
    if (!file) {
      throw new AppError('No favicon file uploaded', HTTP_STATUS.BAD_REQUEST);
    }

    const settings = await this.ensureSettings();
    const previous = settings.favicon;

    const uploaded = await uploadImage(file, {
      folder: 'logos',
      prefix: 'favicon',
      replaceFile: previous ? path.basename(previous) : undefined,
    });

    if (previous && previous !== uploaded.url) {
      const parts = extractUploadParts(previous);
      if (parts && parts.folder !== 'logos') {
        await deleteFile(parts.folder, parts.fileName);
      }
    }

    await settings.update({ favicon: uploaded.url });
    await settings.reload();

    settingsCache = formatSettings(settings);
    return {
      settings: settingsCache,
      upload: uploaded,
    };
  }

  /**
   * Upload home page banner (hero landscape) via existing upload module.
   */
  async updateHomeBanner(file) {
    if (!file) {
      throw new AppError('No home banner file uploaded', HTTP_STATUS.BAD_REQUEST);
    }

    const settings = await this.ensureSettings();
    const previous = settings.homeBanner;

    const uploaded = await uploadImage(file, {
      folder: 'images',
      prefix: 'home-banner',
      replaceFile: previous ? path.basename(previous) : undefined,
    });

    if (previous && previous !== uploaded.url) {
      const parts = extractUploadParts(previous);
      if (parts && parts.folder !== 'images') {
        await deleteFile(parts.folder, parts.fileName);
      }
    }

    await settings.update({ homeBanner: uploaded.url });
    await settings.reload();

    settingsCache = formatSettings(settings);
    return {
      settings: settingsCache,
      upload: uploaded,
    };
  }

  /**
   * Upload Why Choose Us section image.
   */
  async updateWhyChooseImage(file) {
    if (!file) {
      throw new AppError('No image file uploaded', HTTP_STATUS.BAD_REQUEST);
    }

    const settings = await this.ensureSettings();
    const previous = settings.whyChooseImage;

    const uploaded = await uploadImage(file, {
      folder: 'images',
      prefix: 'why-choose',
      replaceFile: previous ? path.basename(previous) : undefined,
    });

    if (previous && previous !== uploaded.url) {
      const parts = extractUploadParts(previous);
      if (parts && parts.folder !== 'images') {
        await deleteFile(parts.folder, parts.fileName);
      }
    }

    await settings.update({ whyChooseImage: uploaded.url });
    await settings.reload();

    settingsCache = formatSettings(settings);
    return {
      settings: settingsCache,
      upload: uploaded,
    };
  }

  /**
   * Upload page banner image for a specific page (e.g. about, services, products, etc.)
   */
  async updatePageBanner(pageKey, file) {
    if (!file) {
      throw new AppError('No banner file uploaded', HTTP_STATUS.BAD_REQUEST);
    }

    const validPages = [
      'home',
      'about',
      'mission',
      'vision',
      'services',
      'products',
      'case_studies',
      'startups',
      'careers',
      'contact',
      'events',
      'blogs',
    ];

    if (!validPages.includes(pageKey)) {
      throw new AppError(`Invalid page key: ${pageKey}`, HTTP_STATUS.BAD_REQUEST);
    }

    const settings = await this.ensureSettings();
    const currentBanners = { ...(settings.pageBanners || {}) };
    const previous = pageKey === 'home' ? (currentBanners.home || settings.homeBanner) : currentBanners[pageKey];

    const uploaded = await uploadImage(file, {
      folder: 'images',
      prefix: `banner-${pageKey}`,
      replaceFile: previous ? path.basename(previous) : undefined,
    });

    if (previous && previous !== uploaded.url) {
      const parts = extractUploadParts(previous);
      if (parts && parts.folder !== 'images') {
        await deleteFile(parts.folder, parts.fileName);
      }
    }

    currentBanners[pageKey] = uploaded.url;
    const updates = { pageBanners: currentBanners };
    if (pageKey === 'home') {
      updates.homeBanner = uploaded.url;
    }

    await settings.update(updates);
    await settings.reload();

    settingsCache = formatSettings(settings);
    return {
      settings: settingsCache,
      upload: uploaded,
      pageKey,
      bannerUrl: uploaded.url,
    };
  }

  /**
   * Upload company profile PDF for Contact Us page download.
   */
  async updateCompanyProfile(file) {
    if (!file) {
      throw new AppError('No company profile file uploaded', HTTP_STATUS.BAD_REQUEST);
    }

    const settings = await this.ensureSettings();
    const previous = settings.companyProfile;

    const uploaded = await uploadDocument(file, {
      prefix: 'company-profile',
      replaceFile: previous ? path.basename(previous) : undefined,
    });

    if (previous && previous !== uploaded.url) {
      const parts = extractUploadParts(previous);
      if (parts && parts.folder !== 'documents') {
        await deleteFile(parts.folder, parts.fileName);
      }
    }

    await settings.update({ companyProfile: uploaded.url });
    await settings.reload();

    settingsCache = formatSettings(settings);
    return {
      settings: settingsCache,
      upload: uploaded,
    };
  }
}

export default new SettingsService();
