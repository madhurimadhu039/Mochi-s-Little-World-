import { clampNumber, createMigratingRepo, isRecord } from '../../shared/storage';
import type { ActivityId, AdventureRecord, AdventuresState } from './types';
import type { FriendId } from '../../types';

export const emptyAdventures = (): AdventuresState => ({
  completedCount: 0,
  bestScores: {},
  history: [],
});

function validateAdventures(raw: unknown): AdventuresState {
  const base = emptyAdventures();
  if (!isRecord(raw)) return base;
  const bestScores: Partial<Record<ActivityId, number>> = {};
  if (isRecord(raw.bestScores)) {
    for (const k of ['hide-seek', 'butterfly', 'stars', 'picnic'] as ActivityId[]) {
      if (typeof raw.bestScores[k] === 'number' && Number.isFinite(raw.bestScores[k])) {
        bestScores[k] = raw.bestScores[k];
      }
    }
  }
  const history: AdventureRecord[] = Array.isArray(raw.history)
    ? raw.history
        .filter((h): h is Record<string, unknown> => isRecord(h) && typeof h.id === 'string' && typeof h.activityName === 'string')
        .slice(0, 20)
        .map((h) => ({
          id: String(h.id),
          activityId: (h.activityId as ActivityId) ?? 'hide-seek',
          activityName: String(h.activityName),
          companions: Array.isArray(h.companions) ? (h.companions as FriendId[]) : ['pip'],
          score: clampNumber(h.score, 0, 0, 9999),
          xpEarned: clampNumber(h.xpEarned, 0, 0, 999),
          emoji: typeof h.emoji === 'string' ? h.emoji : '✨',
          summary: typeof h.summary === 'string' ? h.summary : '',
          at: clampNumber(h.at, Date.now(), 0, Date.now() + 86400000),
        }))
    : [];
  return {
    completedCount: clampNumber(raw.completedCount, 0, 0, 99999),
    bestScores,
    history,
  };
}

export const adventuresRepository = createMigratingRepo<AdventuresState>({
  key: 'mochis-little-world:adventures:v1',
  defaultValue: emptyAdventures,
  validate: validateAdventures,
});
