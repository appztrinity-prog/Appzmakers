import managerService from '../services/managerService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createManager = asyncHandler(async (req, res) => {
  const data = await managerService.createManager(req.body, req.user, requestMeta(req));
  return successResponse(res, {
    message: MESSAGES.CREATED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const updateManager = asyncHandler(async (req, res) => {
  const data = await managerService.updateManager(
    req.params.id,
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, { message: MESSAGES.UPDATED, data });
});

export const deleteManager = asyncHandler(async (req, res) => {
  const data = await managerService.deleteManager(req.params.id, req.user, requestMeta(req));
  return successResponse(res, { message: MESSAGES.DELETED, data });
});

export const getManager = asyncHandler(async (req, res) => {
  const data = await managerService.getManagerById(req.params.id);
  return successResponse(res, { message: 'Manager retrieved successfully', data });
});

export const getManagers = asyncHandler(async (req, res) => {
  const result = await managerService.getManagers(req.query);
  return successResponse(res, {
    message: 'Managers retrieved successfully',
    data: result.managers,
    meta: result.meta,
  });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const isActive =
    req.body.isActive ??
    req.body.is_active ??
    (req.body.status === 'active' || req.body.status === true);
  const data = await managerService.changeStatus(
    req.params.id,
    isActive,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, { message: MESSAGES.UPDATED, data });
});

export default {
  createManager,
  updateManager,
  deleteManager,
  getManager,
  getManagers,
  changeStatus,
};
