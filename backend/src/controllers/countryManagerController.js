import countryManagerService from '../services/countryManagerService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createCountryManager = asyncHandler(async (req, res) => {
  const data = await countryManagerService.createManager(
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

export const updateCountryManager = asyncHandler(async (req, res) => {
  const data = await countryManagerService.updateManager(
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

export const deleteCountryManager = asyncHandler(async (req, res) => {
  const data = await countryManagerService.deleteManager(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const getCountryManager = asyncHandler(async (req, res) => {
  const data = await countryManagerService.getManagerById(req.params.id);
  return successResponse(res, {
    message: 'Country manager retrieved successfully',
    data,
  });
});

export const getCountryManagers = asyncHandler(async (req, res) => {
  const result = await countryManagerService.getManagers(req.query);
  return successResponse(res, {
    message: 'Country managers retrieved successfully',
    data: result.managers,
    meta: result.meta,
  });
});

export const changeCountryManagerStatus = asyncHandler(async (req, res) => {
  const data = await countryManagerService.changeStatus(
    req.params.id,
    req.body.isActive,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Country manager status updated successfully',
    data,
  });
});

export default {
  createCountryManager,
  updateCountryManager,
  deleteCountryManager,
  getCountryManager,
  getCountryManagers,
  changeCountryManagerStatus,
};
