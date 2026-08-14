import eventRegistrationService from '../services/eventRegistrationService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const registerForEvent = asyncHandler(async (req, res) => {
  const data = await eventRegistrationService.register(
    req.params.id,
    req.body,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Registration successful',
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const listRegistrations = asyncHandler(async (req, res) => {
  const result = await eventRegistrationService.listRegistrations(
    req.params.eventId || req.params.id,
    req.query
  );
  return successResponse(res, {
    message: 'Registrations retrieved successfully',
    data: result.registrations,
    meta: result.meta,
  });
});

export const changeRegistrationStatus = asyncHandler(async (req, res) => {
  const data = await eventRegistrationService.changeRegistrationStatus(
    req.params.eventId,
    req.params.registrationId,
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
  registerForEvent,
  listRegistrations,
  changeRegistrationStatus,
};
