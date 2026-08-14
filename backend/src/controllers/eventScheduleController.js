import eventScheduleService from '../services/eventScheduleService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const listSchedules = asyncHandler(async (req, res) => {
  const data = await eventScheduleService.listSchedules(req.params.eventId);
  return successResponse(res, {
    message: 'Schedules retrieved successfully',
    data,
  });
});

export const createSchedule = asyncHandler(async (req, res) => {
  const data = await eventScheduleService.createSchedule(
    req.params.eventId,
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

export const updateSchedule = asyncHandler(async (req, res) => {
  const data = await eventScheduleService.updateSchedule(
    req.params.eventId,
    req.params.scheduleId,
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.UPDATED,
    data,
  });
});

export const deleteSchedule = asyncHandler(async (req, res) => {
  const data = await eventScheduleService.deleteSchedule(
    req.params.eventId,
    req.params.scheduleId,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export default {
  listSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
};
