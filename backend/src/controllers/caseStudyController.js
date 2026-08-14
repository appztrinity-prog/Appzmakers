import caseStudyService from '../services/caseStudyService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

/**
 * POST /api/admin/case-studies
 */
export const createCaseStudy = asyncHandler(async (req, res) => {
  const data = await caseStudyService.createCaseStudy(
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

/**
 * PUT /api/admin/case-studies/:id
 */
export const updateCaseStudy = asyncHandler(async (req, res) => {
  const data = await caseStudyService.updateCaseStudy(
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

/**
 * DELETE /api/admin/case-studies/:id
 */
export const deleteCaseStudy = asyncHandler(async (req, res) => {
  const data = await caseStudyService.deleteCaseStudy(
    req.params.id,
    req.user,
    requestMeta(req)
  );

  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

/**
 * GET /api/admin/case-studies/:id
 */
export const getCaseStudy = asyncHandler(async (req, res) => {
  const data = await caseStudyService.getCaseStudyById(req.params.id);

  return successResponse(res, {
    message: 'Case study retrieved successfully',
    data,
  });
});

/**
 * GET /api/admin/case-studies
 */
export const getCaseStudies = asyncHandler(async (req, res) => {
  const result = await caseStudyService.getCaseStudies(req.query);

  return successResponse(res, {
    message: 'Case studies retrieved successfully',
    data: result.caseStudies,
    meta: result.meta,
  });
});

/**
 * GET /api/case-studies (public — PUBLISHED only)
 */
export const getPublicCaseStudies = asyncHandler(async (req, res) => {
  const result = await caseStudyService.getPublicCaseStudies(req.query);

  return successResponse(res, {
    message: 'Case studies retrieved successfully',
    data: result.caseStudies,
    meta: result.meta,
  });
});

/**
 * GET /api/case-studies/:slug
 */
export const getCaseStudyBySlug = asyncHandler(async (req, res) => {
  const data = await caseStudyService.getCaseStudyBySlug(req.params.slug);

  return successResponse(res, {
    message: 'Case study retrieved successfully',
    data,
  });
});

/**
 * PATCH /api/admin/case-studies/:id/status
 */
export const changeStatus = asyncHandler(async (req, res) => {
  const data = await caseStudyService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );

  return successResponse(res, {
    message: 'Case study status updated successfully',
    data,
  });
});

/**
 * PATCH /api/admin/case-studies/:id/featured
 */
export const toggleFeatured = asyncHandler(async (req, res) => {
  const data = await caseStudyService.toggleFeatured(
    req.params.id,
    req.body.isFeatured,
    req.user,
    requestMeta(req)
  );

  return successResponse(res, {
    message: 'Case study featured flag updated successfully',
    data,
  });
});

/**
 * PATCH /api/admin/case-studies/reorder
 */
export const reorderCaseStudies = asyncHandler(async (req, res) => {
  const data = await caseStudyService.reorderCaseStudies(
    req.body.items,
    req.user,
    requestMeta(req)
  );

  return successResponse(res, {
    message: 'Case studies reordered successfully',
    data,
  });
});

export default {
  createCaseStudy,
  updateCaseStudy,
  deleteCaseStudy,
  getCaseStudy,
  getCaseStudies,
  getPublicCaseStudies,
  getCaseStudyBySlug,
  changeStatus,
  toggleFeatured,
  reorderCaseStudies,
};
