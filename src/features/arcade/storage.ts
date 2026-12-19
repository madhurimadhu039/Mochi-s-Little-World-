import { ARCADE_GAME_IDS, emptyArcade, emptyRecord } from './logic';
import { clampNumber, createMigratingRepo, isRecord, stringArray } from '../../shared/storage';
import type { ArcadeGameId, ArcadeGameRecord, ArcadeState } from './types';

function sanitizeRecord(raw: unknown): ArcadeGameRecord {
  if (!isRecord(raw)) return emptyRecord();
  return {
    plays: clampNumber(raw.plays, 0, 0, 999999),
    bestScore: clampNumber(raw.bestScore, 0, 0, 999999),
    bestStars: clampNumber(raw.bestStars, 0, 0, 3),
    lastScore: clampNumber(raw.lastScore, 0, 0, 999999),
  };
}

function validateArcade(raw: unknown): ArcadeState {
  const base = emptyArcade();
  if (!isRecord(raw)) return base;
  const recs = isRecord(raw.records) ? raw.records : {};
  const records = {} as Record<ArcadeGameId, ArcadeGameRecord>;
  let totalStars = 0;
  let totalPlays = 0;
  for (const id of ARCADE_GAME_IDS) {
    records[id] = sanitizeRecord(recs[id]);
    totalStars += records[id].bestStars;
    totalPlays += records[id].plays;
  }
  return {
    records,
    totalStars,
    totalPlays,
    unlockedMilestones: stringArray(raw.unlockedMilestones),
  };
}

export const arcadeRepository = createMigratingRepo<ArcadeState>({
  key: 'mochis-little-world:arcade:v1',
  defaultValue: emptyArcade,
  validate: validateArcade,
});
