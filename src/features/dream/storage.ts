import { DREAM_ISLANDS, emptyDream } from './data';
import { clampNumber, createMigratingRepo, isRecord, stringArray } from '../../shared/storage';
import type { DreamIslandId, DreamState } from './types';

const VALID_ISLANDS = new Set<string>(DREAM_ISLANDS.map((i) => i.id));

function validateDream(raw: unknown): DreamState {
  const base = emptyDream();
  if (!isRecord(raw)) return base;
  const explored = stringArray(raw.exploredIslands, VALID_ISLANDS) as DreamIslandId[];
  return {
    currentIsland: typeof raw.currentIsland === 'string' && VALID_ISLANDS.has(raw.currentIsland)
      ? (raw.currentIsland as DreamIslandId)
      : 'meadow',
    exploredIslands: explored.length ? explored : ['meadow'],
    stars: clampNumber(raw.stars, 0, 0, 99999),
    collectedObjects: stringArray(raw.collectedObjects),
    discoveries: stringArray(raw.discoveries),
    constellationsWon: clampNumber(raw.constellationsWon, 0, 0, 99999),
  };
}

export const dreamRepository = createMigratingRepo<DreamState>({
  key: 'mochis-little-world:dream:v1',
  defaultValue: emptyDream,
  validate: validateDream,
});
