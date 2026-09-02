import startupService from '../services/startupService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createStartup = asyncHandler(async (req, res) => {
  const data = await startupService.createStartup(req.body, req.user, requestMeta(req));
  return successResponse(res, {
    message: MESSAGES.CREATED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const updateStartup = asyncHandler(async (req, res) => {
  const data = await startupService.updateStartup(
    req.params.id,
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, { message: MESSAGES.UPDATED, data });
});

export const deleteStartup = asyncHandler(async (req, res) => {
  const data = await startupService.deleteStartup(req.params.id, req.user, requestMeta(req));
  return successResponse(res, { message: MESSAGES.DELETED, data });
});

export const getStartup = asyncHandler(async (req, res) => {
  const data = await startupService.getStartupById(req.params.id);
  return successResponse(res, { message: 'Startup retrieved successfully', data });
});

export const getStartups = asyncHandler(async (req, res) => {
  const result = await startupService.getStartups(req.query);
  return successResponse(res, {
    message: 'Startups retrieved successfully',
    data: result.startups,
    meta: result.meta,
  });
});

export const getPublicStartups = asyncHandler(async (req, res) => {
  const result = await startupService.getPublicStartups(req.query);
  return successResponse(res, {
    message: 'Startups retrieved successfully',
    data: result.startups,
    meta: result.meta,
  });
});

export const getPublicStartupBySlug = asyncHandler(async (req, res) => {
  const data = await startupService.getStartupBySlug(req.params.slug, { publicOnly: true });
  return successResponse(res, { message: 'Startup retrieved successfully', data });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await startupService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, { message: MESSAGES.UPDATED, data });
});

export default {
  createStartup,
  updateStartup,
  deleteStartup,
  getStartup,
  getStartups,
  getPublicStartups,
  getPublicStartupBySlug,
  changeStatus,
};
