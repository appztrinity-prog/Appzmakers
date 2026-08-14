import vacancyService from '../services/vacancyService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createVacancy = asyncHandler(async (req, res) => {
  const data = await vacancyService.createVacancy(
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.CREATED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const updateVacancy = asyncHandler(async (req, res) => {
  const data = await vacancyService.updateVacancy(
    req.params.id,
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.UPDATED,
    data,
  });
});

export const deleteVacancy = asyncHandler(async (req, res) => {
  const data = await vacancyService.deleteVacancy(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const getVacancy = asyncHandler(async (req, res) => {
  const data = await vacancyService.getVacancyById(req.params.id);
  return successResponse(res, {
    message: 'Vacancy retrieved successfully',
    data,
  });
});

export const getVacancies = asyncHandler(async (req, res) => {
  const result = await vacancyService.getVacancies(req.query);
  return successResponse(res, {
    message: 'Vacancies retrieved successfully',
    data: result.vacancies,
    meta: result.meta,
  });
});

export const getPublicVacancies = asyncHandler(async (req, res) => {
  const result = await vacancyService.getPublicVacancies(req.query);
  return successResponse(res, {
    message: 'Vacancies retrieved successfully',
    data: result.vacancies,
    meta: result.meta,
  });
});

export const getFeaturedVacancies = asyncHandler(async (req, res) => {
  const result = await vacancyService.getFeaturedVacancies(req.query);
  return successResponse(res, {
    message: 'Featured vacancies retrieved successfully',
    data: result.vacancies,
    meta: result.meta,
  });
});

export const getLatestVacancies = asyncHandler(async (req, res) => {
  const result = await vacancyService.getLatestVacancies(req.query);
  return successResponse(res, {
    message: 'Latest vacancies retrieved successfully',
    data: result.vacancies,
    meta: result.meta,
  });
});

export const getPublicVacancy = asyncHandler(async (req, res) => {
  const data = await vacancyService.getPublicVacancyBySlug(req.params.slug);
  return successResponse(res, {
    message: 'Vacancy retrieved successfully',
    data,
  });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await vacancyService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Vacancy status updated successfully',
    data,
  });
});

export const toggleFeatured = asyncHandler(async (req, res) => {
  const data = await vacancyService.toggleFeatured(
    req.params.id,
    req.body.isFeatured,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Vacancy featured flag updated successfully',
    data,
  });
});

export const duplicateVacancy = asyncHandler(async (req, res) => {
  const data = await vacancyService.duplicateVacancy(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Vacancy duplicated successfully',
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const reorderVacancies = asyncHandler(async (req, res) => {
  const data = await vacancyService.reorderVacancies(
    req.body.items,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Vacancies reordered successfully',
    data,
  });
});

export default {
  createVacancy,
  updateVacancy,
  deleteVacancy,
  getVacancy,
  getVacancies,
  getPublicVacancies,
  getFeaturedVacancies,
  getLatestVacancies,
  getPublicVacancy,
  changeStatus,
  toggleFeatured,
  duplicateVacancy,
  reorderVacancies,
};
