import { Op } from 'sequelize';
import sequelize from '../config/database.js';
import ConsultationRepository from '../repositories/ConsultationRepository.js';
import CountryRepository from '../repositories/CountryRepository.js';
import CountryManagerRepository from '../repositories/CountryManagerRepository.js';
import DashboardNotificationRepository from '../repositories/DashboardNotificationRepository.js';
import googleCalendarService, {
  toUtcDateTime,
} from './googleCalendarService.js';
import { logActivity } from './activityLogService.js';
import {
  sendConsultationCustomerEmail,
  sendConsultationManagerEmail,
  sendConsultationAdminEmail,
  sendConsultationCustomEmail,
} from './emailService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import { getModels } from '../database/models/index.js';
import { env } from '../config/env.js';
import {
  HTTP_STATUS,
  CONSULTATION_TYPE,
  MEETING_PLATFORM,
  CONSULTATION_STATUS,
  CALENDAR_SYNC_STATUS,
  NOTIFICATION_TYPE,
} from '../constants/index.js';
import logger from '../utils/logger.js';

const consultationRepo = new ConsultationRepository();
const countryRepo = new CountryRepository();
const managerRepo = new CountryManagerRepository();
const notificationRepo = new DashboardNotificationRepository();

const stripHtml = (value = '') =>
  String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .trim();

const sanitizeText = (value, maxLen = 5000) =>
  stripHtml(value).slice(0, maxLen);

const parseNullableNumber = (value) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const num = Number(value);
  if (Number.isNaN(num)) {
    throw new AppError('Invalid numeric value', HTTP_STATUS.BAD_REQUEST);
  }
  return num;
};

const formatBooking = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const formatPublicStatus = (record) => {
  const data = formatBooking(record);
  return {
    bookingNumber: data.bookingNumber,
    status: data.status,
    fullName: data.fullName,
    preferredDate: data.preferredDate,
    preferredTime: data.preferredTime,
    customerTimezone: data.customerTimezone,
    meetingPlatform: data.meetingPlatform,
    meetingLink: data.meetingLink,
    country: data.country
      ? {
          id: data.country.id,
          countryName: data.country.countryName,
          countryCode: data.country.countryCode,
        }
      : null,
    manager: data.manager
      ? {
          id: data.manager.id,
          managerName: data.manager.managerName,
          designation: data.manager.designation,
        }
      : null,
    createdAt: data.createdAt,
  };
};

const buildBookingNumber = (year, sequence) =>
  `CONS-${year}-${String(sequence).padStart(6, '0')}`;

const formatTimeLabel = (timeStr) => {
  if (!timeStr) return '';
  const [hStr, mStr] = String(timeStr).split(':');
  let h = parseInt(hStr, 10);
  if (isNaN(h)) return timeStr;
  const m = mStr || '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  if (h === 0) h = 12;
  else if (h > 12) h -= 12;
  return `${String(h).padStart(2, '0')}:${m} ${ampm}`;
};

const normalizePhoneForWhatsApp = (phone) => {
  if (!phone) return null;
  return String(phone).replace(/[^\d]/g, '');
};

