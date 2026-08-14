import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class EventScheduleRepository extends BaseRepository {
  constructor() {
    const { EventSchedule } = getModels();
    super(EventSchedule);
  }

  getSpeakerInclude() {
    const { EventSpeaker } = getModels();
    return {
      model: EventSpeaker,
      as: 'speaker',
      attributes: ['id', 'fullName', 'designation', 'company', 'photo'],
      required: false,
    };
  }

  async findByEvent(eventId) {
    return this.findAll({
      where: { eventId },
      include: [this.getSpeakerInclude()],
      order: [
        ['displayOrder', 'ASC'],
        ['startTime', 'ASC'],
        ['id', 'ASC'],
      ],
    });
  }

  async findByIdForEvent(id, eventId) {
    return this.findOne({
      where: { id, eventId },
      include: [this.getSpeakerInclude()],
    });
  }
}

export default EventScheduleRepository;
