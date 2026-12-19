import type { AnalyticsService, ProgressRepository } from './types';
import { localProgressRepository } from './localProgress';

/**
 * Single composition point for backends.
 * Firebase is intentionally NOT connected. To integrate later, create
 * `src/services/firebase/` with classes implementing these interfaces and swap them here.
 */
export const progressRepository: ProgressRepository = localProgressRepository;

export const analytics: AnalyticsService = {
  track() {
    /* no-op until an analytics backend is chosen */
  },
};

export type { AnalyticsService, ProgressRepository };
export {
  localGardenRepository,
  localWardrobeRepository,
  localFriendsRepository,
  emptyWardrobe,
} from './localWorld';
