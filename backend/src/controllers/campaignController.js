import campaignService from '../services/campaignService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createCampaign = asyncHandler(async (req, res) => {
  const data = await campaignService.createCampaign(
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

export const updateCampaign = asyncHandler(async (req, res) => {
  const data = await campaignService.updateCampaign(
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

export const deleteCampaign = asyncHandler(async (req, res) => {
  const data = await campaignService.deleteCampaign(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const getCampaigns = asyncHandler(async (req, res) => {
  const result = await campaignService.getCampaigns(req.query);
  return successResponse(res, {
    message: 'Campaigns retrieved successfully',
    data: result.campaigns,
    meta: result.meta,
  });
});

export const getCampaign = asyncHandler(async (req, res) => {
  const data = await campaignService.getCampaignById(req.params.id);
  return successResponse(res, {
    message: 'Campaign retrieved successfully',
    data,
  });
});

export const sendCampaign = asyncHandler(async (req, res) => {
  const data = await campaignService.sendCampaign(
    req.params.id,
    req.body || {},
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Campaign sent successfully',
    data,
  });
});

export const scheduleCampaign = asyncHandler(async (req, res) => {
  const data = await campaignService.scheduleCampaign(
    req.params.id,
    req.body.scheduledAt,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Campaign scheduled successfully',
    data,
  });
});

export const getTemplates = asyncHandler(async (_req, res) => {
  const data = campaignService.getTemplateCatalog();
  return successResponse(res, {
    message: 'Email templates retrieved successfully',
    data,
  });
});

export default {
  createCampaign,
  updateCampaign,
  deleteCampaign,
  getCampaigns,
  getCampaign,
  sendCampaign,
  scheduleCampaign,
  getTemplates,
};
