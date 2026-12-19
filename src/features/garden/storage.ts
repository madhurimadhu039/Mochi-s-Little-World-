import { PLANTS, PLOT_COUNT, emptyGarden, emptyPlot } from '../../data/garden';
import { clampNumber, createMigratingRepo, isRecord, stringArray } from '../../shared/storage';
import type { GardenPlot, GardenState, PlantId } from '../../types';

const VALID_PLANTS = new Set<string>(Object.keys(PLANTS));

function sanitizePlot(raw: unknown, index: number): GardenPlot {
  const base = emptyPlot(index);
  if (!isRecord(raw)) return base;
  const plantId = typeof raw.plantId === 'string' && VALID_PLANTS.has(raw.plantId)
    ? (raw.plantId as PlantId)
    : null;
  return {
    index,
    plantId,
    plantedAt: typeof raw.plantedAt === 'number' && Number.isFinite(raw.plantedAt) ? raw.plantedAt : null,
    progressMs: clampNumber(raw.progressMs, 0, 0, 1000 * 60 * 60),
    lastTickAt: typeof raw.lastTickAt === 'number' && Number.isFinite(raw.lastTickAt) ? raw.lastTickAt : null,
    wateredCount: clampNumber(raw.wateredCount, 0, 0, 99999),
    lastWateredAt: typeof raw.lastWateredAt === 'number' && Number.isFinite(raw.lastWateredAt) ? raw.lastWateredAt : null,
    fertilised: Boolean(raw.fertilised),
    matureAnnounced: Boolean(raw.matureAnnounced),
  };
}

function validateGarden(raw: unknown): GardenState {
  const base = emptyGarden();
  if (!isRecord(raw)) return base;
  const rawPlots = raw.plots;
  const plots = Array.isArray(rawPlots)
    ? Array.from({ length: PLOT_COUNT }, (_, i) => sanitizePlot(rawPlots[i], i))
    : base.plots;
  const harvested: Partial<Record<PlantId, number>> = {};
  if (isRecord(raw.harvested)) {
    for (const [k, v] of Object.entries(raw.harvested)) {
      if (VALID_PLANTS.has(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        harvested[k as PlantId] = Math.floor(v);
      }
    }
  }
  return {
    plots,
    harvested,
    totalPlanted: clampNumber(raw.totalPlanted, 0, 0, 999999),
    totalHarvested: clampNumber(raw.totalHarvested, 0, 0, 999999),
    totalWatered: clampNumber(raw.totalWatered, 0, 0, 999999),
    totalFertilised: clampNumber(raw.totalFertilised, 0, 0, 999999),
    rareFound: stringArray(raw.rareFound, VALID_PLANTS) as PlantId[],
    discovered: stringArray(raw.discovered, VALID_PLANTS) as PlantId[],
    lastDailyAt: typeof raw.lastDailyAt === 'string' ? raw.lastDailyAt : null,
    decorations: stringArray(raw.decorations),
  };
}

/**
 * Non-destructive v1 -> v2 repository.
 * Reads `mochis-little-world:garden:v1` if v2 does not exist yet,
 * keeps v1 completely intact, and persists all new fields in v2.
 */
export const gardenV2Repository = createMigratingRepo<GardenState>({
  key: 'mochis-little-world:garden:v2',
  legacyKey: 'mochis-little-world:garden:v1',
  defaultValue: emptyGarden,
  validate: validateGarden,
  migrate: validateGarden,
});
