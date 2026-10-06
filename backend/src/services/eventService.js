import sequelize from '../config/database.js';
import EventRepository from '../repositories/EventRepository.js';
import EventSpeakerRepository from '../repositories/EventSpeakerRepository.js';
import EventScheduleRepository from '../repositories/EventScheduleRepository.js';
import { logActivity } from './activityLogService.js';
import { slugify, ensureUniqueSlug } from '../utils/slugify.js';
import { buildPaginationMeta } from '../utils/pagination.js';
import { AppError } from '../helpers/AppError.js';
import {
  HTTP_STATUS,
  EVENT_TYPE,
  EVENT_MODE,
  EVENT_STATUS,
} from '../constants/index.js';
import logger from '../utils/logger.js';
import {
  sanitizeShortDescription,
  sanitizeDescription,
} from '../validators/textValidators.js';

const eventRepo = new EventRepository();
const speakerRepo = new EventSpeakerRepository();
const scheduleRepo = new EventScheduleRepository();

const parseJsonArray = (value, fieldName) => {
  if (value === undefined || value === null || value === '') return undefined;
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  throw new AppError(`${fieldName} must be an array`, HTTP_STATUS.BAD_REQUEST);
};

const parseBoolean = (value) =>
  value === true || value === 'true' || value === 1 || value === '1';

const formatEvent = (record) => {
  if (!record) return null;
  return typeof record.toJSON === 'function' ? record.toJSON() : { ...record };
};

const assertVenueRules = (mode, venueName, meetingLink) => {
  if (
    (mode === EVENT_MODE.OFFLINE || mode === EVENT_MODE.HYBRID) &&
    !venueName?.trim()
  ) {
    throw new AppError(
      'Venue is required for offline/hybrid events',
      HTTP_STATUS.BAD_REQUEST
    );
  }
  if (
    (mode === EVENT_MODE.ONLINE || mode === EVENT_MODE.HYBRID) &&
    !meetingLink?.trim()
  ) {
    // allow missing link at draft; warn not throw — user said venue required primarily
    // Keep soft: online without link is ok for draft publishing will still work
  }
};

const assertDates = (startDate, endDate, registrationDeadline) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const deadline = new Date(registrationDeadline);

  if (Number.isNaN(start.getTime())) {
    throw new AppError('Start date is invalid', HTTP_STATUS.BAD_REQUEST);
  }
  if (Number.isNaN(end.getTime())) {
    throw new AppError('End date is invalid', HTTP_STATUS.BAD_REQUEST);
  }
  if (Number.isNaN(deadline.getTime())) {
    throw new AppError(
      'Registration deadline is invalid',
      HTTP_STATUS.BAD_REQUEST
    );
  }
  if (end.getTime() < start.getTime()) {
    throw new AppError(
      'End date must be on or after start date',
      HTTP_STATUS.BAD_REQUEST
    );
  }
  if (deadline.getTime() > end.getTime()) {
    throw new AppError(
      'Registration deadline cannot be after end date',
      HTTP_STATUS.BAD_REQUEST
    );
  }

  return { start, end, deadline };
};

