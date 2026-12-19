import { DEFAULT_OUTFIT } from '../../data/wardrobe';
import { createMigratingRepo, isRecord, stringArray } from '../../shared/storage';
import type { Outfit, OutfitPreset, WardrobeState } from '../../types';

function sanitizeOutfit(raw: unknown): Outfit {
  if (!isRecord(raw)) return { ...DEFAULT_OUTFIT };
  return {
    hat: typeof raw.hat === 'string' ? raw.hat : 'none',
    glasses: typeof raw.glasses === 'string' ? raw.glasses : 'none',
    costume: typeof raw.costume === 'string' ? raw.costume : 'none',
    wings: typeof raw.wings === 'string' ? raw.wings : 'none',
    accessory: typeof raw.accessory === 'string' ? raw.accessory : 'none',
    shoes: typeof raw.shoes === 'string' ? raw.shoes : 'none',
    effect: typeof raw.effect === 'string' ? raw.effect : 'none',
  };
}

function sanitizePresets(raw: unknown): OutfitPreset[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((p): p is Record<string, unknown> => isRecord(p) && typeof p.id === 'string' && typeof p.name === 'string')
    .slice(0, 12)
    .map((p) => ({
      id: String(p.id),
      name: String(p.name).slice(0, 28),
      outfit: sanitizeOutfit(p.outfit),
    }));
}

function validateWardrobe(raw: unknown): WardrobeState {
  if (!isRecord(raw)) {
    return { equipped: { ...DEFAULT_OUTFIT }, seenUnlocked: [], presets: [] };
  }
  return {
    equipped: sanitizeOutfit(raw.equipped),
    seenUnlocked: stringArray(raw.seenUnlocked),
    presets: sanitizePresets(raw.presets),
  };
}

/**
 * Non-destructive v1 -> v2 Wardrobe repository.
 * Reads `mochis-little-world:wardrobe:v1` if v2 doesn't exist, keeping v1 intact.
 */
export const wardrobeV2Repository = createMigratingRepo<WardrobeState>({
  key: 'mochis-little-world:wardrobe:v2',
  legacyKey: 'mochis-little-world:wardrobe:v1',
  defaultValue: () => ({ equipped: { ...DEFAULT_OUTFIT }, seenUnlocked: [], presets: [] }),
  validate: validateWardrobe,
  migrate: validateWardrobe,
});
