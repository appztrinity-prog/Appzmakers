import EventRepository from '../repositories/EventRepository.js';
import EventSpeakerRepository from '../repositories/EventSpeakerRepository.js';
import EventScheduleRepository from '../repositories/EventScheduleRepository.js';
import { logActivity } from './activityLogService.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const eventRepo = new EventRepository();
const speakerRepo = new EventSpeakerRepository();
const scheduleRepo = new EventScheduleRepository();

const format = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

class EventScheduleService {
  async assertEvent(eventId) {
    const event = await eventRepo.findById(eventId);
    if (!event) {
      throw new AppError('Event not found', HTTP_STATUS.NOT_FOUND);
    }
    return event;
  }

  async createSchedule(eventId, payload, admin, meta = {}) {
    await this.assertEvent(eventId);
    const title = payload.title?.trim();
    if (!title) {
      throw new AppError('Schedule title is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!payload.startTime) {
      throw new AppError('Start time is required', HTTP_STATUS.BAD_REQUEST);
    }

    if (payload.speakerId) {
      const speaker = await speakerRepo.findByIdForEvent(
        payload.speakerId,
        eventId
      );
      if (!speaker) {
        throw new AppError(
          'Speaker not found for this event',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    const schedule = await scheduleRepo.create({
      eventId,
      title,
      description: payload.description ?? null,
      startTime: new Date(payload.startTime),
      endTime: payload.endTime ? new Date(payload.endTime) : null,
      speakerId: payload.speakerId || null,
      displayOrder: payload.displayOrder ?? 0,
    });

    const withSpeaker = await scheduleRepo.findByIdForEvent(
      schedule.id,
      eventId
    );

    await logActivity({
      adminId: admin?.id,
      action: 'event_schedule.created',
      entityType: 'EventSchedule',
      entityId: schedule.id,
      details: { eventId, title },
      ipAddress: meta.ip,
    });

    logger.info(`Event Schedule Added #${schedule.id} → Event #${eventId}`);
    return format(withSpeaker);
  }

  async updateSchedule(eventId, scheduleId, payload, admin, meta = {}) {
    await this.assertEvent(eventId);
    const schedule = await scheduleRepo.findByIdForEvent(scheduleId, eventId);
    if (!schedule) {
      throw new AppError('Schedule item not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};
    if (payload.title !== undefined) {
      updates.title = String(payload.title).trim();
      if (!updates.title) {
        throw new AppError(
          'Schedule title is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }
    if (payload.description !== undefined) {
      updates.description =
        payload.description === '' ? null : payload.description;
    }
    if (payload.startTime !== undefined) {
      updates.startTime = new Date(payload.startTime);
    }
    if (payload.endTime !== undefined) {
      updates.endTime = payload.endTime ? new Date(payload.endTime) : null;
    }
    if (payload.speakerId !== undefined) {
      if (payload.speakerId) {
        const speaker = await speakerRepo.findByIdForEvent(
          payload.speakerId,
          eventId
        );
        if (!speaker) {
          throw new AppError(
            'Speaker not found for this event',
            HTTP_STATUS.BAD_REQUEST
          );
        }
      }
      updates.speakerId = payload.speakerId || null;
    }
    if (payload.displayOrder !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder, 10) || 0;
    }

    await schedule.update(updates);
    const refreshed = await scheduleRepo.findByIdForEvent(scheduleId, eventId);

    await logActivity({
      adminId: admin?.id,
      action: 'event_schedule.updated',
      entityType: 'EventSchedule',
      entityId: scheduleId,
      details: { eventId, fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return format(refreshed);
  }

  async deleteSchedule(eventId, scheduleId, admin, meta = {}) {
    await this.assertEvent(eventId);
    const schedule = await scheduleRepo.findByIdForEvent(scheduleId, eventId);
    if (!schedule) {
      throw new AppError('Schedule item not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = format(schedule);
    await schedule.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'event_schedule.deleted',
      entityType: 'EventSchedule',
      entityId: scheduleId,
      details: { eventId, title: snapshot.title },
      ipAddress: meta.ip,
    });

    return snapshot;
  }

  async listSchedules(eventId) {
    await this.assertEvent(eventId);
    const rows = await scheduleRepo.findByEvent(eventId);
    return rows.map(format);
  }
}

export default new EventScheduleService();
