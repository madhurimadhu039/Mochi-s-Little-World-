import type { Progress } from '../types';

/**
 * Storage contract for visitor progress.
 * Today: browser localStorage (see localProgress.ts).
 * Future: a Firebase (Firestore / Auth) implementation can satisfy the same interface
 * without touching any component. See docs/FIREBASE_PLAN.md.
 */
export interface ProgressRepository {
  load(): Progress;
  save(progress: Progress): void;
  reset(): void;
}

/** Optional analytics contract. The default implementation does nothing. */
export interface AnalyticsService {
  track(event: string, data?: Record<string, string | number | boolean>): void;
}
