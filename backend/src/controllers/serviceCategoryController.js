import serviceCategoryService from '../services/serviceCategoryService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS } from '../constants/index.js';
import { AppError } from '../helpers/AppError.js';

export const getPublicServiceCatalog = asyncHandler(async (req, res) => {
  const data = await serviceCategoryService.getPublicCatalog();
  return successResponse(res, {
    message: 'Service catalog retrieved successfully',
    data,
  });
});

export const getPublicServiceCategory = asyncHandler(async (req, res) => {
  const data = await serviceCategoryService.getCategoryBySlug(req.params.slug);
  if (!data) {
    throw new AppError('Service category not found', HTTP_STATUS.NOT_FOUND);
  }
  return successResponse(res, {
    message: 'Service category retrieved successfully',
    data,
  });
});

export const getAdminServiceCategories = asyncHandler(async (req, res) => {
  const data = await serviceCategoryService.getAdminCategories();
  return successResponse(res, {
    message: 'Service categories retrieved successfully',
    data,
  });
});

export const createAdminServiceCategory = asyncHandler(async (req, res) => {
  const data = await serviceCategoryService.createMainCategory(
    req.body,
    req.admin || req.user,
    { ip: req.ip }
  );
  return successResponse(res, {
    message: 'Service category created successfully',
    data,
    statusCode: HTTP_STATUS.CREATED,
  });
});

export const updateAdminServiceCategory = asyncHandler(async (req, res) => {
  const data = await serviceCategoryService.updateMainCategory(
    req.params.id,
    req.body,
    req.admin || req.user,
    { ip: req.ip }
  );
  return successResponse(res, {
    message: 'Service category updated successfully',
    data,
  });
});

export const deleteAdminServiceCategory = asyncHandler(async (req, res) => {
  const data = await serviceCategoryService.deleteMainCategory(
    req.params.id,
    req.admin || req.user,
    { ip: req.ip }
  );
  return successResponse(res, {
    message: 'Service category deleted successfully',
    data,
  });
});

export const changeAdminServiceCategoryStatus = asyncHandler(async (req, res) => {
  const status =
    req.body?.isActive !== undefined ? req.body.isActive : req.body?.status;
  const data = await serviceCategoryService.changeStatus(
    req.params.id,
    status,
    req.admin || req.user,
    { ip: req.ip }
  );
  return successResponse(res, {
    message: 'Service category status updated successfully',
    data,
  });
});

export default {
  getPublicServiceCatalog,
  getPublicServiceCategory,
  getAdminServiceCategories,
  createAdminServiceCategory,
  updateAdminServiceCategory,
  deleteAdminServiceCategory,
  changeAdminServiceCategoryStatus,
};
