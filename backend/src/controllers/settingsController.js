import settingsService from '../services/settingsService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

/**
 * GET /api/settings — public website settings
 */
export const getSettings = asyncHandler(async (_req, res) => {
  const data = await settingsService.getPublicSettings();

  return successResponse(res, {
    message: 'Website settings retrieved successfully',
    data,
  });
});

/**
 * GET /api/admin/settings — full settings (admin)
 */
export const getAdminSettings = asyncHandler(async (_req, res) => {
  const data = await settingsService.getAdminSettings();

  return successResponse(res, {
    message: 'Admin website settings retrieved successfully',
    data,
  });
});

/**
 * PUT /api/admin/settings — update settings
 */
export const updateSettings = asyncHandler(async (req, res) => {
  const data = await settingsService.updateSettings(req.body);

  return successResponse(res, {
    message: MESSAGES.UPDATED,
    data,
  });
});

/**
 * PATCH /api/admin/settings/logo — upload company logo
 */
export const updateLogo = asyncHandler(async (req, res) => {
  const data = await settingsService.updateLogo(req.file);

  return successResponse(res, {
    message: 'Company logo updated successfully',
    statusCode: HTTP_STATUS.OK,
    data,
  });
});

/**
 * PATCH /api/admin/settings/favicon — upload favicon
 */
export const updateFavicon = asyncHandler(async (req, res) => {
  const data = await settingsService.updateFavicon(req.file);

  return successResponse(res, {
    message: 'Favicon updated successfully',
    statusCode: HTTP_STATUS.OK,
    data,
  });
});

/**
 * PATCH /api/admin/settings/home-banner — upload home page banner image
 */
export const updateHomeBanner = asyncHandler(async (req, res) => {
  const data = await settingsService.updateHomeBanner(req.file);

  return successResponse(res, {
    message: 'Home page banner updated successfully',
    statusCode: HTTP_STATUS.OK,
    data,
  });
});

/**
 * PATCH /api/admin/settings/why-choose-image — upload Why Choose Us image
 */
export const updateWhyChooseImage = asyncHandler(async (req, res) => {
  const data = await settingsService.updateWhyChooseImage(req.file);

  return successResponse(res, {
    message: 'Why Choose Us image updated successfully',
    statusCode: HTTP_STATUS.OK,
    data,
  });
});

/**
 * PATCH /api/admin/settings/page-banner/:pageKey — upload banner for a specific page
 */
export const updatePageBanner = asyncHandler(async (req, res) => {
  const { pageKey } = req.params;
  const data = await settingsService.updatePageBanner(pageKey, req.file);

  return successResponse(res, {
    message: `${pageKey} page banner updated successfully`,
    statusCode: HTTP_STATUS.OK,
    data,
  });
});

/**
 * PATCH /api/admin/settings/company-profile — upload company profile PDF
 */
export const updateCompanyProfile = asyncHandler(async (req, res) => {
  const data = await settingsService.updateCompanyProfile(req.file);

  return successResponse(res, {
    message: 'Company profile updated successfully',
    statusCode: HTTP_STATUS.OK,
    data,
  });
});

export default {
  getSettings,
  getAdminSettings,
  updateSettings,
  updateLogo,
  updateFavicon,
  updateHomeBanner,
  updateWhyChooseImage,
  updatePageBanner,
  updateCompanyProfile,
};
