import { FURNITURE, ROOM_THEMES, STARTER_FURNITURE_IDS, emptyHome } from './data';
import { clampNumber, createMigratingRepo, isRecord, stringArray } from '../../shared/storage';
import type { HomeLayoutPreset, HomeState, MochiHomeMood, PlacedFurniture, RoomThemeId } from './types';

const VALID_THEMES = new Set<string>(ROOM_THEMES.map((t) => t.id));
const VALID_FURNITURE = new Set<string>(FURNITURE.map((f) => f.id));
const VALID_POSES = new Set<string>(['relax', 'sit', 'sleep']);

function sanitizeItems(raw: unknown): PlacedFurniture[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((i): i is Record<string, unknown> => isRecord(i) && typeof i.uid === 'string' && typeof i.id === 'string' && VALID_FURNITURE.has(i.id))
    .slice(0, 30)
    .map((i) => ({
      uid: String(i.uid),
      id: String(i.id),
      x: clampNumber(i.x, 50, 6, 94),
      y: clampNumber(i.y, 70, 25, 92),
      flipped: Boolean(i.flipped),
    }));
}

function sanitizeLayouts(raw: unknown): HomeLayoutPreset[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((l): l is Record<string, unknown> => isRecord(l) && typeof l.id === 'string' && typeof l.name === 'string')
    .slice(0, 10)
    .map((l) => ({
      id: String(l.id),
      name: String(l.name).slice(0, 28),
      theme: typeof l.theme === 'string' && VALID_THEMES.has(l.theme) ? (l.theme as RoomThemeId) : 'cloud',
      items: sanitizeItems(l.items),
    }));
}

function validateHome(raw: unknown): HomeState {
  const base = emptyHome();
  if (!isRecord(raw)) return base;
  const unlocked = new Set([...STARTER_FURNITURE_IDS, ...stringArray(raw.unlockedIds, VALID_FURNITURE)]);
  return {
    theme: typeof raw.theme === 'string' && VALID_THEMES.has(raw.theme) ? (raw.theme as RoomThemeId) : base.theme,
    items: Array.isArray(raw.items) ? sanitizeItems(raw.items) : base.items,
    unlockedIds: Array.from(unlocked),
    layouts: sanitizeLayouts(raw.layouts),
    mochiPose: typeof raw.mochiPose === 'string' && VALID_POSES.has(raw.mochiPose) ? (raw.mochiPose as MochiHomeMood) : 'relax',
  };
}

export const homeRepository = createMigratingRepo<HomeState>({
  key: 'mochis-little-world:home:v1',
  defaultValue: emptyHome,
  validate: validateHome,
});
