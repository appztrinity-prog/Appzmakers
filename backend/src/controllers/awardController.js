import awardService from '../services/awardService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createAward = asyncHandler(async (req, res) => {
  const data = await awardService.createAward(req.body, req.user, requestMeta(req));
  return successResponse(res, {
    message: MESSAGES.CREATED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const updateAward = asyncHandler(async (req, res) => {
  const data = await awardService.updateAward(req.params.id, req.body, req.user, requestMeta(req));
  return successResponse(res, { message: MESSAGES.UPDATED, data });
});

export const deleteAward = asyncHandler(async (req, res) => {
  const data = await awardService.deleteAward(req.params.id, req.user, requestMeta(req));
  return successResponse(res, { message: MESSAGES.DELETED, data });
});

export const getAward = asyncHandler(async (req, res) => {
  const data = await awardService.getAwardById(req.params.id);
  return successResponse(res, { message: 'Award retrieved successfully', data });
});

export const getAwards = asyncHandler(async (req, res) => {
  const result = await awardService.getAwards(req.query);
  return successResponse(res, {
    message: 'Awards retrieved successfully',
    data: result.awards,
    meta: result.meta,
  });
});

export const getPublicAwards = asyncHandler(async (req, res) => {
  const result = await awardService.getPublicAwards(req.query);
  return successResponse(res, {
    message: 'Awards retrieved successfully',
    data: result.awards,
    meta: result.meta,
  });
});

export const getPublicAward = asyncHandler(async (req, res) => {
  const data = await awardService.getPublicAwardById(req.params.id);
  return successResponse(res, { message: 'Award retrieved successfully', data });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await awardService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, { message: MESSAGES.UPDATED, data });
});

export default {
  createAward,
  updateAward,
  deleteAward,
  getAward,
  getAwards,
  getPublicAwards,
  getPublicAward,
  changeStatus,
};
