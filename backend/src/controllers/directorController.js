import directorService from '../services/directorService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createDirector = asyncHandler(async (req, res) => {
  const data = await directorService.createDirector(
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

export const updateDirector = asyncHandler(async (req, res) => {
  const data = await directorService.updateDirector(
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

export const deleteDirector = asyncHandler(async (req, res) => {
  const data = await directorService.deleteDirector(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const getDirector = asyncHandler(async (req, res) => {
  const data = await directorService.getDirectorById(req.params.id);
  return successResponse(res, {
    message: 'Director retrieved successfully',
    data,
  });
});

export const getDirectors = asyncHandler(async (req, res) => {
  const result = await directorService.getDirectors(req.query);
  return successResponse(res, {
    message: 'Directors retrieved successfully',
    data: result.directors,
    meta: result.meta,
  });
});

export const getPublicDirectors = asyncHandler(async (req, res) => {
  const result = await directorService.getPublicDirectors(req.query);
  return successResponse(res, {
    message: 'Directors retrieved successfully',
    data: result.directors,
    meta: result.meta,
  });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await directorService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.UPDATED,
    data,
  });
});

export default {
  createDirector,
  updateDirector,
  deleteDirector,
  getDirector,
  getDirectors,
  getPublicDirectors,
  changeStatus,
};
