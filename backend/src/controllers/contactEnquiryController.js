import contactEnquiryService from '../services/contactEnquiryService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
  userAgent: req.get('user-agent'),
});

export const submitEnquiry = asyncHandler(async (req, res) => {
  const data = await contactEnquiryService.submitEnquiry(
    req.body,
    req.file || null,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Enquiry submitted successfully',
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const getEnquiryStatus = asyncHandler(async (req, res) => {
  const data = await contactEnquiryService.getPublicStatus(
    req.params.enquiryNumber
  );
  return successResponse(res, {
    message: 'Enquiry status retrieved successfully',
    data,
  });
});

export const getEnquiries = asyncHandler(async (req, res) => {
  const result = await contactEnquiryService.getEnquiries(req.query);
  return successResponse(res, {
    message: 'Enquiries retrieved successfully',
    data: result.enquiries,
    meta: result.meta,
  });
});

export const getEnquiry = asyncHandler(async (req, res) => {
  const data = await contactEnquiryService.getEnquiryById(req.params.id);
  return successResponse(res, {
    message: 'Enquiry retrieved successfully',
    data,
  });
});

export const updateEnquiry = asyncHandler(async (req, res) => {
  const data = await contactEnquiryService.updateEnquiry(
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

export const deleteEnquiry = asyncHandler(async (req, res) => {
  const data = await contactEnquiryService.deleteEnquiry(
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
  const data = await contactEnquiryService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Enquiry status updated successfully',
    data,
  });
});

export const assignEnquiry = asyncHandler(async (req, res) => {
  const data = await contactEnquiryService.assignEnquiry(
    req.params.id,
    req.body.assignedTo,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Enquiry assigned successfully',
    data,
  });
});

export const replyToEnquiry = asyncHandler(async (req, res) => {
  const data = await contactEnquiryService.replyToEnquiry(
    req.params.id,
    req.body.reply || req.body.adminReply || req.body.message,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Reply sent successfully',
    data,
  });
});

export const getAnalytics = asyncHandler(async (_req, res) => {
  const data = await contactEnquiryService.getAnalytics();
  return successResponse(res, {
    message: 'Enquiry analytics retrieved successfully',
    data,
  });
});

export const exportEnquiries = asyncHandler(async (req, res) => {
  const result = await contactEnquiryService.exportEnquiries(req.query);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${result.filename}"`
  );
  return res.status(HTTP_STATUS.OK).send(result.content);
});

export default {
  submitEnquiry,
  getEnquiryStatus,
  getEnquiries,
  getEnquiry,
  updateEnquiry,
  deleteEnquiry,
  changeStatus,
  assignEnquiry,
  replyToEnquiry,
  getAnalytics,
  exportEnquiries,
};
