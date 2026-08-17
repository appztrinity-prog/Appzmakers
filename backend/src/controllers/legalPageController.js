import legalPageService from '../services/legalPageService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createLegalPage = asyncHandler(async (req, res) => {
  const data = await legalPageService.createLegalPage(req.body, req.user, requestMeta(req));
  return successResponse(res, {
    message: MESSAGES.CREATED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const updateLegalPage = asyncHandler(async (req, res) => {
  const data = await legalPageService.updateLegalPage(
    req.params.id,
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, { message: MESSAGES.UPDATED, data });
});

export const deleteLegalPage = asyncHandler(async (req, res) => {
  const data = await legalPageService.deleteLegalPage(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, { message: MESSAGES.DELETED, data });
});

export const getLegalPage = asyncHandler(async (req, res) => {
  const data = await legalPageService.getLegalPageById(req.params.id);
  return successResponse(res, { message: 'Legal page retrieved successfully', data });
});

export const getLegalPages = asyncHandler(async (req, res) => {
  const result = await legalPageService.getLegalPages(req.query);
  return successResponse(res, {
    message: 'Legal pages retrieved successfully',
    data: result.pages,
    meta: result.meta,
  });
});

export const getPublicLegalPages = asyncHandler(async (req, res) => {
  const result = await legalPageService.getPublicLegalPages(req.query);
  return successResponse(res, {
    message: 'Legal pages retrieved successfully',
    data: result.pages,
    meta: result.meta,
  });
});

export const getPublicLegalPageBySlug = asyncHandler(async (req, res) => {
  const data = await legalPageService.getPublicLegalPageBySlug(req.params.slug);
  return successResponse(res, { message: 'Legal page retrieved successfully', data });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await legalPageService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, { message: MESSAGES.UPDATED, data });
});

export default {
  createLegalPage,
  updateLegalPage,
  deleteLegalPage,
  getLegalPage,
  getLegalPages,
  getPublicLegalPages,
  getPublicLegalPageBySlug,
  changeStatus,
};
