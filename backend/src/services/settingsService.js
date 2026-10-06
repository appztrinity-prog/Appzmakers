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
  facebook: '',
  instagram: '',
  linkedin: '',
  youtube: '',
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
  'facebook',
  'instagram',
  'linkedin',
  'youtube',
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
