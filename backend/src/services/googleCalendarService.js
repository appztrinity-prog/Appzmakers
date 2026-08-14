import { google } from 'googleapis';
import { DateTime } from 'luxon';
import { env } from '../config/env.js';
import logger from '../utils/logger.js';

/**
 * Convert local date+time in an IANA timezone to a UTC Date.
 * Never assumes the wall-clock time is UTC unless timezone is UTC.
 */
export const toUtcDateTime = (dateStr, timeStr, timezone = 'UTC') => {
  const time = String(timeStr || '10:00').padStart(5, '0').slice(0, 5);
  const zone = timezone || 'UTC';
  const dt = DateTime.fromISO(`${dateStr}T${time}`, { zone });
  if (!dt.isValid) {
    const fallback = DateTime.fromISO(`${dateStr}T${time}`, { zone: 'UTC' });
    return fallback.toJSDate();
  }
  return dt.toUTC().toJSDate();
};

/**
 * Build start/end DateTimes in a business IANA timezone.
 */
export const buildEventWindow = ({
  date,
  startTime,
  endTime,
  durationMinutes = 30,
  timezone,
}) => {
  const zone = timezone || env.businessTimezone || 'UTC';
  const time = String(startTime || '10:00').padStart(5, '0').slice(0, 5);
  const start = DateTime.fromISO(`${date}T${time}`, { zone });

  let end;
  if (endTime) {
    const endT = String(endTime).padStart(5, '0').slice(0, 5);
    end = DateTime.fromISO(`${date}T${endT}`, { zone });
    if (end.isValid && start.isValid && end <= start) {
      end = end.plus({ days: 1 });
    }
  } else {
    end = start.plus({ minutes: Math.max(15, Number(durationMinutes) || 30) });
  }

  return {
    timezone: zone,
    start,
    end,
    startUtc: start.isValid ? start.toUTC().toJSDate() : null,
    endUtc: end.isValid ? end.toUTC().toJSDate() : null,
  };
};

const sanitizeError = (error) => {
  const message = error?.message || String(error || 'Calendar sync failed');
  // Never leak tokens / secrets in persisted errors
  return message
    .replace(/Bearer\s+\S+/gi, 'Bearer [redacted]')
    .replace(/refresh_token[=:]\s*\S+/gi, 'refresh_token=[redacted]')
    .slice(0, 500);
};

/**
 * Google Calendar integration (OAuth refresh-token flow).
 * Credentials live only on the backend via env vars.
 */
const isSet = (value) => {
  const v = String(value || '').trim();
  if (!v) return false;
  return !/^your_/i.test(v);
};

class GoogleCalendarService {
  getMissingConfig() {
    const missing = [];
    if (!isSet(env.google.clientId)) missing.push('GOOGLE_CLIENT_ID');
    if (!isSet(env.google.clientSecret)) missing.push('GOOGLE_CLIENT_SECRET');
    if (!isSet(env.google.refreshToken)) missing.push('GOOGLE_REFRESH_TOKEN');
    return missing;
  }

  isConfigured() {
    return this.getMissingConfig().length === 0;
  }

  getCalendarId() {
    return env.google.calendarId || 'primary';
  }

  getBusinessTimezone(fallback) {
    return (
      env.businessTimezone ||
      fallback ||
      'UTC'
    );
  }

  #getClient() {
    if (!this.isConfigured()) return null;

