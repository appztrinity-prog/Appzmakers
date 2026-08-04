import serviceService from '../services/serviceService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

/**
 * POST /api/admin/services
 */
export const createService = asyncHandler(async (req, res) => {
  const data = await serviceService.createService(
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
 * PUT /api/admin/services/:id
 */
export const updateService = asyncHandler(async (req, res) => {
  const data = await serviceService.updateService(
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
 * DELETE /api/admin/services/:id
 */
export const deleteService = asyncHandler(async (req, res) => {
  const data = await serviceService.deleteService(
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
 * GET /api/admin/services/:id
 */
export const getService = asyncHandler(async (req, res) => {
  const data = await serviceService.getServiceById(req.params.id);

  return successResponse(res, {
    message: 'Service retrieved successfully',
    data,
  });
});

/**
 * GET /api/admin/services
 */
export const getServices = asyncHandler(async (req, res) => {
  const result = await serviceService.getServices(req.query);

  return successResponse(res, {
    message: 'Services retrieved successfully',
    data: result.services,
    meta: result.meta,
  });
});

/**
 * GET /api/services (public — ACTIVE only)
 */
export const getPublicServices = asyncHandler(async (req, res) => {
  const result = await serviceService.getPublicServices(req.query);

  return successResponse(res, {
    message: 'Services retrieved successfully',
    data: result.services,
    meta: result.meta,
  });
});

/**
 * GET /api/services/:slug
 */
export const getServiceBySlug = asyncHandler(async (req, res) => {
  const data = await serviceService.getServiceBySlug(req.params.slug);

  return successResponse(res, {
    message: 'Service retrieved successfully',
    data,
  });
});

/**
 * PATCH /api/admin/services/:id/status
 */
export const changeStatus = asyncHandler(async (req, res) => {
  const data = await serviceService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );

  return successResponse(res, {
    message: 'Service status updated successfully',
    data,
  });
});

/**
 * PATCH /api/admin/services/reorder
 */
export const reorderServices = asyncHandler(async (req, res) => {
  const data = await serviceService.reorderServices(
    req.body.items,
    req.user,
    requestMeta(req)
  );

  return successResponse(res, {
    message: 'Services reordered successfully',
    data,
  });
});

export default {
  createService,
  updateService,
  deleteService,
  getService,
  getServices,
  getPublicServices,
  getServiceBySlug,
  changeStatus,
  reorderServices,
};
