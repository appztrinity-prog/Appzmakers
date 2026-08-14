import countryService from '../services/countryService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createCountry = asyncHandler(async (req, res) => {
  const data = await countryService.createCountry(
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

export const updateCountry = asyncHandler(async (req, res) => {
  const data = await countryService.updateCountry(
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

export const deleteCountry = asyncHandler(async (req, res) => {
  const data = await countryService.deleteCountry(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const getCountry = asyncHandler(async (req, res) => {
  const data = await countryService.getCountryById(req.params.id);
  return successResponse(res, {
    message: 'Country retrieved successfully',
    data,
  });
});

export const getCountries = asyncHandler(async (req, res) => {
  const result = await countryService.getCountries(req.query);
  return successResponse(res, {
    message: 'Countries retrieved successfully',
    data: result.countries,
    meta: result.meta,
  });
});

export const getPublicCountries = asyncHandler(async (req, res) => {
  const result = await countryService.getPublicCountries(req.query);
  return successResponse(res, {
    message: 'Countries retrieved successfully',
    data: result.countries,
    meta: result.meta,
  });
});

export const getPublicManagers = asyncHandler(async (req, res) => {
  const data = await countryService.getPublicManagers(req.params.id);
  return successResponse(res, {
    message: 'Managers retrieved successfully',
    data,
  });
});

export default {
  createCountry,
  updateCountry,
  deleteCountry,
  getCountry,
  getCountries,
  getPublicCountries,
  getPublicManagers,
};