    const oauth2Client = new google.auth.OAuth2(
      env.google.clientId,
      env.google.clientSecret,
      env.google.redirectUri || undefined
    );
    oauth2Client.setCredentials({
      refresh_token: env.google.refreshToken,
    });
    return oauth2Client;
  }

  #calendar() {
    const auth = this.#getClient();
    if (!auth) return null;
    return google.calendar({ version: 'v3', auth });
  }

  #buildEventBody({
    summary,
    description,
    start,
    end,
    timezone,
    attendeeEmails = [],
    createMeet = false,
    requestId,
    extendedProperties,
  }) {
    const event = {
      summary,
      description,
      start: {
        dateTime: start.toISO({ suppressMilliseconds: true }),
        timeZone: timezone,
      },
      end: {
        dateTime: end.toISO({ suppressMilliseconds: true }),
        timeZone: timezone,
      },
      attendees: [...new Set(attendeeEmails.filter(Boolean))].map((email) => ({
        email,
      })),
      reminders: { useDefault: true },
    };

    if (extendedProperties) {
      event.extendedProperties = extendedProperties;
    }

    if (createMeet) {
      event.conferenceData = {
        createRequest: {
          requestId: requestId || `appz-${Date.now()}`,
          conferenceSolutionKey: { type: 'hangoutsMeet' },
        },
      };
    }

    return event;
  }

  #parseResponse(data, timezone) {
    const meetingLink =
      data.hangoutLink ||
      data.conferenceData?.entryPoints?.find((e) => e.entryPointType === 'video')
        ?.uri ||
      null;

    return {
      created: true,
      updated: true,
      eventId: data.id || null,
      meetingLink,
      htmlLink: data.htmlLink || null,
      timezone,
    };
  }

  /**
   * Create a Google Calendar event on the configured company calendar.
   */
  async createCalendarEvent({
    summary,
    description,
    date,
    startTime,
    endTime,
    durationMinutes = 30,
    timezone,
    attendeeEmails = [],
    createMeet = true,
    sendUpdates = 'all',
    requestId,
    extendedProperties,
  }) {
    if (!this.isConfigured()) {
      logger.warn('Google Calendar not configured — skipping event creation');
      return {
        created: false,
        eventId: null,
        meetingLink: null,
        htmlLink: null,
        skipped: true,
        error: 'Google Calendar is not configured',
      };
    }

    const calendar = this.#calendar();
    const zone = this.getBusinessTimezone(timezone);
    const window = buildEventWindow({
      date,
      startTime,
      endTime,
      durationMinutes,
      timezone: zone,
    });

    if (!window.start?.isValid || !window.end?.isValid) {
      return {
        created: false,
        eventId: null,
        meetingLink: null,
        htmlLink: null,
        error: 'Invalid booking date/time for calendar event',
      };
    }

    const event = this.#buildEventBody({
      summary,
      description,
      start: window.start,
      end: window.end,
      timezone: zone,
      attendeeEmails,
      createMeet,
      requestId,
      extendedProperties,
    });

    try {
      const response = await calendar.events.insert({
        calendarId: this.getCalendarId(),
        requestBody: event,
        conferenceDataVersion: createMeet ? 1 : 0,
        sendUpdates,
      });

      logger.info(`Google Calendar event created: ${response.data.id}`);
      return {
        ...this.#parseResponse(response.data, zone),
        created: true,
        updated: false,
      };
    } catch (error) {
      const safe = sanitizeError(error);
      logger.error('Google Calendar create failed:', safe);
      return {
        created: false,
        eventId: null,
        meetingLink: null,
        htmlLink: null,
        error: safe,
      };
    }
  }

  /**
   * Update an existing Google Calendar event.
   */
  async updateCalendarEvent(
    eventId,
    {
      summary,
      description,
      date,
      startTime,
      endTime,
      durationMinutes = 30,
      timezone,
      attendeeEmails = [],
      createMeet = false,
      sendUpdates = 'all',
    }
  ) {
    if (!eventId) {
      return { updated: false, error: 'Missing calendar event id' };
    }

    if (!this.isConfigured()) {
      return {
        updated: false,
        skipped: true,
        error: 'Google Calendar is not configured',
      };
    }

    const calendar = this.#calendar();
    const zone = this.getBusinessTimezone(timezone);
    const window = buildEventWindow({
      date,
      startTime,
      endTime,
      durationMinutes,
      timezone: zone,
    });

    if (!window.start?.isValid || !window.end?.isValid) {
      return { updated: false, error: 'Invalid booking date/time for calendar update' };
    }

    const event = this.#buildEventBody({
      summary,
      description,
      start: window.start,
      end: window.end,
      timezone: zone,
      attendeeEmails,
      createMeet: false,
    });

    try {
      const response = await calendar.events.patch({
        calendarId: this.getCalendarId(),
        eventId,
        requestBody: event,
        sendUpdates,
      });

      logger.info(`Google Calendar event updated: ${eventId}`);
      return {
        ...this.#parseResponse(response.data, zone),
        created: false,
        updated: true,
      };
    } catch (error) {
      const safe = sanitizeError(error);
      logger.error('Google Calendar update failed:', safe);
      return { updated: false, eventId, error: safe };
    }
  }

  /**
   * Delete (or cancel) a Google Calendar event.
   */
  async deleteCalendarEvent(eventId, { sendUpdates = 'all' } = {}) {
    if (!eventId) {
      return { deleted: false, error: 'Missing calendar event id' };
    }

    if (!this.isConfigured()) {
      return {
        deleted: false,
        skipped: true,
        error: 'Google Calendar is not configured',
      };
    }

    const calendar = this.#calendar();

    try {
      await calendar.events.delete({
        calendarId: this.getCalendarId(),
        eventId,
        sendUpdates,
      });
      logger.info(`Google Calendar event deleted: ${eventId}`);
      return { deleted: true, eventId };
    } catch (error) {
      // Already gone — treat as success for idempotent cancel
      if (error?.code === 404 || error?.response?.status === 404) {
        logger.warn(`Google Calendar event already missing: ${eventId}`);
        return { deleted: true, eventId, missing: true };
      }
      const safe = sanitizeError(error);
      logger.error('Google Calendar delete failed:', safe);
      return { deleted: false, eventId, error: safe };
    }
  }

  /**
   * Backward-compatible consultation helper used by older call sites.
   */
  async createConsultationEvent({
    summary,
    description,
    startUtc,
    durationMinutes = 30,
    attendeeEmails = [],
    timezone = 'UTC',
    createMeet = true,
    date,
    startTime,
    endTime,
    requestId,
    extendedProperties,
  }) {
    // Prefer explicit local date/time + IANA zone
    if (date && startTime) {
      return this.createCalendarEvent({
        summary,
        description,
        date,
        startTime,
        endTime,
        durationMinutes,
        timezone,
        attendeeEmails,
        createMeet,
        requestId,
        extendedProperties,
      });
    }

    // Legacy path: startUtc already computed
    if (!startUtc) {
      return {
        created: false,
        eventId: null,
        meetingLink: null,
        htmlLink: null,
        error: 'Missing start time for calendar event',
      };
    }

    const zone = this.getBusinessTimezone(timezone);
    const start = DateTime.fromJSDate(new Date(startUtc), { zone: 'utc' }).setZone(zone);
    const end = start.plus({ minutes: Math.max(15, Number(durationMinutes) || 30) });

    return this.createCalendarEvent({
      summary,
      description,
      date: start.toISODate(),
      startTime: start.toFormat('HH:mm'),
      endTime: end.toFormat('HH:mm'),
      durationMinutes,
      timezone: zone,
      attendeeEmails,
      createMeet,
      requestId,
      extendedProperties,
    });
  }
}

export default new GoogleCalendarService();
