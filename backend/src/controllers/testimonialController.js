import testimonialService from '../services/testimonialService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createTestimonial = asyncHandler(async (req, res) => {
  const data = await testimonialService.createTestimonial(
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

export const updateTestimonial = asyncHandler(async (req, res) => {
  const data = await testimonialService.updateTestimonial(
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

export const deleteTestimonial = asyncHandler(async (req, res) => {
  const data = await testimonialService.deleteTestimonial(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const getTestimonial = asyncHandler(async (req, res) => {
  const data = await testimonialService.getTestimonialById(req.params.id);
  return successResponse(res, {
    message: 'Testimonial retrieved successfully',
    data,
  });
});

export const getTestimonials = asyncHandler(async (req, res) => {
  const result = await testimonialService.getTestimonials(req.query);
  return successResponse(res, {
    message: 'Testimonials retrieved successfully',
    data: result.testimonials,
    meta: result.meta,
  });
});

export const getPublicTestimonials = asyncHandler(async (req, res) => {
  const result = await testimonialService.getPublicTestimonials(req.query);
  return successResponse(res, {
    message: 'Testimonials retrieved successfully',
    data: result.testimonials,
    meta: result.meta,
  });
});

export const getFeaturedTestimonials = asyncHandler(async (req, res) => {
  const result = await testimonialService.getFeaturedTestimonials(req.query);
  return successResponse(res, {
    message: 'Featured testimonials retrieved successfully',
    data: result.testimonials,
    meta: result.meta,
  });
});

export const getPublicTestimonial = asyncHandler(async (req, res) => {
  const data = await testimonialService.getPublicTestimonialById(req.params.id);
  return successResponse(res, {
    message: 'Testimonial retrieved successfully',
    data,
  });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await testimonialService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Testimonial status updated successfully',
    data,
  });
});

export const toggleFeatured = asyncHandler(async (req, res) => {
  const data = await testimonialService.toggleFeatured(
    req.params.id,
    req.body.isFeatured,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Testimonial featured flag updated successfully',
    data,
  });
});

export const verifyTestimonial = asyncHandler(async (req, res) => {
  const data = await testimonialService.verifyTestimonial(
    req.params.id,
    req.body.isVerified,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Testimonial verification updated successfully',
    data,
  });
});

export const reorderTestimonials = asyncHandler(async (req, res) => {
  const data = await testimonialService.reorderTestimonials(
    req.body.items,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Testimonials reordered successfully',
    data,
  });
});

export default {
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getTestimonial,
  getTestimonials,
  getPublicTestimonials,
  getFeaturedTestimonials,
  getPublicTestimonial,
  changeStatus,
  toggleFeatured,
  verifyTestimonial,
  reorderTestimonials,
};
