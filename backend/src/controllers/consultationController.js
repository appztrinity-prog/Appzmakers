import consultationService from '../services/consultationService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
  userAgent: req.get('user-agent'),
});

export const submitConsultation = asyncHandler(async (req, res) => {
  const data = await consultationService.submitBooking(
    req.body,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Consultation booking submitted successfully',
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const getConsultationStatus = asyncHandler(async (req, res) => {
  const data = await consultationService.getPublicStatus(
    req.params.bookingNumber
  );
  return successResponse(res, {
    message: 'Consultation status retrieved successfully',
    data,
  });
});

export const getConsultations = asyncHandler(async (req, res) => {
  const result = await consultationService.getConsultations(req.query);
  return successResponse(res, {
    message: 'Consultations retrieved successfully',
    data: result.consultations,
    meta: result.meta,
  });
});

export const getConsultation = asyncHandler(async (req, res) => {
  const data = await consultationService.getConsultationById(req.params.id);
  return successResponse(res, {
    message: 'Consultation retrieved successfully',
    data,
  });
});

export const updateConsultation = asyncHandler(async (req, res) => {
  const data = await consultationService.updateConsultation(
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

export const deleteConsultation = asyncHandler(async (req, res) => {
  const data = await consultationService.deleteConsultation(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const changeConsultationStatus = asyncHandler(async (req, res) => {
  const data = await consultationService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Consultation status updated successfully',
    data,
  });
});

export const assignManager = asyncHandler(async (req, res) => {
  const data = await consultationService.assignManager(
    req.params.id,
    req.body.managerId,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Manager assigned successfully',
    data,
  });
});

export const createCalendar = asyncHandler(async (req, res) => {
  const data = await consultationService.createCalendar(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Calendar event created successfully',
    data,
  });
});

export const sendConsultationEmail = asyncHandler(async (req, res) => {
  const data = await consultationService.sendEmail(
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
  const data = await consultationService.getWhatsAppLink(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'WhatsApp link generated successfully',
    data,
  });
});

export const getConsultationDashboard = asyncHandler(async (req, res) => {
  const data = await consultationService.getDashboard();
  return successResponse(res, {
    message: 'Consultation dashboard retrieved successfully',
    data,
  });
});

export const exportConsultations = asyncHandler(async (req, res) => {
  const csv = await consultationService.exportConsultations(req.query);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader(
    'Content-Disposition',
    'attachment; filename="consultations.csv"'
  );
  return res.status(200).send(csv);
});

export const getPublicConsultants = asyncHandler(async (req, res) => {
  const data = await consultationService.getPublicConsultants(req.query);
  return successResponse(res, {
    message: 'Consultants retrieved successfully',
    data,
  });
});

export const getConsultantAvailability = asyncHandler(async (req, res) => {
  const data = await consultationService.getConsultantAvailability(req.query);
  return successResponse(res, {
    message: 'Consultant availability retrieved successfully',
    data,
  });
});

export default {
  submitConsultation,
  getConsultationStatus,
  getPublicConsultants,
  getConsultantAvailability,
  getConsultations,
  getConsultation,
  updateConsultation,
  deleteConsultation,
  changeConsultationStatus,
  assignManager,
  createCalendar,
  sendConsultationEmail,
  getWhatsAppLink,
  getConsultationDashboard,
  exportConsultations,
};
