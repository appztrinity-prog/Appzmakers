import { getModels } from '../database/models/index.js';
import BaseRepository from './BaseRepository.js';

class EmailOtpChallengeRepository extends BaseRepository {
  constructor() {
    const { EmailOtpChallenge } = getModels();
    super(EmailOtpChallenge);
  }

  async findLatestForEmailPurpose(email, purpose) {
    return this.findOne({
      where: { email, purpose },
      order: [['id', 'DESC']],
    });
  }
}

export default EmailOtpChallengeRepository;
