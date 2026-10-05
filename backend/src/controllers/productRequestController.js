import productRequestService from '../services/productRequestService.js';
import emailOtpService from '../services/emailOtpService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
  userAgent: req.get('user-agent'),
});

export const sendProductRequestOtp = asyncHandler(async (req, res) => {
  const data = await emailOtpService.sendOtp(req.body);
  return successResponse(res, {
    message: 'Verification code sent to your email',
    data,
  });
});

export const verifyProductRequestOtp = asyncHandler(async (req, res) => {
  const data = await emailOtpService.verifyOtp(req.body);
  return successResponse(res, {
    message: 'Email verified successfully',
    data,
  });
});

export const submitProductRequest = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    requestType: req.body.requestType || req.body.type,
  };
  const data = await productRequestService.submitRequest(payload, requestMeta(req));
  return successResponse(res, {
    message: 'Request submitted successfully',
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const getProductRequests = asyncHandler(async (req, res) => {
  const result = await productRequestService.getRequests(req.query);
  return successResponse(res, {
    message: 'Product requests retrieved successfully',
    data: result.requests,
    meta: result.meta,
  });
});

export const getProductRequest = asyncHandler(async (req, res) => {
  const data = await productRequestService.getRequestById(req.params.id);
  return successResponse(res, {
    message: 'Product request retrieved successfully',
    data,
  });
});

export const changeProductRequestStatus = asyncHandler(async (req, res) => {
  const data = await productRequestService.changeStatus(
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

export const deleteProductRequest = asyncHandler(async (req, res) => {
  const data = await productRequestService.deleteRequest(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});