const buildWhatsAppUrl = (booking) => {
  const phone = normalizePhoneForWhatsApp(
    booking.manager?.whatsappNumber || booking.manager?.phone
  );
  if (!phone) return null;

  const message = [
    `New Consultation Booking: ${booking.bookingNumber}`,
    '',
    `Customer: ${booking.fullName}`,
    `Company: ${booking.companyName || '—'}`,
    `Email: ${booking.email}`,
    `Phone: ${booking.phone}`,
    `Language: ${booking.preferredLanguage || '—'}`,
    `Platform: ${booking.meetingPlatform}`,
    `Date: ${booking.preferredDate}`,
    `Time: ${booking.preferredTime} (${booking.customerTimezone})`,
    `Country: ${booking.country?.countryName || ''}`,
    '',
    booking.projectDescription
      ? `Project: ${String(booking.projectDescription).slice(0, 300)}`
      : '',
  ]
    .filter((line) => line !== undefined)
    .join('\n');

  return {
    whatsappUrl: `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
    phone,
    message,
  };
};

const getNotifyAdminEmail = async () => {
  try {
    const { WebsiteSetting } = getModels();
    const settings = await WebsiteSetting.findOne();
    if (settings?.contactEmail) return settings.contactEmail;
  } catch {
    /* ignore */
  }
  const from = env.smtp.from || '';
  const match = from.match(/<([^>]+)>/);
  return match?.[1] || env.smtp.user || null;
};

const csvEscape = (value) => {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
};

class ConsultationService {
  async submitBooking(payload, meta = {}) {
    const fullName = sanitizeText(payload.fullName, 150);
    const email = String(payload.email || '')
      .trim()
      .toLowerCase();
    const phone = sanitizeText(payload.phone, 30);
    const countryId = parseInt(payload.countryId, 10);
    const preferredDate = String(payload.preferredDate || '').trim();
    const preferredTime = String(payload.preferredTime || '').trim();
    // DB column remains; type is no longer collected from clients.
    const consultationType = CONSULTATION_TYPE.GENERAL;

    if (!fullName) {
      throw new AppError('Full name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!email) {
      throw new AppError('Email is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!phone) {
      throw new AppError('Phone is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!countryId) {
      throw new AppError('Country is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!preferredDate) {
      throw new AppError(
        'Preferred date is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    if (!preferredTime) {
      throw new AppError(
        'Preferred time is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const meetingPlatform =
      payload.meetingPlatform || MEETING_PLATFORM.GOOGLE_MEET;
    if (!Object.values(MEETING_PLATFORM).includes(meetingPlatform)) {
      throw new AppError('Invalid meeting platform', HTTP_STATUS.BAD_REQUEST);
    }

    const country = await countryRepo.findById(countryId);
    if (!country || !country.isActive) {
      throw new AppError(
        'Selected country is not available',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const customerTimezone =
      sanitizeText(payload.customerTimezone || '', 64) ||
      country.timezone ||
      'UTC';

    const convertedUtcTime = toUtcDateTime(
      preferredDate,
      preferredTime,
      customerTimezone
    );

    const currency =
      sanitizeText(payload.currency || '', 10) || country.currency || 'USD';
    const meetingDuration = Math.min(
      240,
      Math.max(15, parseInt(payload.meetingDuration, 10) || 30)
    );

    const transaction = await sequelize.transaction();
    let createdId;
    let assignedManager = null;

    try {
      const requestedManagerId = parseNullableNumber(payload.managerId);
      if (requestedManagerId) {
        const manager = await managerRepo.findById(requestedManagerId, {
          transaction,
        });
        if (
          !manager ||
          !manager.isActive ||
          Number(manager.countryId) !== Number(countryId)
        ) {
          throw new AppError(
            'Selected consultant is not available for this country',
            HTTP_STATUS.BAD_REQUEST
          );
        }
        assignedManager = manager;
      } else {
        assignedManager = await managerRepo.resolveForCountry(
          countryId,
          transaction
        );
      }

      const year = new Date().getFullYear();
      const sequence = await consultationRepo.getNextSequenceForYear(
        year,
        transaction
      );
      const bookingNumber = buildBookingNumber(year, sequence);

      const created = await consultationRepo.create(
        {
          bookingNumber,
          countryId,
          managerId: assignedManager?.id || null,
          fullName,
          companyName:
            sanitizeText(payload.companyName || '', 150) || null,
          email,
          phone,
          preferredLanguage:
            sanitizeText(payload.preferredLanguage || '', 50) ||
            country.language ||
            null,
          consultationType,
          projectType: sanitizeText(payload.projectType || '', 150) || null,
          meetingPlatform,
          preferredDate,
          preferredTime,
          customerTimezone,
          convertedUtcTime,
          meetingDuration,
          budget: parseNullableNumber(payload.budget) ?? null,
          currency,
          projectDescription:
            sanitizeText(payload.projectDescription || '', 20000) || null,
          additionalNotes:
            sanitizeText(payload.additionalNotes || '', 10000) || null,
          status: assignedManager
            ? CONSULTATION_STATUS.ASSIGNED
            : CONSULTATION_STATUS.PENDING,
          calendarSyncStatus: CALENDAR_SYNC_STATUS.PENDING,
          calendarSyncError: null,
        },
        { transaction }
      );

      createdId = created.id;
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    let record = await consultationRepo.findByIdWithRelations(createdId);
    let formatted = formatBooking(record);

    await notificationRepo.createNotification({
      type: NOTIFICATION_TYPE.CONSULTATION_BOOKING,
      title: 'New Consultation Booking',
      message: `${formatted.bookingNumber} — ${formatted.fullName} (${country.countryName})`,
      entityType: 'ConsultationBooking',
      entityId: createdId,
      isRead: false,
    });

    await logActivity({
      adminId: null,
      action: 'consultation.submitted',
      entityType: 'ConsultationBooking',
      entityId: createdId,
      details: {
        bookingNumber: formatted.bookingNumber,
        countryId,
        managerId: assignedManager?.id || null,
      },
      ipAddress: meta.ip,
    });

    logger.info(
      `Consultation Submitted #${createdId}: ${formatted.bookingNumber}`
    );

    // Side effects (non-blocking where possible)
    const emailResult = await sendConsultationCustomerEmail(formatted).catch(
      (err) => {
        logger.error('Customer consultation email failed:', err.message);
        return { sent: false };
      }
    );

    const managerEmailResult = await sendConsultationManagerEmail(
      formatted
    ).catch((err) => {
      logger.error('Manager consultation email failed:', err.message);
      return { sent: false };
    });

    const adminEmail = await getNotifyAdminEmail();
    sendConsultationAdminEmail({ to: adminEmail, booking: formatted }).catch(
      (err) => logger.error('Admin consultation email failed:', err.message)
    );

    let calendarResult = {
      created: false,
      eventId: null,
      meetingLink: null,
      htmlLink: null,
    };

    // Always attempt calendar sync when Google is configured (booking already saved)
    calendarResult = await this.#syncCalendarForBooking(formatted, {
      force: false,
    });

    const whatsapp = buildWhatsAppUrl(formatted);

    const flags = {
      emailSent: Boolean(emailResult?.sent),
      managerEmailSent: Boolean(managerEmailResult?.sent),
      calendarCreated: Boolean(calendarResult?.created || calendarResult?.synced),
      whatsappPrepared: Boolean(whatsapp?.whatsappUrl),
      calendarSyncStatus:
        calendarResult?.calendarSyncStatus || CALENDAR_SYNC_STATUS.PENDING,
      calendarSyncError: calendarResult?.calendarSyncError || null,
    };

    if (calendarResult?.eventId) {
      flags.googleCalendarEventId = calendarResult.eventId;
    }
    if (calendarResult?.htmlLink) {
      flags.googleCalendarEventLink = calendarResult.htmlLink;
    }
    if (calendarResult?.meetingLink) {
      flags.meetingLink = calendarResult.meetingLink;
    }

    await consultationRepo.update(createdId, flags);
    record = await consultationRepo.findByIdWithRelations(createdId);
    formatted = formatBooking(record);

    return {
      ...formatted,
      whatsappUrl: whatsapp?.whatsappUrl || null,
    };
  }

  /**
   * Build Google Calendar event payload from a booking record.
   */
  #buildCalendarPayload(booking) {
    const consultantName =
      booking.manager?.managerName ||
      booking.manager?.fullName ||
      'AppZ Makers Consultant';
    const serviceName = booking.projectType || 'Consultation';
    const customerMessage =
      booking.projectDescription ||
      booking.additionalNotes ||
      '—';

    const timezone = googleCalendarService.getBusinessTimezone(
      booking.country?.timezone || booking.customerTimezone
    );

    const description = [
      'Customer Name:',
      booking.fullName || '—',
      '',
      'Email:',
      booking.email || '—',
      '',
      'Phone:',
      booking.phone || '—',
      '',
      'Service:',
      serviceName,
      '',
      'Consultant:',
      consultantName,
      '',
      'Message:',
      customerMessage,
      '',
      'Booking ID:',
      booking.bookingNumber || String(booking.id),
    ].join('\n');

    const attendees = [
      booking.email,
      booking.manager?.googleCalendarEmail || booking.manager?.email,
    ].filter(Boolean);

    return {
      summary: `Consultation - ${booking.fullName || 'Customer'}`,
      description,
      date: booking.preferredDate,
      startTime: booking.preferredTime,
      durationMinutes: booking.meetingDuration || 30,
      timezone,
      attendeeEmails: attendees,
      createMeet: booking.meetingPlatform === MEETING_PLATFORM.GOOGLE_MEET,
      requestId: `booking-${booking.id || booking.bookingNumber}`,
      extendedProperties: {
        private: {
          bookingId: String(booking.id || ''),
          bookingNumber: String(booking.bookingNumber || ''),
        },
      },
    };
  }

  /**
   * Create or reuse a Google Calendar event for a booking.
   * Never creates a duplicate when googleCalendarEventId already exists.
   */
  async #syncCalendarForBooking(booking, { force = false } = {}) {
    if (booking.googleCalendarEventId && !force) {
      return {
        created: false,
        synced: true,
        eventId: booking.googleCalendarEventId,
        htmlLink: booking.googleCalendarEventLink || null,
        meetingLink: booking.meetingLink || null,
        calendarSyncStatus: CALENDAR_SYNC_STATUS.SYNCED,
        calendarSyncError: null,
      };
    }

    if (!googleCalendarService.isConfigured()) {
      logger.warn(
        `Skipping calendar sync for booking ${booking.bookingNumber}: not configured`
      );
      return {
        created: false,
        synced: false,
        eventId: null,
        htmlLink: null,
        meetingLink: null,
        calendarSyncStatus: CALENDAR_SYNC_STATUS.SKIPPED,
        calendarSyncError: googleCalendarService.getMissingConfig().length
          ? `Missing: ${googleCalendarService.getMissingConfig().join(', ')}`
          : 'Google Calendar is not configured',
      };
    }

    const payload = this.#buildCalendarPayload(booking);
    const result = await googleCalendarService.createCalendarEvent(payload);

    if (result.created && result.eventId) {
      return {
        created: true,
        synced: true,
        eventId: result.eventId,
        htmlLink: result.htmlLink || null,
        meetingLink: result.meetingLink || null,
        calendarSyncStatus: CALENDAR_SYNC_STATUS.SYNCED,
        calendarSyncError: null,
      };
    }

    return {
      created: false,
      synced: false,
      eventId: null,
      htmlLink: null,
      meetingLink: null,
      calendarSyncStatus: CALENDAR_SYNC_STATUS.FAILED,
      calendarSyncError:
        result.error || 'Unable to sync booking to Google Calendar',
    };
  }

  /** @deprecated use #syncCalendarForBooking */
  async #createCalendarForBooking(booking) {
    return this.#syncCalendarForBooking(booking, { force: false });
  }

  async getPublicStatus(bookingNumber) {
    const record = await consultationRepo.findByBookingNumber(bookingNumber);
    if (!record) {
      throw new AppError('Booking not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatPublicStatus(record);
  }

  async getConsultations(query = {}) {
    const result = await consultationRepo.search(query);
    return {
      consultations: result.rows.map(formatBooking),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getConsultationById(id) {
    const record = await consultationRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Booking not found', HTTP_STATUS.NOT_FOUND);
    }
    const formatted = formatBooking(record);
    const whatsapp = buildWhatsAppUrl(formatted);
    return {
      ...formatted,
      whatsappUrl: whatsapp?.whatsappUrl || null,
    };
  }

  async updateConsultation(id, payload, admin, meta = {}) {
    const record = await consultationRepo.findById(id);
    if (!record) {
      throw new AppError('Booking not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};
    const simple = [
      'companyName',
      'preferredLanguage',
      'projectType',
      'additionalNotes',
      'adminRemarks',
      'managerRemarks',
      'meetingLink',
      'currency',
    ];

    simple.forEach((field) => {
      if (payload[field] !== undefined) {
        updates[field] =
          typeof payload[field] === 'string'
            ? sanitizeText(payload[field], 10000) || null
            : payload[field];
      }
    });

    if (payload.fullName !== undefined) {
      updates.fullName = sanitizeText(payload.fullName, 150);
      if (!updates.fullName) {
        throw new AppError('Full name is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.email !== undefined) {
      updates.email = String(payload.email).trim().toLowerCase();
    }
    if (payload.phone !== undefined) {
      updates.phone = sanitizeText(payload.phone, 30);
      if (!updates.phone) {
        throw new AppError('Phone is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.projectDescription !== undefined) {
      updates.projectDescription =
        sanitizeText(payload.projectDescription, 20000) || null;
    }
    if (payload.budget !== undefined) {
      updates.budget = parseNullableNumber(payload.budget);
    }
    if (payload.meetingDuration !== undefined) {
      updates.meetingDuration = Math.min(
        240,
        Math.max(15, parseInt(payload.meetingDuration, 10) || 30)
      );
    }
    if (payload.meetingPlatform !== undefined) {
      if (
        !Object.values(MEETING_PLATFORM).includes(payload.meetingPlatform)
      ) {
        throw new AppError(
          'Invalid meeting platform',
          HTTP_STATUS.BAD_REQUEST
        );
      }
      updates.meetingPlatform = payload.meetingPlatform;
    }
    if (payload.status !== undefined) {
      if (!Object.values(CONSULTATION_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }
    if (payload.customerConfirmed !== undefined) {
      updates.customerConfirmed =
        payload.customerConfirmed === true ||
        payload.customerConfirmed === 'true';
    }

    let needsUtcRecalc = false;
    if (payload.preferredDate !== undefined) {
      updates.preferredDate = String(payload.preferredDate).trim();
      needsUtcRecalc = true;
    }
    if (payload.preferredTime !== undefined) {
      updates.preferredTime = String(payload.preferredTime).trim();
      needsUtcRecalc = true;
    }
    if (payload.customerTimezone !== undefined) {
      updates.customerTimezone =
        sanitizeText(payload.customerTimezone, 64) || 'UTC';
      needsUtcRecalc = true;
    }
    if (needsUtcRecalc) {
      updates.convertedUtcTime = toUtcDateTime(
        updates.preferredDate || record.preferredDate,
        updates.preferredTime || record.preferredTime,
        updates.customerTimezone || record.customerTimezone
      );
    }

    if (payload.countryId !== undefined) {
      const countryId = parseInt(payload.countryId, 10);
      const country = await countryRepo.findById(countryId);
      if (!country) {
        throw new AppError('Country not found', HTTP_STATUS.NOT_FOUND);
      }
      updates.countryId = countryId;
    }

    if (payload.managerId !== undefined) {
      if (payload.managerId === null || payload.managerId === '') {
        updates.managerId = null;
      } else {
        const managerId = parseInt(payload.managerId, 10);
        const manager = await managerRepo.findById(managerId);
        if (!manager) {
          throw new AppError(
            'Country manager not found',
            HTTP_STATUS.NOT_FOUND
          );
        }
        updates.managerId = managerId;
        if (
          !updates.status &&
          record.status === CONSULTATION_STATUS.PENDING
        ) {
          updates.status = CONSULTATION_STATUS.ASSIGNED;
        }
      }
    }

    await record.update(updates);
    let refreshed = await consultationRepo.findByIdWithRelations(id);
    let formatted = formatBooking(refreshed);

    // Keep Google Calendar in sync when schedule/customer details change
    const calendarRelevant = [
      'preferredDate',
      'preferredTime',
      'customerTimezone',
      'meetingDuration',
      'fullName',
      'email',
      'phone',
      'projectDescription',
      'additionalNotes',
      'projectType',
      'meetingPlatform',
      'managerId',
    ];
    const shouldUpdateCalendar = calendarRelevant.some((k) =>
      Object.prototype.hasOwnProperty.call(updates, k)
    );

    if (shouldUpdateCalendar && formatted.googleCalendarEventId) {
      const payload = this.#buildCalendarPayload(formatted);
      const calResult = await googleCalendarService.updateCalendarEvent(
        formatted.googleCalendarEventId,
        {
          ...payload,
          sendUpdates: 'all',
        }
      );

      if (calResult.updated) {
        await refreshed.update({
          calendarSyncStatus: CALENDAR_SYNC_STATUS.SYNCED,
          calendarSyncError: null,
          googleCalendarEventLink:
            calResult.htmlLink || refreshed.googleCalendarEventLink,
          meetingLink: calResult.meetingLink || refreshed.meetingLink,
          calendarCreated: true,
        });
      } else if (!calResult.skipped) {
        await refreshed.update({
          calendarSyncStatus: CALENDAR_SYNC_STATUS.FAILED,
          calendarSyncError:
            calResult.error || 'Failed to update Google Calendar event',
        });
      }
      refreshed = await consultationRepo.findByIdWithRelations(id);
      formatted = formatBooking(refreshed);
    }

    await logActivity({
      adminId: admin?.id,
      action: 'consultation.updated',
      entityType: 'ConsultationBooking',
      entityId: id,
      details: { fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return formatted;
  }

  async deleteConsultation(id, admin, meta = {}) {
    const record = await consultationRepo.findById(id);
    if (!record) {
      throw new AppError('Booking not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatBooking(record);

    if (snapshot.googleCalendarEventId) {
      await googleCalendarService
        .deleteCalendarEvent(snapshot.googleCalendarEventId, {
          sendUpdates: 'all',
        })
        .catch((err) =>
          logger.error(
            `Calendar delete on booking remove failed: ${err.message}`
          )
        );
    }

    await record.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'consultation.deleted',
      entityType: 'ConsultationBooking',
      entityId: id,
      details: { bookingNumber: snapshot.bookingNumber },
      ipAddress: meta.ip,
    });

    return snapshot;
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(CONSULTATION_STATUS).includes(status)) {
      throw new AppError('Invalid status', HTTP_STATUS.BAD_REQUEST);
    }

    const record = await consultationRepo.findById(id);
    if (!record) {
      throw new AppError('Booking not found', HTTP_STATUS.NOT_FOUND);
    }

    await record.update({ status });

    // Cancelled bookings should remove the calendar invite
    if (
      status === CONSULTATION_STATUS.CANCELLED &&
      record.googleCalendarEventId
    ) {
      const del = await googleCalendarService.deleteCalendarEvent(
        record.googleCalendarEventId,
        { sendUpdates: 'all' }
      );
      if (del.deleted) {
        await record.update({
          googleCalendarEventId: null,
          googleCalendarEventLink: null,
          calendarCreated: false,
          calendarSyncStatus: CALENDAR_SYNC_STATUS.SKIPPED,
          calendarSyncError: null,
        });
      } else if (!del.skipped) {
        await record.update({
          calendarSyncStatus: CALENDAR_SYNC_STATUS.FAILED,
          calendarSyncError:
            del.error || 'Failed to remove Google Calendar event',
        });
      }
    }

    const refreshed = await consultationRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'consultation.status_changed',
      entityType: 'ConsultationBooking',
      entityId: id,
      details: {
        bookingNumber: refreshed.bookingNumber,
        status,
      },
      ipAddress: meta.ip,
    });

    return formatBooking(refreshed);
  }

  async assignManager(id, managerId, admin, meta = {}) {
    const record = await consultationRepo.findById(id);
    if (!record) {
      throw new AppError('Booking not found', HTTP_STATUS.NOT_FOUND);
    }

    const manager = await managerRepo.findById(managerId);
    if (!manager || !manager.isActive) {
      throw new AppError(
        'Active country manager not found',
        HTTP_STATUS.NOT_FOUND
      );
    }

    await record.update({
      managerId: manager.id,
      countryId: manager.countryId,
      status:
        record.status === CONSULTATION_STATUS.PENDING
          ? CONSULTATION_STATUS.ASSIGNED
          : record.status,
    });

    const refreshed = await consultationRepo.findByIdWithRelations(id);
    const formatted = formatBooking(refreshed);

    sendConsultationManagerEmail(formatted).catch((err) =>
      logger.error('Manager reassignment email failed:', err.message)
    );

    await logActivity({
      adminId: admin?.id,
      action: 'consultation.manager_assigned',
      entityType: 'ConsultationBooking',
      entityId: id,
      details: {
        bookingNumber: formatted.bookingNumber,
        managerId: manager.id,
      },
      ipAddress: meta.ip,
    });

    return formatted;
  }

  /**
   * Create or retry Google Calendar sync for a booking.
   * Duplicate-safe: existing event IDs are not recreated unless force recreate after failure without id.
   */
  async createCalendar(id, admin, meta = {}) {
    const record = await consultationRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Booking not found', HTTP_STATUS.NOT_FOUND);
    }

    const formatted = formatBooking(record);

    // Already synced — do not create a duplicate event
    if (
      formatted.googleCalendarEventId &&
      formatted.calendarSyncStatus === CALENDAR_SYNC_STATUS.SYNCED
    ) {
      return formatBooking(record);
    }

    // Has event id but marked failed → try update first
    if (formatted.googleCalendarEventId) {
      const payload = this.#buildCalendarPayload(formatted);
      const calResult = await googleCalendarService.updateCalendarEvent(
        formatted.googleCalendarEventId,
        { ...payload, sendUpdates: 'all' }
      );

      if (calResult.updated) {
        await record.update({
          calendarCreated: true,
          calendarSyncStatus: CALENDAR_SYNC_STATUS.SYNCED,
          calendarSyncError: null,
          googleCalendarEventLink:
            calResult.htmlLink || record.googleCalendarEventLink,
          meetingLink: calResult.meetingLink || record.meetingLink,
        });
      } else {
        // Fall through to create a fresh event if update failed (e.g. deleted remotely)
        const createResult = await this.#syncCalendarForBooking(
          { ...formatted, googleCalendarEventId: null },
          { force: true }
        );
        await record.update({
          calendarCreated: Boolean(createResult.created || createResult.synced),
          googleCalendarEventId: createResult.eventId,
          googleCalendarEventLink: createResult.htmlLink,
          meetingLink: createResult.meetingLink || record.meetingLink,
          calendarSyncStatus: createResult.calendarSyncStatus,
          calendarSyncError: createResult.calendarSyncError,
        });

        if (createResult.calendarSyncStatus === CALENDAR_SYNC_STATUS.FAILED) {
          throw new AppError(
            'Unable to sync booking to Google Calendar. The booking was kept.',
            HTTP_STATUS.BAD_REQUEST
          );
        }
      }

      const refreshed = await consultationRepo.findByIdWithRelations(id);
      await logActivity({
        adminId: admin?.id,
        action: 'consultation.calendar_synced',
        entityType: 'ConsultationBooking',
        entityId: id,
        details: {
          bookingNumber: formatted.bookingNumber,
          eventId: refreshed.googleCalendarEventId,
        },
        ipAddress: meta.ip,
      });
      return formatBooking(refreshed);
    }

    const calendarResult = await this.#syncCalendarForBooking(formatted, {
      force: true,
    });

    await record.update({
      calendarCreated: Boolean(calendarResult.created || calendarResult.synced),
      googleCalendarEventId: calendarResult.eventId,
      googleCalendarEventLink: calendarResult.htmlLink,
      meetingLink: calendarResult.meetingLink || record.meetingLink,
      calendarSyncStatus: calendarResult.calendarSyncStatus,
      calendarSyncError: calendarResult.calendarSyncError,
    });

    if (calendarResult.calendarSyncStatus === CALENDAR_SYNC_STATUS.FAILED) {
      throw new AppError(
        'Unable to sync booking to Google Calendar. The booking was kept.',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    if (calendarResult.calendarSyncStatus === CALENDAR_SYNC_STATUS.SKIPPED) {
      const missing = googleCalendarService.getMissingConfig();
      throw new AppError(
        missing.length
          ? `Google Calendar is not configured. Missing: ${missing.join(', ')}. Run npm run google:auth in the backend folder to generate GOOGLE_REFRESH_TOKEN.`
          : 'Google Calendar is not configured on the server',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const refreshed = await consultationRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'consultation.calendar_created',
      entityType: 'ConsultationBooking',
      entityId: id,
      details: {
        bookingNumber: formatted.bookingNumber,
        eventId: calendarResult.eventId,
      },
      ipAddress: meta.ip,
    });

    return formatBooking(refreshed);
  }

  async sendEmail(id, { subject, message }, admin, meta = {}) {
    const emailSubject = sanitizeText(subject, 255);
    const emailMessage = sanitizeText(message, 20000);

    if (!emailSubject) {
      throw new AppError('Email subject is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!emailMessage) {
      throw new AppError('Email message is required', HTTP_STATUS.BAD_REQUEST);
    }

    const record = await consultationRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Booking not found', HTTP_STATUS.NOT_FOUND);
    }

    const formatted = formatBooking(record);
    const result = await sendConsultationCustomEmail({
      to: formatted.email,
      subject: emailSubject,
      message: emailMessage,
      booking: formatted,
    });

    await record.update({ emailSent: true });
    const refreshed = await consultationRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'consultation.email_sent',
      entityType: 'ConsultationBooking',
      entityId: id,
      details: {
        bookingNumber: formatted.bookingNumber,
        subject: emailSubject,
        sent: result.sent,
      },
      ipAddress: meta.ip,
    });

    return {
      consultation: formatBooking(refreshed),
      emailSent: result.sent,
    };
  }

  async getWhatsAppLink(id, admin, meta = {}) {
    const record = await consultationRepo.findByIdWithRelations(id);
    if (!record) {
      throw new AppError('Booking not found', HTTP_STATUS.NOT_FOUND);
    }

    const formatted = formatBooking(record);
    const whatsapp = buildWhatsAppUrl(formatted);

    if (!whatsapp) {
      throw new AppError(
        'Manager WhatsApp / phone number is missing',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    await record.update({ whatsappPrepared: true });

    await logActivity({
      adminId: admin?.id,
      action: 'consultation.whatsapp_link_generated',
      entityType: 'ConsultationBooking',
      entityId: id,
      details: {
        bookingNumber: formatted.bookingNumber,
        phone: whatsapp.phone,
      },
      ipAddress: meta.ip,
    });

    return whatsapp;
  }

  async getDashboard() {
    return consultationRepo.getDashboardStats();
  }

  async exportConsultations(query = {}) {
    const result = await consultationRepo.search({
      ...query,
      page: 1,
      limit: 1000,
    });

    const header = [
      'Booking Number',
      'Full Name',
      'Company',
      'Email',
      'Phone',
      'Country',
      'Manager',
      'Platform',
      'Date',
      'Time',
      'Timezone',
      'Status',
      'Budget',
      'Currency',
      'Created At',
    ];

    const rows = result.rows.map((row) => {
      const d = formatBooking(row);
      return [
        d.bookingNumber,
        d.fullName,
        d.companyName,
        d.email,
        d.phone,
        d.country?.countryName,
        d.manager?.managerName,
        d.meetingPlatform,
        d.preferredDate,
        d.preferredTime,
        d.customerTimezone,
        d.status,
        d.budget,
        d.currency,
        d.createdAt,
      ]
        .map(csvEscape)
        .join(',');
    });

    return [header.join(','), ...rows].join('\n');
  }

  async getPublicConsultants(query = {}) {
    const { Country, CountryManager } = getModels();
    const where = { isActive: true };
    if (query.countryId) {
      where.countryId = parseInt(query.countryId, 10);
    }
    const managers = await CountryManager.findAll({
      where,
      include: [
        {
          model: Country,
          as: 'country',
          attributes: [
            'id',
            'countryName',
            'countryCode',
            'timezone',
            'currency',
            'language',
            'isActive',
          ],
        },
      ],
      order: [
        ['is_primary', 'DESC'],
        ['manager_name', 'ASC'],
      ],
    });

    return managers.map((m) => {
      const data = typeof m.toJSON === 'function' ? m.toJSON() : m;
      return {
        id: data.id,
        managerName: data.managerName,
        designation: data.designation,
        profileImage: data.profileImage,
        isPrimary: data.isPrimary,
        countryId: data.countryId,
        country: data.country
          ? {
              id: data.country.id,
              countryName: data.country.countryName,
              countryCode: data.country.countryCode,
              timezone: data.country.timezone,
              currency: data.country.currency,
              language: data.country.language,
            }
          : null,
      };
    });
  }

  async getConsultantAvailability(query = {}) {
    const { CountryManager, Country, ConsultationBooking } = getModels();
    const { managerId, countryId, startDate, days = 7 } = query;
    const numDays = Math.min(14, Math.max(1, parseInt(days, 10) || 7));

    let manager = null;
    if (managerId) {
      manager = await CountryManager.findOne({
        where: { id: parseInt(managerId, 10), isActive: true },
        include: [{ model: Country, as: 'country' }],
      });
    } else if (countryId) {
      manager = await CountryManager.findOne({
        where: { countryId: parseInt(countryId, 10), isActive: true },
        order: [['is_primary', 'DESC'], ['id', 'ASC']],
        include: [{ model: Country, as: 'country' }],
      });
    }

    // Build 7-day date list starting from today (or startDate)
    const start = startDate ? new Date(startDate) : new Date();
    const dateList = [];
    for (let i = 0; i < numDays; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dateList.push(`${y}-${m}-${day}`);
    }

    // Fetch existing booked slots for this manager across the 7 days
    const bookedMap = new Set();
    if (manager) {
      const bookings = await ConsultationBooking.findAll({
        where: {
          managerId: manager.id,
          preferredDate: { [Op.in]: dateList },
          status: {
            [Op.notIn]: [
              CONSULTATION_STATUS.CANCELLED,
              CONSULTATION_STATUS.NO_SHOW,
            ],
          },
        },
        attributes: ['preferredDate', 'preferredTime'],
      });
      bookings.forEach((b) => {
        const timeKey = String(b.preferredTime || '').trim();
        bookedMap.add(`${b.preferredDate}_${timeKey}`);
      });
    }

    let scheduleConfig = null;
    if (manager?.availableSchedule) {
      try {
        scheduleConfig =
          typeof manager.availableSchedule === 'string'
            ? JSON.parse(manager.availableSchedule)
            : manager.availableSchedule;
      } catch {
        scheduleConfig = null;
      }
    }

    const todayDate = new Date();
    const todayStr = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
    const nowHour = todayDate.getHours();

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const resultDays = dateList.map((dateStr) => {
      const [y, m, d] = dateStr.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      const dayOfWeek = dateObj.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // Sunday or Saturday
      const isToday = dateStr === todayStr;
      const dayName = dayNames[dayOfWeek];
      const dayKey = dayName.toLowerCase();
      const dayConfig = scheduleConfig ? scheduleConfig[dayKey] : null;

      // If a consultant has an availableSchedule configured, only enable if explicitly enabled
      const isDayEnabled = dayConfig ? Boolean(dayConfig.enabled) : false;

      // ONLY use slots explicitly added by the admin. No default times!
      let candidateSlots = [];
      if (isDayEnabled && dayConfig && Array.isArray(dayConfig.slots) && dayConfig.slots.length > 0) {
        candidateSlots = dayConfig.slots.map((s) => {
          if (typeof s === 'string') {
            return { time: s, label: formatTimeLabel(s) };
          }
          return { time: s.time, label: s.label || formatTimeLabel(s.time) };
        });
      }

      const slots = candidateSlots.map((slot) => {
        const slotHour = parseInt(slot.time.split(':')[0], 10);
        const isBooked = bookedMap.has(`${dateStr}_${slot.time}`);
        const isPast = isToday && slotHour <= nowHour;
        const available = isDayEnabled && !isBooked && !isPast;

        let reason = null;
        if (!isDayEnabled) {
          reason = 'off';
        } else if (isBooked) {
          reason = 'booked';
        } else if (isPast) {
          reason = 'past';
        }

        return {
          time: slot.time,
          label: slot.label,
          available,
          reason,
        };
      });

      return {
        date: dateStr,
        dayName,
        dayShort: dayName.slice(0, 3),
        dayNumber: String(d),
        month: monthNames[m - 1],
        isWeekend,
        isOff: !isDayEnabled || slots.length === 0,
        isToday,
        availableCount: slots.filter((s) => s.available).length,
        slots,
      };
    });

    return {
      manager: manager
        ? {
            id: manager.id,
            managerName: manager.managerName,
            designation: manager.designation,
            profileImage: manager.profileImage,
            availableSchedule: scheduleConfig,
            isPrimary: manager.isPrimary,
            profileImage: manager.profileImage,
            isPrimary: manager.isPrimary,
            country: manager.country
              ? {
                  id: manager.country.id,
                  countryName: manager.country.countryName,
                  countryCode: manager.country.countryCode,
                  timezone: manager.country.timezone,
                  currency: manager.country.currency,
                }
              : null,
          }
        : null,
      days: resultDays,
    };
  }
}

export default new ConsultationService();