class EventService {
  async createEvent(payload, admin, meta = {}) {
    const title = payload.title?.trim();
    const description = payload.description?.trim();
    const mode = payload.mode || EVENT_MODE.OFFLINE;
    const eventType = payload.eventType || EVENT_TYPE.OTHER;
    const status = payload.status || EVENT_STATUS.DRAFT;
    const capacity = parseInt(payload.capacity, 10);

    if (!title) {
      throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!description) {
      throw new AppError('Description is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!payload.startDate) {
      throw new AppError('Start date is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!payload.endDate) {
      throw new AppError('End date is required', HTTP_STATUS.BAD_REQUEST);
    }
    if (!payload.registrationDeadline) {
      throw new AppError(
        'Registration deadline is required',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    if (!capacity || capacity < 1) {
      throw new AppError(
        'Capacity must be a positive number',
        HTTP_STATUS.BAD_REQUEST
      );
    }
    if (!Object.values(EVENT_TYPE).includes(eventType)) {
      throw new AppError('Invalid event type', HTTP_STATUS.BAD_REQUEST);
    }
    if (!Object.values(EVENT_MODE).includes(mode)) {
      throw new AppError('Invalid event mode', HTTP_STATUS.BAD_REQUEST);
    }
    if (!Object.values(EVENT_STATUS).includes(status)) {
      throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
    }

    assertVenueRules(mode, payload.venueName, payload.meetingLink);
    const { start, end, deadline } = assertDates(
      payload.startDate,
      payload.endDate,
      payload.registrationDeadline
    );

    const baseSlug = payload.slug?.trim()
      ? slugify(payload.slug)
      : slugify(title);
    const slug = await ensureUniqueSlug(baseSlug, (candidate) =>
      eventRepo.slugExists(candidate)
    );

    const data = {
      title,
      slug,
      description: sanitizeDescription(description),
      shortDescription: sanitizeShortDescription(payload.shortDescription),
      coverImage: payload.coverImage ?? null,
      bannerImage: payload.bannerImage ?? null,
      galleryImages:
        parseJsonArray(payload.galleryImages, 'galleryImages') ?? [],
      eventType,
      mode,
      venueName: payload.venueName?.trim() || null,
      address: payload.address ?? null,
      city: payload.city ?? null,
      country: payload.country ?? null,
      googleMapUrl: payload.googleMapUrl ?? null,
      meetingLink: payload.meetingLink ?? null,
      startDate: start,
      endDate: end,
      registrationDeadline: deadline,
      capacity,
      availableSeats:
        payload.availableSeats !== undefined
          ? parseInt(payload.availableSeats, 10)
          : capacity,
      price:
        payload.price !== undefined && payload.price !== ''
          ? payload.price
          : 0,
      currency: payload.currency || 'INR',
      organizer: payload.organizer ?? null,
      contactEmail: payload.contactEmail ?? null,
      contactPhone: payload.contactPhone ?? null,
      status,
      isFeatured: Boolean(payload.isFeatured),
      seoTitle: payload.seoTitle ?? null,
      seoDescription: payload.seoDescription ?? null,
      seoKeywords: payload.seoKeywords ?? null,
      canonicalUrl: payload.canonicalUrl ?? null,
      createdBy: admin?.id ?? null,
      updatedBy: admin?.id ?? null,
    };

    const transaction = await sequelize.transaction();
    try {
      const created = await eventRepo.create(data, { transaction });

      if (Array.isArray(payload.speakers)) {
        for (let i = 0; i < payload.speakers.length; i += 1) {
          const s = payload.speakers[i];
          if (!s?.fullName?.trim()) continue;
          await speakerRepo.create(
            {
              eventId: created.id,
              fullName: s.fullName.trim(),
              designation: s.designation ?? null,
              company: s.company ?? null,
              bio: s.bio ?? null,
              photo: s.photo ?? null,
              linkedin: s.linkedin ?? null,
              displayOrder: s.displayOrder ?? i,
            },
            { transaction }
          );
        }
      }

      if (Array.isArray(payload.schedules)) {
        for (let i = 0; i < payload.schedules.length; i += 1) {
          const item = payload.schedules[i];
          if (!item?.title?.trim() || !item?.startTime) continue;
          await scheduleRepo.create(
            {
              eventId: created.id,
              title: item.title.trim(),
              description: item.description ?? null,
              startTime: new Date(item.startTime),
              endTime: item.endTime ? new Date(item.endTime) : null,
              speakerId: item.speakerId || null,
              displayOrder: item.displayOrder ?? i,
            },
            { transaction }
          );
        }
      }

      await transaction.commit();

      const event = await eventRepo.findByIdWithRelations(created.id);

      const action =
        status === EVENT_STATUS.PUBLISHED
          ? 'event.published'
          : 'event.created';

      await logActivity({
        adminId: admin?.id,
        action,
        entityType: 'Event',
        entityId: created.id,
        details: { title: created.title, slug: created.slug, status },
        ipAddress: meta.ip,
      });

      logger.info(`Created Event #${created.id}: ${created.title}`);
      if (status === EVENT_STATUS.PUBLISHED) {
        logger.info(`Event Published #${created.id}: ${created.title}`);
      }

      return formatEvent(event);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updateEvent(id, payload, admin, meta = {}) {
    const event = await eventRepo.findById(id);
    if (!event) {
      throw new AppError('Event not found', HTTP_STATUS.NOT_FOUND);
    }

    const updates = {};

    if (payload.title !== undefined) {
      updates.title = String(payload.title).trim();
      if (!updates.title) {
        throw new AppError('Title is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.description !== undefined) {
      updates.description = sanitizeDescription(payload.description);
      if (!updates.description) {
        throw new AppError('Description is required', HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (payload.slug !== undefined || payload.title !== undefined) {
      const baseSlug = payload.slug?.trim()
        ? slugify(payload.slug)
        : slugify(payload.title ?? event.title);
      updates.slug = await ensureUniqueSlug(baseSlug, (candidate) =>
        eventRepo.slugExists(candidate, event.id)
      );
    }

    const simpleFields = [
      'coverImage',
      'bannerImage',
      'address',
      'city',
      'country',
      'googleMapUrl',
      'meetingLink',
      'organizer',
      'contactEmail',
      'contactPhone',
      'seoTitle',
      'seoDescription',
      'seoKeywords',
      'canonicalUrl',
      'currency',
    ];
    simpleFields.forEach((field) => {
      if (payload[field] !== undefined) {
        updates[field] = payload[field] === '' ? null : payload[field];
      }
    });

    if (payload.shortDescription !== undefined) {
      updates.shortDescription = sanitizeShortDescription(payload.shortDescription);
    }

    if (payload.venueName !== undefined) {
      updates.venueName = payload.venueName?.trim() || null;
    }
    if (payload.galleryImages !== undefined) {
      updates.galleryImages =
        parseJsonArray(payload.galleryImages, 'galleryImages') ?? [];
    }
    if (payload.eventType !== undefined) {
      if (!Object.values(EVENT_TYPE).includes(payload.eventType)) {
        throw new AppError('Invalid event type', HTTP_STATUS.BAD_REQUEST);
      }
      updates.eventType = payload.eventType;
    }
    if (payload.mode !== undefined) {
      if (!Object.values(EVENT_MODE).includes(payload.mode)) {
        throw new AppError('Invalid event mode', HTTP_STATUS.BAD_REQUEST);
      }
      updates.mode = payload.mode;
    }
    if (payload.status !== undefined) {
      if (!Object.values(EVENT_STATUS).includes(payload.status)) {
        throw new AppError('Invalid status value', HTTP_STATUS.BAD_REQUEST);
      }
      updates.status = payload.status;
    }
    if (payload.isFeatured !== undefined) {
      updates.isFeatured = parseBoolean(payload.isFeatured);
    }
    if (payload.price !== undefined) {
      updates.price = payload.price === '' || payload.price === null ? 0 : payload.price;
    }
    if (payload.capacity !== undefined) {
      const capacity = parseInt(payload.capacity, 10);
      if (!capacity || capacity < 1) {
        throw new AppError(
          'Capacity must be a positive number',
          HTTP_STATUS.BAD_REQUEST
        );
      }
      const used = event.capacity - event.availableSeats;
      updates.capacity = capacity;
      updates.availableSeats = Math.max(0, capacity - Math.max(0, used));
    }

    const nextMode = updates.mode || event.mode;
    const nextVenue =
      updates.venueName !== undefined ? updates.venueName : event.venueName;
    const nextLink =
      updates.meetingLink !== undefined
        ? updates.meetingLink
        : event.meetingLink;
    assertVenueRules(nextMode, nextVenue, nextLink);

    if (
      payload.startDate !== undefined ||
      payload.endDate !== undefined ||
      payload.registrationDeadline !== undefined
    ) {
      const { start, end, deadline } = assertDates(
        payload.startDate ?? event.startDate,
        payload.endDate ?? event.endDate,
        payload.registrationDeadline ?? event.registrationDeadline
      );
      updates.startDate = start;
      updates.endDate = end;
      updates.registrationDeadline = deadline;
    }

    updates.updatedBy = admin?.id ?? null;

    await event.update(updates);
    const refreshed = await eventRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'event.updated',
      entityType: 'Event',
      entityId: id,
      details: { title: refreshed.title, fields: Object.keys(updates) },
      ipAddress: meta.ip,
    });

    logger.info(`Updated Event #${id}: ${refreshed.title}`);
    return formatEvent(refreshed);
  }

  async deleteEvent(id, admin, meta = {}) {
    const event = await eventRepo.findById(id);
    if (!event) {
      throw new AppError('Event not found', HTTP_STATUS.NOT_FOUND);
    }

    const snapshot = formatEvent(event);
    await event.destroy();

    await logActivity({
      adminId: admin?.id,
      action: 'event.deleted',
      entityType: 'Event',
      entityId: id,
      details: { title: snapshot.title, slug: snapshot.slug },
      ipAddress: meta.ip,
    });

    logger.info(`Deleted Event #${id}: ${snapshot.title}`);
    return snapshot;
  }

  async getEventById(id) {
    const event = await eventRepo.findByIdWithRelations(id);
    if (!event) {
      throw new AppError('Event not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatEvent(event);
  }

  async getEvents(query = {}) {
    const result = await eventRepo.search(query);
    return {
      events: result.rows.map(formatEvent),
      meta: buildPaginationMeta(result.count, result.page, result.limit),
    };
  }

  async getPublicEvents(query = {}) {
    return this.getEvents({
      ...query,
      publicOnly: true,
      timeframe: query.timeframe || 'upcoming',
      sort: query.sort || 'upcoming',
    });
  }

  async getUpcomingEvents(query = {}) {
    return this.getPublicEvents({
      ...query,
      timeframe: 'upcoming',
      sort: query.sort || 'upcoming',
    });
  }

  async getPastEvents(query = {}) {
    return this.getEvents({
      ...query,
      publicOnly: true,
      timeframe: 'past',
      sort: query.sort || 'newest',
    });
  }

  async getEventBySlug(slug) {
    const event = await eventRepo.findBySlug(slug, {
      where: { status: EVENT_STATUS.PUBLISHED },
    });
    if (!event) {
      throw new AppError('Event not found', HTTP_STATUS.NOT_FOUND);
    }
    return formatEvent(event);
  }

  async changeStatus(id, status, admin, meta = {}) {
    if (!Object.values(EVENT_STATUS).includes(status)) {
      throw new AppError(
        `Status must be one of: ${Object.values(EVENT_STATUS).join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const event = await eventRepo.findById(id);
    if (!event) {
      throw new AppError('Event not found', HTTP_STATUS.NOT_FOUND);
    }

    await event.update({
      status,
      updatedBy: admin?.id ?? null,
    });
    const refreshed = await eventRepo.findByIdWithRelations(id);

    const action =
      status === EVENT_STATUS.PUBLISHED
        ? 'event.published'
        : 'event.status_changed';

    await logActivity({
      adminId: admin?.id,
      action,
      entityType: 'Event',
      entityId: id,
      details: { status },
      ipAddress: meta.ip,
    });

    if (status === EVENT_STATUS.PUBLISHED) {
      logger.info(`Event Published #${id}: ${refreshed.title}`);
    } else {
      logger.info(`Event #${id} status → ${status}`);
    }

    return formatEvent(refreshed);
  }

  async toggleFeatured(id, isFeatured, admin, meta = {}) {
    const event = await eventRepo.findById(id);
    if (!event) {
      throw new AppError('Event not found', HTTP_STATUS.NOT_FOUND);
    }

    const nextValue =
      isFeatured === undefined || isFeatured === null
        ? !event.isFeatured
        : parseBoolean(isFeatured);

    await event.update({
      isFeatured: nextValue,
      updatedBy: admin?.id ?? null,
    });
    const refreshed = await eventRepo.findByIdWithRelations(id);

    await logActivity({
      adminId: admin?.id,
      action: 'event.featured',
      entityType: 'Event',
      entityId: id,
      details: { isFeatured: nextValue },
      ipAddress: meta.ip,
    });

    logger.info(`Event Featured #${id}: ${refreshed.title} → ${nextValue}`);
    return formatEvent(refreshed);
  }
}

export default new EventService();
