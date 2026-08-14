import quotationService from '../services/quotationService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
  userAgent: req.get('user-agent'),
});

export const submitQuotation = asyncHandler(async (req, res) => {
  const data = await quotationService.submitQuotation(
    req.body,
    req.file || null,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Quotation request submitted successfully',
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const getQuotationStatus = asyncHandler(async (req, res) => {
  const data = await quotationService.getPublicStatus(
    req.params.quotationNumber
  );
  return successResponse(res, {
    message: 'Quotation status retrieved successfully',
    data,
  });
});

export const getQuotations = asyncHandler(async (req, res) => {
  const result = await quotationService.getQuotations(req.query);
  return successResponse(res, {
    message: 'Quotations retrieved successfully',
    data: result.quotations,
    meta: result.meta,
  });
});

export const getQuotation = asyncHandler(async (req, res) => {
  const data = await quotationService.getQuotationById(req.params.id);
  return successResponse(res, {
    message: 'Quotation retrieved successfully',
    data,
  });
});

export const updateQuotation = asyncHandler(async (req, res) => {
  const data = await quotationService.updateQuotation(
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

export const deleteQuotation = asyncHandler(async (req, res) => {
  const data = await quotationService.deleteQuotation(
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
  const data = await quotationService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Quotation status updated successfully',
    data,
  });
});

export const changePriority = asyncHandler(async (req, res) => {
  const data = await quotationService.changePriority(
    req.params.id,
    req.body.priority,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Quotation priority updated successfully',
    data,
  });
});

export const assignQuotation = asyncHandler(async (req, res) => {
  const data = await quotationService.assignQuotation(
    req.params.id,
    req.body.assignedTo,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Quotation assigned successfully',
    data,
  });
});

export const sendEmail = asyncHandler(async (req, res) => {
  const data = await quotationService.sendEmail(
    req.params.id,
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Email sent successfully',
    data,
  });
});

export const getWhatsAppLink = asyncHandler(async (req, res) => {
  const data = await quotationService.getWhatsAppLink(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'WhatsApp link generated successfully',
    data,
  });
});

export const getDashboard = asyncHandler(async (_req, res) => {
  const data = await quotationService.getDashboard();
  return successResponse(res, {
    message: 'Quotation dashboard retrieved successfully',
    data,
  });
});

export const exportQuotations = asyncHandler(async (req, res) => {
  const result = await quotationService.exportQuotations(req.query);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${result.filename}"`
  );
  return res.status(HTTP_STATUS.OK).send(result.content);
});

export default {
  submitQuotation,
  getQuotationStatus,
  getQuotations,
  getQuotation,
  updateQuotation,
  deleteQuotation,
  changeStatus,
  changePriority,
  assignQuotation,
  sendEmail,
  getWhatsAppLink,
  getDashboard,
  exportQuotations,
};
