import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class EventSpeakerRepository extends BaseRepository {
  constructor() {
    const { EventSpeaker } = getModels();
    super(EventSpeaker);
  }

  async findByEvent(eventId) {
    return this.findAll({
      where: { eventId },
      order: [
        ['displayOrder', 'ASC'],
        ['id', 'ASC'],
      ],
    });
  }

  async findByIdForEvent(id, eventId) {
    return this.findOne({ where: { id, eventId } });
  }
}

export default EventSpeakerRepository;
