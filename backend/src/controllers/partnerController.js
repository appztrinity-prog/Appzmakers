import partnerService from '../services/partnerService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createPartner = asyncHandler(async (req, res) => {
  const data = await partnerService.createPartner(req.body, req.user, requestMeta(req));
  return successResponse(res, {
    message: MESSAGES.CREATED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const updatePartner = asyncHandler(async (req, res) => {
  const data = await partnerService.updatePartner(req.params.id, req.body, req.user, requestMeta(req));
  return successResponse(res, { message: MESSAGES.UPDATED, data });
});

export const deletePartner = asyncHandler(async (req, res) => {
  const data = await partnerService.deletePartner(req.params.id, req.user, requestMeta(req));
  return successResponse(res, { message: MESSAGES.DELETED, data });
});

export const getPartner = asyncHandler(async (req, res) => {
  const data = await partnerService.getPartnerById(req.params.id);
  return successResponse(res, { message: 'Partner retrieved successfully', data });
});

export const getPartners = asyncHandler(async (req, res) => {
  const result = await partnerService.getPartners(req.query);
  return successResponse(res, {
    message: 'Partners retrieved successfully',
    data: result.partners,
    meta: result.meta,
  });
});

export const getPublicPartners = asyncHandler(async (req, res) => {
  const result = await partnerService.getPublicPartners(req.query);
  return successResponse(res, {
    message: 'Partners retrieved successfully',
    data: result.partners,
    meta: result.meta,
  });
});

export const getPublicPartner = asyncHandler(async (req, res) => {
  const data = await partnerService.getPublicPartnerById(req.params.id);
  return successResponse(res, { message: 'Partner retrieved successfully', data });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await partnerService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, { message: MESSAGES.UPDATED, data });
});

export default {
  createPartner,
  updatePartner,
  deletePartner,
  getPartner,
  getPartners,
  getPublicPartners,
  getPublicPartner,
  changeStatus,
};
