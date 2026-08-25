import sequelize from '../config/database.js';
import EventRepository from '../repositories/EventRepository.js';
import EventRegistrationRepository from '../repositories/EventRegistrationRepository.js';
import { logActivity } from './activityLogService.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import {
  HTTP_STATUS,
  EVENT_STATUS,
  EVENT_REGISTRATION_STATUS,
} from '../constants/index.js';
import { sendEventRegistrationConfirmationEmail } from './emailService.js';
import logger from '../utils/logger.js';

const eventRepo = new EventRepository();
const registrationRepo = new EventRegistrationRepository();

const format = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

class EventRegistrationService {
  async register(eventId, payload, meta = {}) {
    const fullName = payload.fullName?.trim();
    const email = payload.email?.trim().toLowerCase();

    if (!fullName) {
      throw new AppError('Full name is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!email) {
      throw new AppError('Email is required', HTTP_STATUS.BAD_REQUEST);
    }

    const transaction = await sequelize.transaction();
    try {
      const event = await eventRepo.findById(eventId, {
        transaction,
        lock: true,
      });

      if (!event || event.status !== EVENT_STATUS.PUBLISHED) {
        throw new AppError(
          'Event is not open for registration',
          HTTP_STATUS.BAD_REQUEST
        );
      }

      if (new Date(event.registrationDeadline).getTime() < Date.now()) {
        throw new AppError(
          'Registration deadline has passed',
          HTTP_STATUS.BAD_REQUEST
        );
      }

      if (event.availableSeats < 1) {
        throw new AppError(
          'No available seats remaining',
          HTTP_STATUS.BAD_REQUEST
        );
      }

      const existing = await registrationRepo.findActiveByEventAndEmail(
        eventId,
        email
      );
      if (existing) {
        throw new AppError(
          'You are already registered for this event',
          HTTP_STATUS.CONFLICT
        );
      }

      // Soft-deleted unique reclaim: destroy unique by restoring cancelled
      const soft = await registrationRepo.findByEventAndEmailAny(eventId, email);
      let registration;

      if (soft && soft.deletedAt) {
        await soft.restore({ transaction });
        await soft.update(
          {
            fullName,
            phone: payload.phone ?? null,
            company: payload.company ?? null,
            designation: payload.designation ?? null,
            country: payload.country ?? null,
            status: EVENT_REGISTRATION_STATUS.CONFIRMED,
            registeredAt: new Date(),
          },
          { transaction }
        );
        registration = soft;
      } else if (
        soft &&
        soft.status === EVENT_REGISTRATION_STATUS.CANCELLED
      ) {
        await soft.update(
          {
            fullName,
            phone: payload.phone ?? null,
            company: payload.company ?? null,
            designation: payload.designation ?? null,
            country: payload.country ?? null,
            status: EVENT_REGISTRATION_STATUS.CONFIRMED,
            registeredAt: new Date(),
          },
          { transaction }
        );
        registration = soft;
      } else {
        registration = await registrationRepo.create(
          {
            eventId,
            fullName,
            email,
            phone: payload.phone ?? null,
            company: payload.company ?? null,
            designation: payload.designation ?? null,
            country: payload.country ?? null,
            status: EVENT_REGISTRATION_STATUS.CONFIRMED,
            registeredAt: new Date(),
          },
          { transaction }
        );
      }

      await event.update(
        { availableSeats: Math.max(0, event.availableSeats - 1) },
        { transaction }
      );

      await transaction.commit();

      // Send confirmation email (non-blocking — log failures but don't fail registration)
      try {
        const fullEvent = await eventRepo.findById(eventId);
        if (fullEvent) {
          await sendEventRegistrationConfirmationEmail({
            registration: format(registration),
            event: typeof fullEvent.toJSON === 'function' ? fullEvent.toJSON() : fullEvent,
          });
        }
      } catch (emailError) {
        logger.error(`Failed to send registration confirmation email for Event #${eventId}:`, emailError.message);
      }

      await logActivity({
        adminId: null,
        action: 'event_registration.created',
        entityType: 'EventRegistration',
        entityId: registration.id,
        details: { eventId, email, fullName },
        ipAddress: meta.ip,
      });

      logger.info(
        `Registration Created #${registration.id} for Event #${eventId}`
      );

      return format(registration);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async listRegistrations(eventId, query = {}) {
    const event = await eventRepo.findById(eventId);
    if (!event) {
      throw new AppError('Event not found', HTTP_STATUS.NOT_FOUND);
    }

    const result = await registrationRepo.searchByEvent(eventId, query);
    return {
      registrations: result.rows.map(format),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async changeRegistrationStatus(eventId, registrationId, status, admin, meta = {}) {
    if (!Object.values(EVENT_REGISTRATION_STATUS).includes(status)) {
      throw new AppError('Invalid registration status', HTTP_STATUS.BAD_REQUEST);
    }

    const transaction = await sequelize.transaction();
    try {
      const event = await eventRepo.findById(eventId, {
        transaction,
        lock: true,
      });
      if (!event) {
        throw new AppError('Event not found', HTTP_STATUS.NOT_FOUND);
      }

      const registration = await registrationRepo.findById(registrationId, {
        transaction,
        lock: true,
      });
      if (!registration || registration.eventId !== Number(eventId)) {
        throw new AppError('Registration not found', HTTP_STATUS.NOT_FOUND);
      }

      const wasActive =
        registration.status !== EVENT_REGISTRATION_STATUS.CANCELLED;
      const willBeActive = status !== EVENT_REGISTRATION_STATUS.CANCELLED;

      if (wasActive && !willBeActive) {
        await event.update(
          { availableSeats: event.availableSeats + 1 },
          { transaction }
        );
      } else if (!wasActive && willBeActive) {
        if (event.availableSeats < 1) {
          throw new AppError(
            'No available seats remaining',
            HTTP_STATUS.BAD_REQUEST
          );
        }
        await event.update(
          { availableSeats: event.availableSeats - 1 },
          { transaction }
        );
      }

      await registration.update({ status }, { transaction });
      await transaction.commit();

      await logActivity({
        adminId: admin?.id,
        action: 'event_registration.status_changed',
        entityType: 'EventRegistration',
        entityId: registrationId,
        details: { eventId, status },
        ipAddress: meta.ip,
      });

      return format(registration);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

export default new EventRegistrationService();
