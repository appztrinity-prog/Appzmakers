import eventService from '../services/eventService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createEvent = asyncHandler(async (req, res) => {
  const data = await eventService.createEvent(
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

export const updateEvent = asyncHandler(async (req, res) => {
  const data = await eventService.updateEvent(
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

export const deleteEvent = asyncHandler(async (req, res) => {
  const data = await eventService.deleteEvent(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const getEvent = asyncHandler(async (req, res) => {
  const data = await eventService.getEventById(req.params.id);
  return successResponse(res, {
    message: 'Event retrieved successfully',
    data,
  });
});

export const getEvents = asyncHandler(async (req, res) => {
  const result = await eventService.getEvents(req.query);
  return successResponse(res, {
    message: 'Events retrieved successfully',
    data: result.events,
    meta: result.meta,
  });
});

export const getPublicEvents = asyncHandler(async (req, res) => {
  const result = await eventService.getPublicEvents(req.query);
  return successResponse(res, {
    message: 'Events retrieved successfully',
    data: result.events,
    meta: result.meta,
  });
});

export const getUpcomingEvents = asyncHandler(async (req, res) => {
  const result = await eventService.getUpcomingEvents(req.query);
  return successResponse(res, {
    message: 'Upcoming events retrieved successfully',
    data: result.events,
    meta: result.meta,
  });
});

export const getPastEvents = asyncHandler(async (req, res) => {
  const result = await eventService.getPastEvents(req.query);
  return successResponse(res, {
    message: 'Past events retrieved successfully',
    data: result.events,
    meta: result.meta,
  });
});

export const getEventBySlug = asyncHandler(async (req, res) => {
  const data = await eventService.getEventBySlug(req.params.slug);
  return successResponse(res, {
    message: 'Event retrieved successfully',
    data,
  });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await eventService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Event status updated successfully',
    data,
  });
});

export const toggleFeatured = asyncHandler(async (req, res) => {
  const data = await eventService.toggleFeatured(
    req.params.id,
    req.body.isFeatured,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Event featured flag updated successfully',
    data,
  });
});

export default {
  createEvent,
  updateEvent,
  deleteEvent,
  getEvent,
  getEvents,
  getPublicEvents,
  getUpcomingEvents,
  getPastEvents,
  getEventBySlug,
  changeStatus,
  toggleFeatured,
};
