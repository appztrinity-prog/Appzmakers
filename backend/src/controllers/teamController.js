import teamService from '../services/teamService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createTeam = asyncHandler(async (req, res) => {
  const data = await teamService.createTeam(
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

export const updateTeam = asyncHandler(async (req, res) => {
  const data = await teamService.updateTeam(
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

export const deleteTeam = asyncHandler(async (req, res) => {
  const data = await teamService.deleteTeam(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const getTeam = asyncHandler(async (req, res) => {
  const data = await teamService.getTeamById(req.params.id);
  return successResponse(res, {
    message: 'Team retrieved successfully',
    data,
  });
});

export const getTeams = asyncHandler(async (req, res) => {
  const result = await teamService.getTeams(req.query);
  return successResponse(res, {
    message: 'Teams retrieved successfully',
    data: result.teams,
    meta: result.meta,
  });
});

export const getPublicTeams = asyncHandler(async (req, res) => {
  const result = await teamService.getPublicTeams(req.query);
  return successResponse(res, {
    message: 'Teams retrieved successfully',
    data: result.teams,
    meta: result.meta,
  });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await teamService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Team status updated successfully',
    data,
  });
});

export default {
  createTeam,
  updateTeam,
  deleteTeam,
  getTeam,
  getTeams,
  getPublicTeams,
  changeStatus,
};
