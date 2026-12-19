import { FISH_CATALOG, emptyFishing } from './data';
import { clampNumber, createMigratingRepo, isRecord, stringArray } from '../../shared/storage';
import type { BaitId, FishingState, RodId } from './types';

const VALID_FISH = new Set(FISH_CATALOG.map((f) => f.id));
const VALID_RODS = new Set(['twig', 'cloud', 'starlight']);
const VALID_BAITS = new Set(['berry', 'glowworm', 'starflake']);

function validateFishing(raw: unknown): FishingState {
  const base = emptyFishing();
  if (!isRecord(raw)) return base;
  const caught: Record<string, number> = {};
  if (isRecord(raw.caught)) {
    for (const [k, v] of Object.entries(raw.caught)) {
      if (VALID_FISH.has(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        caught[k] = Math.floor(v);
      }
    }
  }
  return {
    caught,
    discovered: stringArray(raw.discovered, VALID_FISH),
    totalCaught: clampNumber(raw.totalCaught, 0, 0, 999999),
    selectedRod: typeof raw.selectedRod === 'string' && VALID_RODS.has(raw.selectedRod) ? (raw.selectedRod as RodId) : 'twig',
    selectedBait: typeof raw.selectedBait === 'string' && VALID_BAITS.has(raw.selectedBait) ? (raw.selectedBait as BaitId) : 'berry',
    decorations: stringArray(raw.decorations),
    lastDailyAt: typeof raw.lastDailyAt === 'string' ? raw.lastDailyAt : null,
  };
}

export const fishingRepository = createMigratingRepo<FishingState>({
  key: 'mochis-little-world:fishing:v1',
  defaultValue: emptyFishing,
  validate: validateFishing,
});
