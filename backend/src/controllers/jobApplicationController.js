import jobApplicationService from '../services/jobApplicationService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const applyForJob = asyncHandler(async (req, res) => {
  const data = await jobApplicationService.apply(
    req.body,
    req.file || null,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Application submitted successfully',
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const getApplicationStatus = asyncHandler(async (req, res) => {
  const data = await jobApplicationService.getPublicStatus(
    req.params.applicationNumber
  );
  return successResponse(res, {
    message: 'Application status retrieved successfully',
    data,
  });
});

export const getApplications = asyncHandler(async (req, res) => {
  const result = await jobApplicationService.getApplications(req.query);
  return successResponse(res, {
    message: 'Applications retrieved successfully',
    data: result.applications,
    meta: result.meta,
  });
});

export const getApplication = asyncHandler(async (req, res) => {
  const data = await jobApplicationService.getApplicationById(req.params.id);
  return successResponse(res, {
    message: 'Application retrieved successfully',
    data,
  });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const data = await jobApplicationService.updateApplication(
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

export const deleteApplication = asyncHandler(async (req, res) => {
  const data = await jobApplicationService.deleteApplication(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await jobApplicationService.changeStatus(
    req.params.id,
    req.body.status,
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Application status updated successfully',
    data,
  });
});

export const scheduleInterview = asyncHandler(async (req, res) => {
  const data = await jobApplicationService.scheduleInterview(
    req.params.id,
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Interview scheduled successfully',
    data,
  });
});

export const updateRemarks = asyncHandler(async (req, res) => {
  const data = await jobApplicationService.updateRemarks(
    req.params.id,
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Remarks updated successfully',
    data,
  });
});

export const getAnalytics = asyncHandler(async (req, res) => {
  const data = await jobApplicationService.getAnalytics();
  return successResponse(res, {
    message: 'Application analytics retrieved successfully',
    data,
  });
});

export const exportApplications = asyncHandler(async (req, res) => {
  const result = await jobApplicationService.exportApplications(req.query);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${result.filename}"`
  );
  return res.status(HTTP_STATUS.OK).send(result.content);
});

export default {
  applyForJob,
  getApplicationStatus,
  getApplications,
  getApplication,
  updateApplication,
  deleteApplication,
  changeStatus,
  scheduleInterview,
  updateRemarks,
  getAnalytics,
  exportApplications,
};
