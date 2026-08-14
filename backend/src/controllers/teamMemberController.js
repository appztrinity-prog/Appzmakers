import teamMemberService from '../services/teamMemberService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createTeamMember = asyncHandler(async (req, res) => {
  const data = await teamMemberService.createTeamMember(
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

export const updateTeamMember = asyncHandler(async (req, res) => {
  const data = await teamMemberService.updateTeamMember(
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

export const deleteTeamMember = asyncHandler(async (req, res) => {
  const data = await teamMemberService.deleteTeamMember(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const getTeamMember = asyncHandler(async (req, res) => {
  const data = await teamMemberService.getTeamMemberById(req.params.id);
  return successResponse(res, {
    message: 'Team member retrieved successfully',
    data,
  });
});

export const getTeamMembers = asyncHandler(async (req, res) => {
  const result = await teamMemberService.getTeamMembers(req.query);
  return successResponse(res, {
    message: 'Team members retrieved successfully',
    data: result.teamMembers,
    meta: result.meta,
  });
});

export const getPublicTeamMembers = asyncHandler(async (req, res) => {
  const result = await teamMemberService.getPublicTeamMembers(req.query);
  return successResponse(res, {
    message: 'Team members retrieved successfully',
    data: result.teamMembers,
    meta: result.meta,
  });
});

export const getPublicTeamMember = asyncHandler(async (req, res) => {
  const data = await teamMemberService.getPublicTeamMemberById(req.params.id);
  return successResponse(res, {
    message: 'Team member retrieved successfully',
    data,
  });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await teamMemberService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Team member status updated successfully',
    data,
  });
});

export const toggleFeatured = asyncHandler(async (req, res) => {
  const data = await teamMemberService.toggleFeatured(
    req.params.id,
    req.body.isFeatured,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Team member featured flag updated successfully',
    data,
  });
});

export default {
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
  getTeamMember,
  getTeamMembers,
  getPublicTeamMembers,
  getPublicTeamMember,
  changeStatus,
  toggleFeatured,
};
