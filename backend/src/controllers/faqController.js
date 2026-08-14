import faqService from '../services/faqService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createFaq = asyncHandler(async (req, res) => {
  const data = await faqService.createFaq(req.body, req.user, requestMeta(req));
  return successResponse(res, {
    message: MESSAGES.CREATED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const updateFaq = asyncHandler(async (req, res) => {
  const data = await faqService.updateFaq(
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

export const deleteFaq = asyncHandler(async (req, res) => {
  const data = await faqService.deleteFaq(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const getFaq = asyncHandler(async (req, res) => {
  const data = await faqService.getFaqById(req.params.id);
  return successResponse(res, {
    message: 'FAQ retrieved successfully',
    data,
  });
});

export const getFaqs = asyncHandler(async (req, res) => {
  const result = await faqService.getFaqs(req.query);
  return successResponse(res, {
    message: 'FAQs retrieved successfully',
    data: result.faqs,
    meta: result.meta,
  });
});

export const getPublicFaqs = asyncHandler(async (req, res) => {
  const result = await faqService.getPublicFaqs(req.query);
  return successResponse(res, {
    message: 'FAQs retrieved successfully',
    data: result.faqs,
    meta: result.meta,
  });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await faqService.changeStatus(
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

export const toggleFeatured = asyncHandler(async (req, res) => {
  const data = await faqService.toggleFeatured(
    req.params.id,
    req.body.isFeatured,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'FAQ featured flag updated successfully',
    data,
  });
});

export default {
  createFaq,
  updateFaq,
  deleteFaq,
  getFaq,
  getFaqs,
  getPublicFaqs,
  changeStatus,
  toggleFeatured,
};
