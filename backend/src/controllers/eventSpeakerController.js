import eventSpeakerService from '../services/eventSpeakerService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const listSpeakers = asyncHandler(async (req, res) => {
  const data = await eventSpeakerService.listSpeakers(req.params.eventId);
  return successResponse(res, {
    message: 'Speakers retrieved successfully',
    data,
  });
});

export const createSpeaker = asyncHandler(async (req, res) => {
  const data = await eventSpeakerService.createSpeaker(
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

export const updateSpeaker = asyncHandler(async (req, res) => {
  const data = await eventSpeakerService.updateSpeaker(
    req.params.eventId,
    req.params.speakerId,
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.UPDATED,
    data,
  });
});

export const deleteSpeaker = asyncHandler(async (req, res) => {
  const data = await eventSpeakerService.deleteSpeaker(
    req.params.eventId,
    req.params.speakerId,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export default {
  listSpeakers,
  createSpeaker,
  updateSpeaker,
  deleteSpeaker,
};
