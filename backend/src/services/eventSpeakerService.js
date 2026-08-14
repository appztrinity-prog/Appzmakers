import EventRepository from '../repositories/EventRepository.js';
import EventSpeakerRepository from '../repositories/EventSpeakerRepository.js';
import { logActivity } from './activityLogService.js';
import { AppError } from '../helpers/AppError.js';
import { HTTP_STATUS } from '../constants/index.js';
import logger from '../utils/logger.js';

const eventRepo = new EventRepository();
const speakerRepo = new EventSpeakerRepository();

const format = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

class EventSpeakerService {
  async assertEvent(eventId) {
    const event = await eventRepo.findById(eventId);
    if (!event) {
      throw new AppError('Event not found', HTTP_STATUS.NOT_FOUND);
    }
    return event;
  }

  async createSpeaker(eventId, payload, admin, meta = {}) {
    await this.assertEvent(eventId);
    const fullName = payload.fullName?.trim();
    if (!fullName) {
      throw new AppError('Speaker full name is required', HTTP_STATUS.BAD_REQUEST);
    }

    const speaker = await speakerRepo.create({
      eventId,
      fullName,
      designation: payload.designation ?? null,
      company: payload.company ?? null,
      bio: payload.bio ?? null,
      photo: payload.photo ?? null,
      linkedin: payload.linkedin ?? null,
      displayOrder: payload.displayOrder ?? 0,
    });

    await logActivity({
      adminId: admin?.id,
      action: 'event_speaker.created',
      entityType: 'EventSpeaker',
      entityId: speaker.id,
      details: { eventId, fullName },
      ipAddress: meta.ip,
    });

    logger.info(`Event Speaker Added #${speaker.id} → Event #${eventId}`);
    return format(speaker);
  }

  async updateSpeaker(eventId, speakerId, payload, admin, meta = {}) {
    await this.assertEvent(eventId);
    const speaker = await speakerRepo.findByIdForEvent(speakerId, eventId);
    if (!speaker) {
      throw new AppError('Speaker not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};
    if (payload.fullName !== undefined) {
      updates.fullName = String(payload.fullName).trim();
      if (!updates.fullName) {
        throw new AppError(
          'Speaker full name is required',
          HTTP_STATUS.BAD_REQUEST
        );
      }
    }

    ['designation', 'company', 'bio', 'photo', 'linkedin'].forEach((field) => {
      if (payload[field] !== undefined) {
        updates[field] = payload[field] === '' ? null : payload[field];
      }
    });
    if (payload.displayOrder !== undefined) {
      updates.displayOrder = parseInt(payload.displayOrder, 10) || 0;
    }

    await speaker.update(updates);
    await speaker.reload();

    await logActivity({
      adminId: admin?.id,
      action: 'event_speaker.updated',
      entityType: 'EventSpeaker',
      entityId: speaker.id,
      details: { eventId, fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    return format(speaker);
  }

  async deleteSpeaker(eventId, speakerId, admin, meta = {}) {
    await this.assertEvent(eventId);
    const speaker = await speakerRepo.findByIdForEvent(speakerId, eventId);
    if (!speaker) {
      throw new AppError('Speaker not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = format(speaker);
    await speaker.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'event_speaker.deleted',
      entityType: 'EventSpeaker',
      entityId: speakerId,
      details: { eventId, fullName: snapshot.fullName },
      ipAddress: meta.ip,
    });

    return snapshot;
  }

  async listSpeakers(eventId) {
    await this.assertEvent(eventId);
    const rows = await speakerRepo.findByEvent(eventId);
    return rows.map(format);
  }
}

export default new EventSpeakerService();
