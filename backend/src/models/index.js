/**
 * Legacy re-export — prefer importing from `src/database/models/index.js`.
 * Kept so existing imports of `src/models` continue to work.
 */
export {
  loadModels,
  loadModelsAsync,
  getModels,
} from '../database/models/index.js';

export { default } from '../database/models/index.js';
