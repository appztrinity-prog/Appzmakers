import socialResponsibilityService from '../services/socialResponsibilityService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createAsr = asyncHandler(async (req, res) => {
  const data = await socialResponsibilityService.createItem(req.body, req.user, requestMeta(req));
  return successResponse(res, {
    message: MESSAGES.CREATED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const updateAsr = asyncHandler(async (req, res) => {
  const data = await socialResponsibilityService.updateItem(
    req.params.id,
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, { message: MESSAGES.UPDATED, data });
});

export const deleteAsr = asyncHandler(async (req, res) => {
  const data = await socialResponsibilityService.deleteItem(req.params.id, req.user, requestMeta(req));
  return successResponse(res, { message: MESSAGES.DELETED, data });
});

export const getAsr = asyncHandler(async (req, res) => {
  const data = await socialResponsibilityService.getById(req.params.id);
  return successResponse(res, { message: 'ASR initiative retrieved successfully', data });
});

export const getAsrList = asyncHandler(async (req, res) => {
  const result = await socialResponsibilityService.getAll(req.query);
  return successResponse(res, {
    message: 'ASR initiatives retrieved successfully',
    data: result.items,
    meta: result.meta,
  });
});

export const getPublicAsrList = asyncHandler(async (req, res) => {
  const result = await socialResponsibilityService.getPublicAll(req.query);
  return successResponse(res, {
    message: 'ASR initiatives retrieved successfully',
    data: result.items,
    meta: result.meta,
  });
});

export const getPublicAsr = asyncHandler(async (req, res) => {
  const data = await socialResponsibilityService.getPublicByIdOrSlug(req.params.idOrSlug);
  return successResponse(res, { message: 'ASR initiative retrieved successfully', data });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await socialResponsibilityService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, { message: MESSAGES.UPDATED, data });
});

export default {
  createAsr,
  updateAsr,
  deleteAsr,
  getAsr,
  getAsrList,
  getPublicAsrList,
  getPublicAsr,
  changeStatus,
};
